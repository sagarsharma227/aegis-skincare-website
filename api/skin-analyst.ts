import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  GEMINI_CONFIG,
  ModelSource,
  elapsedMs,
  extractInteractionText,
  getGeminiClient,
  isFallbackWorthyError,
  parseJsonObject,
  runWithTimeout
} from './_shared/geminiConfig';
import { getLiveSiteManifestJson, JOURNAL_INDEX } from './_shared/siteManifest';
import {
  buildDeterministicSkinAnalystReport,
  enforceProtocolSafety
} from './_shared/localEngines';
import type {
  RoutineStepPrescription,
  SkinAnalystInput,
  SkinAnalystReport,
  SkinConcernOption,
  SkinTypeOption
} from '../src/types';
import { checkRateLimit, getClientIp } from './_shared/rateLimit';

const VALID_JOURNAL_IDS = new Set<string>(JOURNAL_INDEX.map((j) => j.id));

export interface SkinAnalystRequestBody {
  skinType?: unknown;
  concerns?: unknown;
  sunExposure?: unknown;
  climate?: unknown;
  shavingFrequency?: unknown;
  routineAdherence?: unknown;
  hasSelfieReference?: unknown;
  imageDataUrl?: unknown;
}

export interface SkinAnalystApiResponsePayload {
  fallback: boolean;
  report?: SkinAnalystReport;
  error?: string;
  source: ModelSource;
  latencyMs: number;
}

interface HandleAnalystOptions {
  /** Internal test hook used strictly by automated QA scripts, never read from HTTP body. */
  simulateUpstreamFailure?: boolean;
}

interface ParsedInlineImage {
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  data: string;
}

const MAX_IMAGE_BASE64_CHARS = 2_500_000;

function parseValidatedImageDataUrl(raw: unknown): ParsedInlineImage | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > MAX_IMAGE_BASE64_CHARS) return null;
  const match = trimmed.match(/^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=\s]+)$/i);
  if (!match) return null;
  const subtype = match[1].toLowerCase();
  const mimeType: ParsedInlineImage['mimeType'] =
    subtype === 'png' ? 'image/png' : subtype === 'webp' ? 'image/webp' : 'image/jpeg';
  const data = match[2].replace(/\s+/g, '');
  if (data.length < 32) return null;
  return { mimeType, data };
}

const VALID_SKIN_TYPES = new Set<SkinTypeOption>(['oily', 'combination', 'normal', 'dry', 'sensitive']);
const VALID_CONCERNS = new Set<SkinConcernOption>([
  'maintenance',
  'acne',
  'midday-shine',
  'dullness',
  'dryness',
  'post-gym-breakouts',
  'razor-burn',
  'puffy-eyes',
  'uneven-texture',
  'uv-matte'
]);

function normalizeInput(body: SkinAnalystRequestBody, hasImage: boolean): SkinAnalystInput | null {
  const skinType =
    typeof body?.skinType === 'string' && VALID_SKIN_TYPES.has(body.skinType as SkinTypeOption)
      ? (body.skinType as SkinTypeOption)
      : null;

  if (!skinType) return null;

  const rawConcerns = Array.isArray(body?.concerns) ? body.concerns : [];
  const filteredConcerns = rawConcerns.filter(
    (c): c is SkinConcernOption => typeof c === 'string' && VALID_CONCERNS.has(c as SkinConcernOption)
  );
  const concerns: SkinConcernOption[] =
    filteredConcerns.length > 0 ? filteredConcerns : ['maintenance'];

  const sunExposure =
    body?.sunExposure === 'indoors' || body?.sunExposure === 'moderate' || body?.sunExposure === 'high'
      ? body.sunExposure
      : 'moderate';
  const climate =
    body?.climate === 'humid' || body?.climate === 'temperate' || body?.climate === 'dry'
      ? body.climate
      : 'humid';
  const shavingFrequency =
    body?.shavingFrequency === 'daily' ||
    body?.shavingFrequency === '2-3x-week' ||
    body?.shavingFrequency === 'rare'
      ? body.shavingFrequency
      : '2-3x-week';
  const routineAdherence =
    body?.routineAdherence === 'none' ||
    body?.routineAdherence === 'basic' ||
    body?.routineAdherence === 'consistent'
      ? body.routineAdherence
      : 'basic';

  return {
    skinType,
    concerns,
    sunExposure,
    climate,
    shavingFrequency,
    routineAdherence,
    hasSelfieReference: hasImage || Boolean(body?.hasSelfieReference)
  };
}

