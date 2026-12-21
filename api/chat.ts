import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  GEMINI_CONFIG,
  GroundingSource,
  ModelSource,
  elapsedMs,
  extractInteractionText,
  extractUrlCitations,
  getGeminiClient,
  isFallbackWorthyError,
  parseJsonObject,
  runWithTimeout
} from './_shared/geminiConfig';
import { getLiveSiteManifestJson, SITE_CONTACT } from './_shared/siteManifest';
import {
  HistoryItem,
  detectHinglish,
  detectLanguageMode,
  generateLocalChatReply
} from './_shared/localEngines';
import { PRODUCTS } from '../src/data/products';
import { checkRateLimit, getClientIp } from './_shared/rateLimit';

const VALID_PRODUCT_IDS = new Set(PRODUCTS.map((p) => p.id));

export interface ChatRequestBody {
  message?: unknown;
  history?: unknown;
  skinContext?: unknown;
  stream?: unknown;
}

export interface ChatApiResponsePayload {
  fallback: boolean;
  message: string;
  recommendedProductIds: string[];
  suggestedPrompts: string[];
  groundingSources?: GroundingSource[];
  source: ModelSource;
  latencyMs: number;
}

interface HandleChatOptions {
  /** Internal test hook used strictly by automated QA scripts, never read from HTTP body. */
  simulateUpstreamFailure?: boolean;
}

/**
 * Strict guardrail:
 * - NEVER trigger Google Search for AEGIS MEN products, prices, stock, bundles, shipping, creator, or site info.
 * - Enable Search Grounding ONLY for live/external/recent-research questions outside the site catalog.
 */
export function shouldUseSearchGrounding(query: string): boolean {
  const lower = query.toLowerCase();
  const isSiteOrCatalogQuery =
    /\b(aegis|purify|hydra|recover|repair|calm|clear routine|even routine|starter system|shield matte|shield hydrate|body wash|after shave|aegis wash|aegis eye|aegis even|aegis matte|price|cost|kitna|kitne|rate|mrp|₹|rs\.?|inr|stock|bundle|combo|shipping|delivery|return|refund|checkout|order|cart|bag|github|repo|sagar|creator|who made|who built|kisne banaya|kisne banayi|portfolio|concept project|feedback|email|skin analyst|skin analysis)\b/.test(
      lower
    );
  if (isSiteOrCatalogQuery) return false;

  const isSkinHealthClimateQuery =
    /\b(uv index|weather|forecast|humidity|temperature|aqi|air quality|pollen|climate|sun|skin|acne|spf|sunscreen|dermatolog|health|nutrition|diet|vitamin|protein|hydration)\b/.test(
      lower
    );
  if (!isSkinHealthClimateQuery) return false;

  return /\b(uv index|today|weather|forecast|humidity in|temperature in|aqi|air quality|pollen|climate in|recent study|latest study|latest research|clinical study|new study|pubmed|2024|2025|2026|current news|right now|latest)\b/.test(
    lower
  );
}

const PIVOT_ANGLES = [
  'morning UV protection & matte sunscreen layering',
  'oil control, blackheads & pore-clearing Salicylic Acid',
  'skin barrier ceramides & locking in moisture after washing',
  'razor burn, post-shave redness & pH 5.0–5.5 cleansing',
  'dark spots, sun tan recovery & Niacinamide pairing',
  'overnight skin repair, sleep quality & sweat hygiene'
] as const;

function normalizeTokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\u0900-\u097f\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .filter((w) => w.length > 1);
}

function splitSentences(text: string): string[] {
  return text
    .split(/[.!?\n।]+/)
    .map((s) => s.toLowerCase().replace(/[^a-z0-9\u0900-\u097f\s]/g, ' ').replace(/\s+/g, ' ').trim())
    .filter((s) => s.length >= 16);
}

