import { Product } from '../types';
import { PRODUCTS } from '../data/products';
import { getSkinProfileContextSummary } from '../utils/skinProgress';
import { generateLocalChatReply } from '../../api/_shared/localEngines';

export interface GroundingSource {
  url: string;
  title?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  recommendedProducts?: Product[];
  quickActions?: string[];
  groundingSources?: GroundingSource[];
  error?: boolean;
  retryPrompt?: string;
}

export type ChatSource =
  | 'gemini-helium'
  | 'gemini-4-hydrogen'
  | 'gemini-3.5-flash-lite'
  | 'local-fallback';

export interface ChatResponse {
  message: string;
  recommendedProducts: Product[];
  suggestedPrompts: string[];
  groundingSources?: GroundingSource[];
  source: ChatSource;
  latencyMs: number;
  fallback: boolean;
}

const REQUEST_DEADLINE_MS = 10500;

const DEFAULT_PROMPTS = [
  'How do I test my skin type?',
  'Mera skin dry hai, kaunsa moisturizer?',
  'Order of Vitamin C & Retinol'
];

class ChatService {
  private apiEndpoint = '/api/chat';

  constructor() {
    const metaEnv = (import.meta as unknown as { env?: Record<string, string> }).env;
    if (metaEnv?.VITE_AI_CHAT_API_URL) {
      this.apiEndpoint = metaEnv.VITE_AI_CHAT_API_URL;
    }
  }

  public async sendMessage(
    query: string,
    history: ChatMessage[] = []
  ): Promise<ChatResponse> {
    const startedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const skinContext = getSkinProfileContextSummary();
    const compactHistory = history
      .filter((m) => !m.error && typeof m.text === 'string' && m.text.trim().length > 0)
      .slice(-10)
      .map((m) => ({ sender: m.sender, text: m.text }));

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), REQUEST_DEADLINE_MS);

    try {
      const response = await fetch(this.apiEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          history: compactHistory,
          skinContext
        }),
        signal: controller.signal
      });

      if (response.ok) {
        const data = await response.json();
        if (typeof data?.message === 'string' && data.message.trim().length > 0) {
          const hasExplicitList = Array.isArray(data.recommendedProductIds);
          const explicitIds: string[] = hasExplicitList ? data.recommendedProductIds : [];
          const resolvedProducts = this.resolveProducts(
            hasExplicitList ? explicitIds : this.inferMentionedProductIds(data.message)
          );
          const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
          const groundingSources: GroundingSource[] = Array.isArray(data.groundingSources)
            ? data.groundingSources.filter(
                (s: unknown): s is GroundingSource =>
                  Boolean(s && typeof (s as GroundingSource).url === 'string')
              )
            : [];
          return {
            message: data.message.trim(),
            recommendedProducts: resolvedProducts,
            suggestedPrompts:
              Array.isArray(data.suggestedPrompts) && data.suggestedPrompts.length > 0
                ? data.suggestedPrompts.slice(0, 4)
                : DEFAULT_PROMPTS,
            ...(groundingSources.length > 0 ? { groundingSources } : {}),
            source: this.normalizeSource(data.source),
            latencyMs:
              typeof data.latencyMs === 'number' && Number.isFinite(data.latencyMs)
                ? data.latencyMs
                : Math.round(now - startedAt),
            fallback: Boolean(data.fallback)
          };
        }
      }
    } catch {
      // Deterministic client fallback ensures zero raw 503s or stuck spinners
    } finally {
      window.clearTimeout(timer);
    }

    const local = generateLocalChatReply(query, compactHistory);
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    return {
      message: local.message,
      recommendedProducts: this.resolveProducts(local.recommendedProductIds),
      suggestedPrompts: local.suggestedPrompts.length > 0 ? local.suggestedPrompts : DEFAULT_PROMPTS,
      source: 'local-fallback',
      latencyMs: Math.round(now - startedAt),
      fallback: true
    };
  }

  private normalizeSource(raw: unknown): ChatSource {
    if (
      raw === 'gemini-helium' ||
      raw === 'gemini-4-hydrogen' ||
      raw === 'gemini-3.5-flash-lite' ||
      raw === 'local-fallback'
    ) {
      return raw;
    }
    return 'local-fallback';
  }

  private resolveProducts(productIds: string[]): Product[] {
    const idSet = new Set(productIds);
    return PRODUCTS.filter((p) => idSet.has(p.id)).slice(0, 3);
  }

  private inferMentionedProductIds(text: string): string[] {
    const upper = text.toUpperCase();
    return PRODUCTS.filter((p) => upper.includes(p.name.toUpperCase()))
      .map((p) => p.id)
      .slice(0, 3);
  }
}

export const chatService = new ChatService();