function clampScore(val: unknown, fallback: number): number {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.round(Math.min(10, Math.max(1, num)) * 10) / 10;
}

function clampSnapshotScore(val: unknown, fallback: number): number {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.round(Math.min(100, Math.max(20, num)));
}

function sanitizeSnapshotFactors(
  raw: unknown,
  fallback: SkinAnalystReport['snapshotFactors']
): SkinAnalystReport['snapshotFactors'] {
  if (!Array.isArray(raw) || raw.length === 0) return fallback;
  const cleaned = raw
    .filter(
      (item): item is { label: string; impact: 'positive' | 'watch'; note: string } =>
        Boolean(
          item &&
            typeof item === 'object' &&
            typeof (item as { label?: unknown }).label === 'string' &&
            ((item as { impact?: unknown }).impact === 'positive' ||
              (item as { impact?: unknown }).impact === 'watch') &&
            typeof (item as { note?: unknown }).note === 'string'
        )
    )
    .slice(0, 4)
    .map((item) => ({
      label: item.label.trim(),
      impact: item.impact,
      note: item.note.trim()
    }));
  return cleaned.length > 0 ? cleaned : fallback;
}

export async function handleSkinAnalystRequest(
  body: SkinAnalystRequestBody,
  options: HandleAnalystOptions = {}
): Promise<{ status: number; payload: SkinAnalystApiResponsePayload }> {
  const start = performance.now();
  const parsedImage = parseValidatedImageDataUrl(body?.imageDataUrl);
  const input = normalizeInput(body, Boolean(parsedImage));

  if (!input) {
    return {
      status: 400,
      payload: {
        fallback: true,
        error: 'A valid skinType is required.',
        source: 'local-fallback',
        latencyMs: elapsedMs(start)
      }
    };
  }

  const localFallback = buildDeterministicSkinAnalystReport(input);
  if (parsedImage && !localFallback.photoObservation) {
    localFallback.photoObservation =
      'Photo received safely for this session. Live visual review was temporarily unavailable, so this plan is built from your answers instead.';
  }

  const returnFallback = (): { status: number; payload: SkinAnalystApiResponsePayload } => ({
    status: 200,
    payload: {
      fallback: true,
      report: localFallback,
      source: 'local-fallback',
      latencyMs: elapsedMs(start)
    }
  });

  if (options.simulateUpstreamFailure) {
    return returnFallback();
  }

  const ai = getGeminiClient();
  if (!ai) {
    return returnFallback();
  }

  const manifestJson = getLiveSiteManifestJson();
  const isMaintenance =
    input.concerns.length === 1 && input.concerns[0] === 'maintenance';

  const systemInstruction = `You are the AEGIS MEN Skin Analysis guide powered by practical skincare science.
Write in clear, warm, beginner-friendly English (easy to read, zero intimidating lab jargon).
Generate a genuinely personalized cosmetic skincare routine as strict JSON using ONLY product IDs and journal IDs from this catalog:
${manifestJson}

DETAIL & PERSONALIZATION RULES:
- "skinStateSummary": Write a thorough, easy-to-follow 4–5 sentence summary covering:
  1. Skin type basics (how oil levels and natural moisture balance work at gentle pH 5.0–5.5).
  2. How their specific climate (${input.climate}), UV exposure (${input.sunExposure}), and shaving cadence (${input.shavingFrequency}) affect pores, shine, or dryness.
  3. Why the selected exact active percentages (e.g., 1.5% BHA, 10% Niacinamide, 3:1:1 Ceramides, SPF 50 PA++++) solve root triggers without barrier stripping.
  4. Clear expectation for short-term comfort (Weeks 1–2) vs long-term clarity/resilience (Weeks 4–8).
- Product Lineup Safety:
  • Oily + Acne/Shine -> oil-clearing BHA/Niacinamide lineup (e.g., aegis-purify, aegis-clear, aegis-hydra, aegis-shield-matte).
  • Dry + Dullness -> barrier-first ceramide/gentle tone lineup (e.g., aegis-calm, aegis-even, aegis-repair, aegis-recover, aegis-shield-hydrate).
  • No major problem / maintenance -> minimal balanced daily essentials (aegis-wash, aegis-hydra, aegis-shield-matte or aegis-shield-hydrate) with NO aggressive acids.
- Never stack harsh exfoliants (aegis-purify + aegis-clear) in the same sequence for dry, sensitive, razor-burn, or maintenance users.
- "snapshotScore": 20–100 integer summary (higher means fewer active imbalances right now, NOT a medical score).
- "snapshotFactors": 3 concrete, profile-tied chips with impact "positive" or "watch" and a specific 1-sentence detail note.
- "keyTriggers": 3–4 concrete physiological or environmental drivers directly tied to the user's answers.
- "ingredientSafetyChecks": 3 clear notes explaining exact active compatibility and why irritation clashes were prevented.
- "twoWeekExpectation" & "longTermExpectation": rich, specific milestone descriptions.
${parsedImage ? '- A cosmetic selfie photo is attached: write a detailed, observant 2–3 sentence "photoObservation" covering visible cosmetic cues only (T-zone specular shine, cheek hydration/flaking appearance, razor-zone tone/redness, or uneven surface texture) while noting lighting angle can affect appearance. Do NOT diagnose any medical condition.' : '- Omit or leave "photoObservation" empty when no photo is attached.'}
- Individual "scores" must be 1.0–10.0. Keep every instruction clear and actionable. No medical claims or diagnoses.
- Use valid journal IDs only.`;

  const userPrompt = `Diagnostic Profile:
skinType: ${input.skinType}
concerns: ${isMaintenance ? 'No major problem — Daily healthy maintenance' : input.concerns.join(', ')}
sunExposure: ${input.sunExposure}
climate: ${input.climate}
shavingFrequency: ${input.shavingFrequency}
routineAdherence: ${input.routineAdherence}
photoAttached: ${parsedImage ? 'yes (detailed cosmetic visual observation requested)' : 'no'}`;

  const contentBlocks: Array<
    | { type: 'text'; text: string }
    | { type: 'image'; mime_type: ParsedInlineImage['mimeType']; data: string }
  > = parsedImage
    ? [
        { type: 'image', mime_type: parsedImage.mimeType, data: parsedImage.data },
        { type: 'text', text: userPrompt }
      ]
    : [{ type: 'text', text: userPrompt }];

  for (const step of GEMINI_CONFIG.analystChain) {
    const remainingMs = GEMINI_CONFIG.analystDeadlineMs - (performance.now() - start);
    if (remainingMs < GEMINI_CONFIG.minAttemptRemainingMs) break;
    const attemptBudget = Math.max(
      GEMINI_CONFIG.minAttemptRemainingMs,
      Math.min(step.attemptTimeoutMs, Math.floor(remainingMs))
    );

    try {
      const interaction = await runWithTimeout(
        () =>
          ai.interactions.create(
            {
              model: step.model,
              input: [{ type: 'user_input', content: contentBlocks }],
              system_instruction: systemInstruction,
              generation_config: {
                thinking_level: step.thinkingLevel
              },
              response_format: {
                type: 'text',
                mime_type: 'application/json',
                schema: {
                  type: 'object',
                  properties: {
                    headline: { type: 'string' },
                    skinStateSummary: { type: 'string' },
                    photoObservation: { type: 'string' },
                    snapshotScore: { type: 'number' },
                    snapshotFactors: {
                      type: 'array',
                      items: {
                        type: 'object',
                        properties: {
                          label: { type: 'string' },
                          impact: { type: 'string', enum: ['positive', 'watch'] },
                          note: { type: 'string' }
                        },
                        required: ['label', 'impact', 'note']
                      }
                    },
                    keyTriggers: { type: 'array', items: { type: 'string' } },
                    timelineExpectation: { type: 'string' },
                    twoWeekExpectation: { type: 'string' },
                    longTermExpectation: { type: 'string' },
                    ingredientSafetyChecks: { type: 'array', items: { type: 'string' } },
                    scores: {
                      type: 'object',
                      properties: {
                        clarity: { type: 'number' },
                        oilControl: { type: 'number' },
                        hydrationBarrier: { type: 'number' },
                        texturePores: { type: 'number' },
                        underEyeFreshness: { type: 'number' }
                      },
                      required: [
                        'clarity',
                        'oilControl',
                        'hydrationBarrier',
                        'texturePores',
                        'underEyeFreshness'
                      ]
                    },
                    amProtocol: {
                      type: 'array',
                      items: {
                        type: 'object',
                        properties: {
                          productId: { type: 'string' },
                          stepLabel: { type: 'string' },
                          instruction: { type: 'string' },
                          reason: { type: 'string' }
                        },
                        required: ['productId', 'stepLabel', 'instruction', 'reason']
                      }
                    },
                    pmProtocol: {
                      type: 'array',
                      items: {
                        type: 'object',
                        properties: {
                          productId: { type: 'string' },
                          stepLabel: { type: 'string' },
                          instruction: { type: 'string' },
                          reason: { type: 'string' }
                        },
                        required: ['productId', 'stepLabel', 'instruction', 'reason']
                      }
                    },
                    timingTips: { type: 'array', items: { type: 'string' } },
                    matchedJournalIds: { type: 'array', items: { type: 'string' } }
                  },
                  required: [
                    'headline',
                    'skinStateSummary',
                    'snapshotScore',
                    'snapshotFactors',
                    'keyTriggers',
                    'timelineExpectation',
                    'twoWeekExpectation',
                    'longTermExpectation',
                    'ingredientSafetyChecks',
                    'scores',
                    'amProtocol',
                    'pmProtocol',
                    'timingTips',
                    'matchedJournalIds'
                  ]
                }
              },
              store: false
            },
            {
              maxRetries: 0,
              timeout: attemptBudget
            }
          ),
        attemptBudget
      );

      const rawText = extractInteractionText(interaction);
      if (!rawText) continue;

      const parsed = parseJsonObject<Partial<SkinAnalystReport>>(rawText);
      if (!parsed || !parsed.headline || !Array.isArray(parsed.amProtocol) || !Array.isArray(parsed.pmProtocol)) {
        continue;
      }

      const photoObs =
        parsedImage &&
        typeof parsed.photoObservation === 'string' &&
        parsed.photoObservation.trim()
          ? parsed.photoObservation.trim()
          : parsedImage
            ? localFallback.photoObservation
            : undefined;

      const mergedScores = {
        clarity: clampScore(parsed.scores?.clarity, localFallback.scores.clarity),
        oilControl: clampScore(parsed.scores?.oilControl, localFallback.scores.oilControl),
        hydrationBarrier: clampScore(
          parsed.scores?.hydrationBarrier,
          localFallback.scores.hydrationBarrier
        ),
        texturePores: clampScore(parsed.scores?.texturePores, localFallback.scores.texturePores),
        underEyeFreshness: clampScore(
          parsed.scores?.underEyeFreshness,
          localFallback.scores.underEyeFreshness
        )
      };

      const computedSnapshotFallback = Math.round(
        ((mergedScores.clarity +
          mergedScores.oilControl +
          mergedScores.hydrationBarrier +
          mergedScores.texturePores +
          mergedScores.underEyeFreshness) /
          50) *
          100
      );

      const report: SkinAnalystReport = {
        headline: parsed.headline.trim() || localFallback.headline,
        skinStateSummary:
          typeof parsed.skinStateSummary === 'string' && parsed.skinStateSummary.trim()
            ? parsed.skinStateSummary.trim()
            : localFallback.skinStateSummary,
        ...(photoObs ? { photoObservation: photoObs } : {}),
        snapshotScore: clampSnapshotScore(parsed.snapshotScore, computedSnapshotFallback),
        snapshotFactors: sanitizeSnapshotFactors(
          parsed.snapshotFactors,
          localFallback.snapshotFactors
        ),
        ingredientSafetyChecks:
          Array.isArray(parsed.ingredientSafetyChecks) && parsed.ingredientSafetyChecks.length > 0
            ? parsed.ingredientSafetyChecks
                .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
                .slice(0, 4)
            : localFallback.ingredientSafetyChecks,
        twoWeekExpectation:
          typeof parsed.twoWeekExpectation === 'string' && parsed.twoWeekExpectation.trim()
            ? parsed.twoWeekExpectation.trim()
            : localFallback.twoWeekExpectation,
        longTermExpectation:
          typeof parsed.longTermExpectation === 'string' && parsed.longTermExpectation.trim()
            ? parsed.longTermExpectation.trim()
            : localFallback.longTermExpectation,
        keyTriggers:
          Array.isArray(parsed.keyTriggers) && parsed.keyTriggers.length > 0
            ? parsed.keyTriggers.filter((t): t is string => typeof t === 'string').slice(0, 4)
            : localFallback.keyTriggers,
        timelineExpectation:
          typeof parsed.timelineExpectation === 'string' && parsed.timelineExpectation.trim()
            ? parsed.timelineExpectation.trim()
            : localFallback.timelineExpectation,
        scores: mergedScores,
        amProtocol: enforceProtocolSafety(
          parsed.amProtocol as RoutineStepPrescription[],
          input,
          localFallback.amProtocol
        ),
        pmProtocol: enforceProtocolSafety(
          parsed.pmProtocol as RoutineStepPrescription[],
          input,
          localFallback.pmProtocol
        ),
        timingTips:
          Array.isArray(parsed.timingTips) && parsed.timingTips.length > 0
            ? parsed.timingTips.filter((t): t is string => typeof t === 'string').slice(0, 4)
            : localFallback.timingTips,
        matchedJournalIds:
          Array.isArray(parsed.matchedJournalIds) && parsed.matchedJournalIds.length > 0
            ? parsed.matchedJournalIds.filter(
                (id): id is string => typeof id === 'string' && VALID_JOURNAL_IDS.has(id)
              )
            : localFallback.matchedJournalIds,
        generatedAt: new Date().toISOString()
      };

      return {
        status: 200,
        payload: {
          fallback: false,
          report,
          source: step.model,
          latencyMs: elapsedMs(start)
        }
      };
    } catch (err) {
      if (!isFallbackWorthyError(err)) {
        break;
      }
    }
  }

  return returnFallback();
}