function hasRepeatedLinesOrWords(candidate: string, history: HistoryItem[]): boolean {
  const priorAssistant = history.filter((h) => h.sender === 'assistant').slice(-8);
  if (priorAssistant.length === 0) return false;

  const candSentences = splitSentences(candidate);
  const candOpen = candSentences[0] || candidate.trim().slice(0, 48).toLowerCase();
  const candTokens = normalizeTokens(candidate);
  const candFourGrams = new Set<string>();
  for (let i = 0; i <= candTokens.length - 4; i++) {
    candFourGrams.add(candTokens.slice(i, i + 4).join(' '));
  }

  for (const prev of priorAssistant) {
    const prevSentences = splitSentences(prev.text);
    const prevOpen = prevSentences[0] || prev.text.trim().slice(0, 48).toLowerCase();
    if (candOpen && prevOpen && (candOpen === prevOpen || candOpen.slice(0, 32) === prevOpen.slice(0, 32))) {
      return true;
    }
    for (const s of candSentences) {
      if (prevSentences.some((ps) => ps === s)) return true;
    }
    if (candFourGrams.size >= 4) {
      const prevTokens = normalizeTokens(prev.text);
      let overlap = 0;
      for (let i = 0; i <= prevTokens.length - 4; i++) {
        const g = prevTokens.slice(i, i + 4).join(' ');
        if (candFourGrams.has(g)) overlap++;
      }
      if (overlap / candFourGrams.size >= 0.3) return true;
    }
  }
  return false;
}

function stripForbiddenFitnessTerms(text: string): string {
  return text
    .replace(/,\s*health,?\s*(?:and|&)\s*fitness\b/gi, ', grooming, and daily health')
    .replace(/\band fitness\b/gi, 'and daily health')
    .replace(/\bfitness\b/gi, 'daily health')
    .replace(/फिटनेस/g, 'दैनिक स्वास्थ्य');
}

function asksAboutProductsExplicitly(query: string): boolean {
  const lower = query.toLowerCase();
  return (
    /[\u0900-\u097F]/.test(query)
      ? /(प्रोडक्ट|खरीद|कीमत|दाम|रुपये|रूटीन सुझा|कौनसा फेस वॉश|कौनसा सनस्क्रीन|कौनसा मॉइस्चराइजर|aegis)/i.test(
          query
        )
      : false
  ) ||
    /\b(aegis|price|cost|kitna|kitne|rate|mrp|₹|rs\.?|inr|buy|order|recommend|suggest a product|kaunsa product|kaunsa moisturizer|kaunsa sunscreen|kaunsa face wash|kaunsa wash|what should i buy|which product|product|bundle|kit|routine)\b/.test(
      lower
    );
}

