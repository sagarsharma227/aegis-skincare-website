import { GoogleGenAI } from '@google/genai';

export type GeminiModelId =
  | 'gemini-helium'
  | 'gemini-4-hydrogen'
  | 'gemini-3.5-flash-lite';

export type ModelSource = GeminiModelId | 'local-fallback';

export type ThinkingLevelSetting = 'minimal' | 'low' | 'medium';

export interface ModelChainEntry {
  model: GeminiModelId;
  thinkingLevel: ThinkingLevelSetting;
  /** Maximum ms allowed for this individual attempt (bounded by remaining total deadline). */
  attemptTimeoutMs: number;
}

/**
 * Single source of truth for Gemini model IDs, thinking levels, and timeout budgets.
 * NOTE:
 * - Never pass temperature, top_p, top_k, or thinking_budget on Gemini 4 / Helium models.
 * - gemini-4-hydrogen does NOT support "minimal" thinking_level — keep it at "low".
 * - Do NOT tightly clamp max_output_tokens so reasoning tokens never truncate text output.
 */
export interface GroundingSource {
  url: string;
  title?: string;
}

export const GEMINI_CONFIG = {
  totalDeadlineMs: 9000,
  chatDeadlineMs: 14500,
  analystDeadlineMs: 13200,
  primaryTimeoutMs: 5200,
  minAttemptRemainingMs: 650,
  models: {
    primary: 'gemini-helium' as GeminiModelId,
    fallback1: 'gemini-4-hydrogen' as GeminiModelId,
    fallback2: 'gemini-3.5-flash-lite' as GeminiModelId
  },
  chatChain: [
    { model: 'gemini-helium', thinkingLevel: 'low', attemptTimeoutMs: 8500 },
    { model: 'gemini-4-hydrogen', thinkingLevel: 'low', attemptTimeoutMs: 6500 },
    { model: 'gemini-3.5-flash-lite', thinkingLevel: 'minimal', attemptTimeoutMs: 5500 }
  ] as readonly ModelChainEntry[],
  analystChain: [
    { model: 'gemini-helium', thinkingLevel: 'low', attemptTimeoutMs: 8500 },
    { model: 'gemini-4-hydrogen', thinkingLevel: 'low', attemptTimeoutMs: 5200 },
    { model: 'gemini-3.5-flash-lite', thinkingLevel: 'minimal', attemptTimeoutMs: 7500 }
  ] as readonly ModelChainEntry[]
} as const;

let cachedClient: GoogleGenAI | null = null;
let cachedApiKey: string | null = null;

export function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  if (!cachedClient || cachedApiKey !== apiKey) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });
    cachedApiKey = apiKey;
  }
  return cachedClient;
}

export function extractInteractionText(interaction: unknown): string {
  if (!interaction || typeof interaction !== 'object') return '';
  const obj = interaction as {
    output_text?: string;
    steps?: Array<{
      type?: string;
      content?: Array<{ type?: string; text?: string }>;
    }>;
  };
  if (typeof obj.output_text === 'string' && obj.output_text.trim()) {
    return obj.output_text.trim();
  }
  if (Array.isArray(obj.steps)) {
    const parts: string[] = [];
    for (const step of obj.steps) {
      if (step?.type === 'model_output' && Array.isArray(step.content)) {
        for (const item of step.content) {
          if (item?.type === 'text' && typeof item.text === 'string') {
            parts.push(item.text);
          }
        }
      }
    }
    return parts.join('').trim();
  }
  return '';
}

export function extractUrlCitations(interaction: unknown): GroundingSource[] {
  if (!interaction || typeof interaction !== 'object') return [];
  const obj = interaction as {
    steps?: Array<{
      type?: string;
      content?: Array<{
        type?: string;
        annotations?: Array<{
          type?: string;
          url?: string;
          title?: string;
        }>;
      }>;
    }>;
  };
  if (!Array.isArray(obj.steps)) return [];

  const seen = new Set<string>();
  const sources: GroundingSource[] = [];
  for (const step of obj.steps) {
    if (step?.type !== 'model_output' || !Array.isArray(step.content)) continue;
    for (const block of step.content) {
      if (block?.type !== 'text' || !Array.isArray(block.annotations)) continue;
      for (const ann of block.annotations) {
        if (ann?.type !== 'url_citation' || typeof ann.url !== 'string') continue;
        const url = ann.url.trim();
        if (!url || !/^https?:\/\//i.test(url) || seen.has(url)) continue;
        seen.add(url);
        sources.push({
          url,
          ...(typeof ann.title === 'string' && ann.title.trim() ? { title: ann.title.trim() } : {})
        });
        if (sources.length >= 4) return sources;
      }
    }
  }
  return sources;
}

export function isFallbackWorthyError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return true;
  const anyErr = err as { status?: number; name?: string; code?: string; message?: string };
  const status = Number(anyErr.status || 0);
  const msg = String(anyErr.message || '').toLowerCase();
  const name = String(anyErr.name || '').toLowerCase();

  // Do not burn fallback quota or latency on non-transient authentication/key/permission errors
  if (
    status === 401 ||
    status === 403 ||
    msg.includes('api key') ||
    msg.includes('api_key') ||
    msg.includes('invalid key') ||
    msg.includes('unauthorized') ||
    msg.includes('unauthenticated') ||
    msg.includes('permission_denied') ||
    msg.includes('permission denied') ||
    msg.includes('forbidden')
  ) {
    return false;
  }

  if (
    status === 429 ||
    status === 500 ||
    status === 502 ||
    status === 503 ||
    status === 504 ||
    status === 404 ||
    status === 400
  ) {
    return true;
  }
  if (
    name.includes('abort') ||
    name.includes('timeout') ||
    msg.includes('abort') ||
    msg.includes('timeout') ||
    msg.includes('timed out') ||
    msg.includes('unavailable') ||
    msg.includes('overloaded') ||
    msg.includes('resource_exhausted') ||
    msg.includes('not_found') ||
    msg.includes('rate limit')
  ) {
    return true;
  }
  return true;
}

export async function runWithTimeout<T>(
  factory: (signal: AbortSignal) => Promise<T>,
  timeoutMs: number
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(new Error(`Timeout after ${timeoutMs}ms`)), timeoutMs);
  try {
    return await Promise.race([
      factory(controller.signal),
      new Promise<never>((_, reject) => {
        controller.signal.addEventListener(
          'abort',
          () => reject(controller.signal.reason || new Error(`Timeout after ${timeoutMs}ms`)),
          { once: true }
        );
      })
    ]);
  } finally {
    clearTimeout(timer);
  }
}

export function parseJsonObject<T>(raw: string): T | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    return JSON.parse(trimmed) as T;
  } catch {
    const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
    if (fenced?.[1]) {
      try {
        return JSON.parse(fenced[1]) as T;
      } catch {
        // continue
      }
    }
    const braced = trimmed.match(/\{[\s\S]*\}/);
    if (braced?.[0]) {
      try {
        return JSON.parse(braced[0]) as T;
      } catch {
        return null;
      }
    }
    return null;
  }
}

export function elapsedMs(startPerfMs: number): number {
  return Math.max(1, Math.round(performance.now() - startPerfMs));
}