interface VercelReq extends IncomingMessage {
  method?: string;
  body?: SkinAnalystRequestBody | string;
}

interface VercelRes extends ServerResponse {
  status?: (code: number) => VercelRes;
  json?: (data: unknown) => void;
}

async function readJsonBody(req: VercelReq): Promise<SkinAnalystRequestBody> {
  if (req.body && typeof req.body === 'object') return req.body as SkinAnalystRequestBody;
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body) as SkinAnalystRequestBody;
    } catch {
      return {};
    }
  }
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8')) as SkinAnalystRequestBody;
  } catch {
    return {};
  }
}

export default async function handler(req: VercelReq, res: VercelRes): Promise<void> {
  const sendJson = (status: number, data: unknown) => {
    if (typeof res.status === 'function' && typeof res.json === 'function') {
      res.status(status).json(data);
      return;
    }
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify(data));
  };

  if (req.method !== 'POST') {
    sendJson(405, { error: 'Method not allowed. Use POST.' });
    return;
  }

  const clientIp = getClientIp(req);
  const rate = checkRateLimit(`skin-analyst:${clientIp}`, 8, 60_000);
  if (!rate.allowed) {
    res.setHeader('Retry-After', String(rate.resetInSeconds));
    sendJson(429, {
      fallback: true,
      error: 'Too many skin analysis requests. Please wait a minute and try again.',
      retryAfterSeconds: rate.resetInSeconds
    });
    return;
  }

  const body = await readJsonBody(req);
  const { status, payload } = await handleSkinAnalystRequest(body);
  sendJson(status, payload);
}