function buildChatSystemInstruction(
  query: string,
  history: HistoryItem[],
  skinContext?: string
): string {
  const manifestJson = getLiveSiteManifestJson();
  const langMode = detectLanguageMode(query);
  const explicitProductIntent = asksAboutProductsExplicitly(query);
  const recentAssistant = history
    .filter((h) => h.sender === 'assistant')
    .slice(-6)
    .map((h) => h.text.slice(0, 180));

  const repeatedUser = history.some(
    (h) => h.sender === 'user' && h.text.trim().toLowerCase() === query.trim().toLowerCase()
  );
  const suggestedAngle = PIVOT_ANGLES[history.length % PIVOT_ANGLES.length];

  const languageRule =
    langMode === 'hindi-devanagari'
      ? 'The user wrote in Hindi (Devanagari script). Reply in natural, clear, conversational Hindi (Devanagari script — simple everyday terms, no robotic machine translation).'
      : langMode === 'hinglish' || detectHinglish(query)
        ? 'The user wrote in Roman Hinglish. Reply in natural, warm, practical Hinglish using strictly standard ASCII English letters (never mix Devanagari or Bengali scripts).'
        : 'Reply in clear, warm, practical English (unless the user explicitly asks for Hindi or Hinglish).';

  const sellingRule = explicitProductIntent
    ? 'The user explicitly asked about products, prices, or a routine recommendation—you may include up to 1–3 relevant AEGIS MEN product IDs from the manifest when directly helpful, quoting exact ₹ prices only if asked or comparing kits.'
    : 'CRITICAL NON-SELLING RULE: The user did NOT ask to buy or browse products! Answer their question purely, honestly, and thoroughly with real skincare science / everyday practical knowledge. Do NOT push, pitch, or shoe-horn AEGIS MEN products or ₹ prices into your answer, and return "recommendedProductIds": [].';

  const skinNote = skinContext?.trim()
    ? `\nUSER SAVED SKIN ANALYST CONTEXT (use subtly only if relevant to their question): ${skinContext.trim().slice(0, 450)}`
    : '';

  return `You are AEGIS AI — a sharp, knowledgeable skincare science, grooming, and daily health specialist (created within the AEGIS MEN portfolio concept by ${SITE_CONTACT.creator}).

SITE & PRODUCT REFERENCE (use ONLY when the user asks about AEGIS MEN, products, prices, creator, shipping, or routines):
${manifestJson}

RULES:
1. DIRECTLY ANSWER THE ASKED QUESTION FIRST: Read the exact question carefully—every specific detail (body area, symptom, ingredient, timing, comparison, weather, "why" vs "how", or follow-up pronoun). Open immediately with a direct, accurate, tailored answer to what they actually asked—never give a generic template or evade specifics.
2. SCOPE & INTENT: Your expertise covers **skincare science** (acne, oiliness, dryness, active layering like Vitamin C/Niacinamide/Retinol/BHA/AHA/Azelaic, SPF, shaving, barrier health), **grooming**, **daily health** (sleep, hydration, balanced diet, stress), and **AEGIS MEN** products/site info. NEVER use the word "fitness".
3. LANGUAGE MATCH: ${languageRule}
4. NO FORCED SELLING: ${sellingRule}
5. ADAPTIVE DEPTH & STRUCTURE: Match your depth to the question—give a crisp 2–4 line answer for quick questions, or a clear structured breakdown with short bold points for "why", "how", comparisons, or multi-step routines. Use concrete science/practical details instead of vague advice.
6. FULL MULTI-TURN MEMORY: Track the entire conversation history cleanly so follow-ups ("aur raat ko?", "what about after shaving?", "can I mix that with vitamin c?", "why?") refer accurately to the previously discussed product, skin type, or ingredient.
7. FRESH, NON-REPETITIVE PHRASING: ${
    repeatedUser
      ? 'The user repeated an earlier prompt—answer from a fresh angle with different examples and wording.'
      : 'Keep every reply naturally phrased for the specific question without copying stock openings or templates from earlier turns.'
  }${
    recentAssistant.length
      ? ` Prior assistant openings (vary your phrasing naturally): ${JSON.stringify(recentAssistant)}.`
      : ''
  }
8. BEYOND SKINCARE & DAILY HEALTH (OUT-OF-SCOPE RULE): If the user asks anything unrelated to skincare, grooming, daily health, or the AEGIS MEN website (such as coding, math, movies, politics, sports scores, finance, travel, or general trivia):
   - Give ONE very short direct factual answer (max ~15–20 words).
   - Smoothly invite the user back to skincare, grooming, or daily health using a FRESH angle (for this turn, consider: **${suggestedAngle}**)—never using a canned template and NEVER mentioning the word "fitness".
   - MUST return "recommendedProductIds": [] and fresh skincare/health "suggestedPrompts".
9. MEDICAL BOUNDARY: Never diagnose medical conditions or prescribe prescription drugs (recommend a board-certified dermatologist or physician for medical issues like cystic acne, eczema, infections, or prescription dosing).
10. OUTPUT FORMAT: Return valid JSON with keys "message" (string), "recommendedProductIds" (array of 0–3 manifest product IDs — MUST be [] unless the user explicitly asked for products/prices/routine picks), and "suggestedPrompts" (2–3 fresh short follow-ups tailored specifically to the user's question and language that have NOT been asked yet).${skinNote}`;
}

export async function handleChatRequest(
  body: ChatRequestBody,
  options: HandleChatOptions = {}
): Promise<{ status: number; payload: ChatApiResponsePayload }> {
  const start = performance.now();
  const message = typeof body?.message === 'string' ? body.message.trim() : '';

  if (!message) {
    return {
      status: 400,
      payload: {
        fallback: true,
        message: 'A message string is required.',
        recommendedProductIds: [],
        suggestedPrompts: [],
        source: 'local-fallback',
        latencyMs: elapsedMs(start)
      }
    };
  }

  const history: HistoryItem[] = Array.isArray(body?.history)
    ? body.history
        .filter(
          (item): item is { sender: string; text: string } =>
            Boolean(item && typeof item.text === 'string' && item.text.trim())
        )
        .slice(-12)
        .map((item) => ({
          sender: item.sender === 'assistant' ? 'assistant' : 'user',
          text: item.text.slice(0, 1200)
        }))
    : [];

  const skinContext = typeof body?.skinContext === 'string' ? body.skinContext : undefined;

  const returnLocalFallback = (): { status: number; payload: ChatApiResponsePayload } => {
    const local = generateLocalChatReply(message, history);
    return {
      status: 200,
      payload: {
        fallback: true,
        message: local.message,
        recommendedProductIds: local.recommendedProductIds,
        suggestedPrompts: local.suggestedPrompts,
        source: 'local-fallback',
        latencyMs: elapsedMs(start)
      }
    };
  };

  if (options.simulateUpstreamFailure) {
    return returnLocalFallback();
  }

  const ai = getGeminiClient();
  if (!ai) {
    return returnLocalFallback();
  }

  const systemInstruction = buildChatSystemInstruction(message, history, skinContext);
  const inputSteps: Array<
    | { type: 'user_input'; content: Array<{ type: 'text'; text: string }> }
    | { type: 'model_output'; content: Array<{ type: 'text'; text: string }> }
  > = [
    ...history.map((h) => ({
      type: (h.sender === 'assistant' ? 'model_output' : 'user_input') as 'model_output' | 'user_input',
      content: [{ type: 'text' as const, text: h.text }]
    })),
    {
      type: 'user_input' as const,
      content: [{ type: 'text' as const, text: message }]
    }
  ];

  const useSearch = shouldUseSearchGrounding(message);
  const deadlineMs = useSearch ? 12500 : GEMINI_CONFIG.chatDeadlineMs;

  for (const step of GEMINI_CONFIG.chatChain) {
    const remainingMs = deadlineMs - (performance.now() - start);
    if (remainingMs < GEMINI_CONFIG.minAttemptRemainingMs) break;
    const allowSearchOnStep = useSearch && step.model === 'gemini-helium';
    const attemptBudget = Math.max(
      GEMINI_CONFIG.minAttemptRemainingMs,
      Math.min(allowSearchOnStep ? 9000 : step.attemptTimeoutMs, Math.floor(remainingMs))
    );

    try {
      const requestPayload = allowSearchOnStep
        ? {
            model: step.model,
            input: inputSteps,
            system_instruction: `${systemInstruction}\n\nNOTE: Search grounding is enabled for this external live/research question. Answer concisely in plain text (2–5 short lines, no JSON wrapper) and cite facts accurately.`,
            tools: [{ type: 'google_search' as const }],
            generation_config: {
              thinking_level: step.thinkingLevel
            },
            store: false
          }
        : {
            model: step.model,
            input: inputSteps,
            system_instruction: systemInstruction,
            generation_config: {
              thinking_level: step.thinkingLevel
            },
            response_format: {
              type: 'text' as const,
              mime_type: 'application/json' as const,
              schema: {
                type: 'object',
                properties: {
                  message: { type: 'string' },
                  recommendedProductIds: {
                    type: 'array',
                    items: { type: 'string' }
                  },
                  suggestedPrompts: {
                    type: 'array',
                    items: { type: 'string' }
                  }
                },
                required: ['message', 'recommendedProductIds', 'suggestedPrompts']
              }
            },
            store: false
          };

      const interaction = await runWithTimeout(
        () =>
          ai.interactions.create(requestPayload, {
            maxRetries: 0,
            timeout: attemptBudget
          }),
        attemptBudget
      );

      const rawText = extractInteractionText(interaction);
      if (!rawText) continue;

      const groundingSources = allowSearchOnStep ? extractUrlCitations(interaction) : [];

      if (allowSearchOnStep) {
        return {
          status: 200,
          payload: {
            fallback: false,
            message: rawText,
            recommendedProductIds: [],
            suggestedPrompts: ['Which SPF 50 fits oily skin?', 'Open Skin Analysis'],
            ...(groundingSources.length > 0 ? { groundingSources } : {}),
            source: step.model,
            latencyMs: elapsedMs(start)
          }
        };
      }

      const parsed = parseJsonObject<{
        message?: string;
        recommendedProductIds?: string[];
        suggestedPrompts?: string[];
      }>(rawText);

      const rawMsg =
        parsed?.message && typeof parsed.message === 'string' && parsed.message.trim()
          ? parsed.message.trim()
          : rawText;

      if (!rawMsg) continue;

      let finalMsg = stripForbiddenFitnessTerms(rawMsg);

      // Only fall back on verbatim duplicate responses so contextual Gemini follow-ups are never discarded.
      const normalizedFinal = finalMsg.trim().toLowerCase();
      const isExactDuplicate = history.some(
        (h) => h.sender === 'assistant' && h.text.trim().toLowerCase() === normalizedFinal
      );
      if (isExactDuplicate) {
        const localFresh = generateLocalChatReply(message, history);
        if (localFresh.message.trim().toLowerCase() !== normalizedFinal) {
          finalMsg = localFresh.message;
        }
      }

      const productIds = Array.isArray(parsed?.recommendedProductIds)
        ? parsed.recommendedProductIds
            .filter((id): id is string => typeof id === 'string' && VALID_PRODUCT_IDS.has(id))
            .slice(0, 3)
        : [];

      const priorPromptsLower = new Set(
        history.map((h) => h.text.trim().toLowerCase())
      );

      const prompts =
        Array.isArray(parsed?.suggestedPrompts) && parsed.suggestedPrompts.length > 0
          ? parsed.suggestedPrompts
              .map((p) => (typeof p === 'string' ? stripForbiddenFitnessTerms(p).trim() : ''))
              .filter((p) => p.length > 0 && !priorPromptsLower.has(p.toLowerCase()))
              .slice(0, 3)
          : ['How does skin barrier repair work?', 'Open Skin Analysis'];

      return {
        status: 200,
        payload: {
          fallback: false,
          message: finalMsg,
          recommendedProductIds: productIds,
          suggestedPrompts:
            prompts.length > 0
              ? prompts
              : ['Why does skin pH matter?', 'Open Skin Analysis'],
          source: step.model,
          latencyMs: elapsedMs(start)
        }
      };
    } catch (err) {
      if (!isFallbackWorthyError(err)) {
        break;
      }
      // Continue immediately to next fallback model within total deadline
    }
  }

  return returnLocalFallback();
}

// Vercel Serverless Function default export (compatible with Node req/res & Express)
interface VercelReq extends IncomingMessage {
  method?: string;
  body?: ChatRequestBody | string;
}

interface VercelRes extends ServerResponse {
  status?: (code: number) => VercelRes;
  json?: (data: unknown) => void;
}

async function readJsonBody(req: VercelReq): Promise<ChatRequestBody> {
  if (req.body && typeof req.body === 'object') return req.body as ChatRequestBody;
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body) as ChatRequestBody;
    } catch {
      return {};
    }
  }
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8')) as ChatRequestBody;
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
  const rate = checkRateLimit(`chat:${clientIp}`, 20, 60_000);
  if (!rate.allowed) {
    res.setHeader('Retry-After', String(rate.resetInSeconds));
    sendJson(429, {
      fallback: true,
      error: 'Too many requests. Please wait a minute before sending another message.',
      retryAfterSeconds: rate.resetInSeconds
    });
    return;
  }

  const body = await readJsonBody(req);
  const { status, payload } = await handleChatRequest(body);
  sendJson(status, payload);
}
