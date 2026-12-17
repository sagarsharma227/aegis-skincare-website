import { Product } from '../types';
import { PRODUCTS } from '../data/products';
import { INGREDIENTS_DATA } from '../data/ingredients';
import { getSkinProfileContextSummary } from '../utils/skinProgress';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  recommendedProducts?: Product[];
  quickActions?: string[];
}

export interface ChatResponse {
  message: string;
  recommendedProducts?: Product[];
  suggestedPrompts?: string[];
}

/**
 * AEGIS AI Skincare Assistant Service
 *
 * Supports two operational modes:
 * - MODE 1: Local deterministic intelligent assistant using site dataset.
 * - MODE 2: External AI API integration (e.g. Gemini / backend /api/chat) if configured.
 *
 * Always fails gracefully to Mode 1 without exposing secret API keys.
 */
class ChatService {
  private apiEndpoint: string = '/api/chat';

  constructor() {
    // Check for optional custom AI endpoint (never store raw API keys on client)
    const metaEnv = (import.meta as unknown as { env?: Record<string, string> }).env;
    if (metaEnv?.VITE_AI_CHAT_API_URL) {
      this.apiEndpoint = metaEnv.VITE_AI_CHAT_API_URL;
    }
  }

  /**
   * Streaming entry point: emits tokens in real time via SSE with instant local routine fallback
   */
  public async sendMessageStream(
    query: string,
    history: ChatMessage[] = [],
    callbacks: {
      onToken: (chunk: string) => void;
      onDone: (result: {
        recommendedProducts: Product[];
        suggestedPrompts: string[];
      }) => void;
    }
  ): Promise<void> {
    const cleanQuery = query.trim().toLowerCase();
    const skinContext = getSkinProfileContextSummary();

    const emitLocalFallback = async (prefixText = '') => {
      const fallback = this.generateLocalResponse(cleanQuery);
      const textToEmit = prefixText ? '' : fallback.message;
      if (textToEmit) {
        callbacks.onToken(textToEmit);
      }
      callbacks.onDone({
        recommendedProducts: fallback.recommendedProducts || [],
        suggestedPrompts: fallback.suggestedPrompts || [
          'Build my routine',
          'Explain Salicylic Acid',
          'Shaving barrier tips'
        ]
      });
    };

    if (!this.apiEndpoint) {
      await emitLocalFallback();
      return;
    }

    const controller = new AbortController();
    const abortTimer = window.setTimeout(() => controller.abort(), 18000);
    let accumulatedText = '';

    try {
      const response = await fetch(this.apiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'text/event-stream'
        },
        body: JSON.stringify({ message: query, history, stream: true, skinContext }),
        signal: controller.signal
      });

      if (!response.ok || !response.body) {
        await emitLocalFallback();
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let finished = false;

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() || '';

        for (const rawEvent of events) {
          const lines = rawEvent.split('\n');
          let eventName = 'message';
          let dataLine = '';

          for (const line of lines) {
            if (line.startsWith('event:')) {
              eventName = line.slice(6).trim();
            } else if (line.startsWith('data:')) {
              dataLine += line.slice(5).trim();
            }
          }

          if (!dataLine) continue;
          let payload: any;
          try {
            payload = JSON.parse(dataLine);
          } catch {
            continue;
          }

          if (eventName === 'delta' && typeof payload?.text === 'string' && payload.text) {
            accumulatedText += payload.text;
            callbacks.onToken(payload.text);
          } else if (eventName === 'fallback' || eventName === 'error') {
            finished = true;
            await emitLocalFallback(accumulatedText);
            return;
          } else if (eventName === 'done') {
            finished = true;
            if (!accumulatedText.trim()) {
              await emitLocalFallback();
              return;
            }
            const explicitIds: string[] = Array.isArray(payload?.recommendedProductIds)
              ? payload.recommendedProductIds
              : [];
            const resolved = this.resolveProducts(
              explicitIds.length > 0 ? explicitIds : this.inferMentionedProductIds(accumulatedText)
            );
            const prompts: string[] =
              Array.isArray(payload?.suggestedPrompts) && payload.suggestedPrompts.length > 0
                ? payload.suggestedPrompts
                : ['What is my exact layering order?', 'Shaving technique tips', 'How long until I see results?'];
            callbacks.onDone({
              recommendedProducts: resolved,
              suggestedPrompts: prompts
            });
          }
        }
      }

      if (!finished) {
        if (!accumulatedText.trim()) {
          await emitLocalFallback();
        } else {
          callbacks.onDone({
            recommendedProducts: this.resolveProducts(this.inferMentionedProductIds(accumulatedText)),
            suggestedPrompts: ['What is my exact layering order?', 'Shaving technique tips']
          });
        }
      }
    } catch {
      await emitLocalFallback(accumulatedText);
    } finally {
      window.clearTimeout(abortTimer);
    }
  }

  /**
   * Main entry point to send a user query
   */
  public async sendMessage(query: string, history: ChatMessage[] = []): Promise<ChatResponse> {
    const cleanQuery = query.trim().toLowerCase();
    const skinContext = getSkinProfileContextSummary();

    if (this.apiEndpoint) {
      const controller = new AbortController();
      const abortTimer = window.setTimeout(() => controller.abort(), 14000);
      try {
        const response = await fetch(this.apiEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: query, history, skinContext }),
          signal: controller.signal
        });
        if (response.ok) {
          const data = await response.json();
          if (!data.fallback && data.message) {
            const explicitIds: string[] = Array.isArray(data.recommendedProductIds)
              ? data.recommendedProductIds
              : Array.isArray(data.productIds)
                ? data.productIds
                : [];
            const resolved = this.resolveProducts(
              explicitIds.length > 0 ? explicitIds : this.inferMentionedProductIds(data.message)
            );
            return {
              message: data.message,
              recommendedProducts: resolved,
              suggestedPrompts: data.suggestedPrompts || [
                'What is the layering order?',
                'Shaving barrier tips',
                'Build my 3-step routine'
              ]
            };
          }
        }
      } catch {
        // Silent fallback to grounded 3-step derma engine
      } finally {
        window.clearTimeout(abortTimer);
      }
    }

    return this.generateLocalResponse(cleanQuery);
  }

  private resolveProducts(productIds: string[]): Product[] {
    const idSet = new Set(productIds);
    return PRODUCTS.filter((p) => idSet.has(p.id)).slice(0, 3);
  }

  private inferMentionedProductIds(text: string): string[] {
    const upper = text.toUpperCase();
    return PRODUCTS.filter((p) => upper.includes(p.name.toUpperCase())).map((p) => p.id).slice(0, 3);
  }

  private generateLocalResponse(query: string): ChatResponse {
    // 1. Medical & Clinical Disclaimer Check
    if (
      query.includes('cystic') ||
      query.includes('eczema') ||
      query.includes('psoriasis') ||
      query.includes('infection') ||
      query.includes('prescription') ||
      query.includes('tretinoin') ||
      query.includes('dermatologist') ||
      query.includes('cure')
    ) {
      return {
        message:
          "AEGIS MEN formulations are developed around physiological barrier support and everyday skin maintenance. For severe cystic acne, eczema, psoriasis, or prescription guidance, we strongly recommend consulting a board-certified dermatologist. For everyday barrier defense, our gentle pH 5.5 AEGIS WASH and 3:1:1 Ceramide formulations can support comfortable skin recovery alongside professional medical advice.",
        recommendedProducts: [
          PRODUCTS.find((p) => p.id === 'aegis-repair') || PRODUCTS.find((p) => p.id === 'aegis-hydra')!,
          PRODUCTS.find((p) => p.id === 'aegis-wash')!
        ].filter(Boolean),
        suggestedPrompts: [
          'What is the 3-step routine?',
          'Explain 3:1:1 Ceramides',
          'Is AEGIS fragrance-free?'
        ]
      };
    }

    // 2. Build My Routine / What should I use first / AM-PM / Layering
    if (
      query.includes('routine') ||
      query.includes('build my routine') ||
      query.includes('first') ||
      query.includes('start') ||
      query.includes('beginner') ||
      query.includes('how to use') ||
      query.includes('layer') ||
      query.includes('steps') ||
      query.includes('am') ||
      query.includes('pm')
    ) {
      return {
        message:
          "Layering thinnest-to-thickest in under 3 minutes keeps your moisture barrier intact:\n\n" +
          "• Morning (AM) ~ 90s:\n" +
          "  1. Cleanse with lukewarm (never hot) water using AEGIS WASH (pH 5.5).\n" +
          "  2. Hydrate on slightly damp skin with AEGIS HYDRA so humectants lock in water.\n" +
          "  3. Wait ~60s, then apply two finger-lengths of AEGIS SHIELD MATTE SPF 50.\n\n" +
          "• Evening (PM) ~ 60s + Lifestyle:\n" +
          "  1. Cleanse off sweat, pollution, and SPF before bed; swap pillowcases every 3–4 days.\n" +
          "  2. Seal barrier lipids overnight with AEGIS REPAIR or AEGIS HYDRA.",
        recommendedProducts: [
          PRODUCTS.find((p) => p.id === 'aegis-clear-routine') || PRODUCTS[0],
          PRODUCTS.find((p) => p.id === 'aegis-purify')!,
          PRODUCTS.find((p) => p.id === 'aegis-shield-matte')!
        ].filter(Boolean),
        suggestedPrompts: [
          'Open Skin Analyst',
          'Shaving barrier tips',
          'Does the sunscreen leave a white cast?'
        ]
      };
    }

    // 3. Acne / Breakouts / Clogged Pores / Blackheads
    if (
      query.includes('acne') ||
      query.includes('breakout') ||
      query.includes('pimple') ||
      query.includes('blackhead') ||
      query.includes('clogged') ||
      query.includes('pore') ||
      query.includes('blemish')
    ) {
      const clear = PRODUCTS.find((p) => p.id === 'aegis-clear')!;
      const wash = PRODUCTS.find((p) => p.id === 'aegis-wash')!;
      return {
        message:
          "Breakouts respond better to gentle chemical clarification + daily habits than harsh physical scrubs:\n\n" +
          "• Lifestyle & Hygiene: Rinse sweat within 15 minutes post-workout, avoid picking lesions, and wash pillowcases twice weekly.\n" +
          "• Layering Order: Use AEGIS WASH for 30s at night, pat dry, apply a thin layer of AEGIS CLEAR (2% BHA + 10% Niacinamide), and always follow with light hydration so oil doesn't rebound.",
        recommendedProducts: [clear, wash].filter(Boolean),
        suggestedPrompts: [
          'Will this dry my skin out?',
          'How often should I use AEGIS CLEAR?',
          'What moisturizer should I pair with it?'
        ]
      };
    }

    // 4. Oily Skin / Shine / Greasiness
    if (
      query.includes('oily') ||
      query.includes('oil') ||
      query.includes('shine') ||
      query.includes('greasy') ||
      query.includes('sebum') ||
      query.includes('t-zone')
    ) {
      return {
        message:
          "Male skin produces up to 2x more sebum, and stripping it with hot water or harsh soap triggers rebound oiliness.\n\n" +
          "• Barrier Habits: Cleanse max twice daily with lukewarm water, stay hydrated, and apply water-based serum onto damp skin.\n" +
          "• Targeted Pairing: AEGIS CLEAR regulates surface sebum with 10% Niacinamide + 1% Zinc PCA, while AEGIS SHIELD MATTE SPF 50 uses an Oil-Control Polymer Matrix for an Invisible Matte Finish.",
        recommendedProducts: [
          PRODUCTS.find((p) => p.id === 'aegis-clear')!,
          PRODUCTS.find((p) => p.id === 'aegis-shield-matte')!
        ].filter(Boolean),
        suggestedPrompts: [
          'Can I use moisturizer if I am oily?',
          'Is the sunscreen non-comedogenic?',
          'What is the layering order?'
        ]
      };
    }

    // 5. Dry Skin / Flakiness / Tightness / Barrier
    if (
      query.includes('dry') ||
      query.includes('flak') ||
      query.includes('tight') ||
      query.includes('dehydrat') ||
      query.includes('barrier') ||
      query.includes('peel')
    ) {
      const repair = PRODUCTS.find((p) => p.id === 'aegis-repair') || PRODUCTS.find((p) => p.id === 'aegis-hydra')!;
      const wash = PRODUCTS.find((p) => p.id === 'aegis-wash')!;
      return {
        message:
          "Post-shower tightness signals stratum corneum lipid loss and rapid Transepidermal Water Loss.\n\n" +
          "• Daily Technique: Lower shower water temperature, skip morning cleanser if skin feels fragile (lukewarm water rinse only), and apply hydration within 60 seconds while skin is still damp.\n" +
          "• Lipid Support: AEGIS WASH cleanses at pH 5.5, and AEGIS REPAIR replenishes 3:1:1 Ceramides + Madecassoside.",
        recommendedProducts: [repair, wash].filter(Boolean),
        suggestedPrompts: [
          'What is 3:1:1 ratio?',
          'Can I use this post-shave?',
          'Shaving barrier tips'
        ]
      };
    }

    // 6. Shaving / Razor Burn / In-grown Hairs / Stubble
    if (
      query.includes('shav') ||
      query.includes('razor') ||
      query.includes('burn') ||
      query.includes('bump') ||
      query.includes('ingrown') ||
      query.includes('stubble') ||
      query.includes('beard')
    ) {
      return {
        message:
          "Each razor pass removes up to 2 micro-layers of skin cells. Technique makes the biggest difference:\n\n" +
          "• Shaving Technique: Shave right after a warm shower when hair is soft, use single-pass strokes WITH the grain, rinse the blade after every stroke, and skip alcohol-heavy splashes.\n" +
          "• Recovery Layering: Calm micro-abrasions with AEGIS AFTER (1% Bisabolol + 3% Panthenol) on damp skin, then seal with AEGIS SHIELD MATTE SPF 50 to prevent post-shave dark spots.",
        recommendedProducts: [
          PRODUCTS.find((p) => p.id === 'aegis-after') || PRODUCTS.find((p) => p.id === 'aegis-repair')!,
          PRODUCTS.find((p) => p.id === 'aegis-shield-matte')!
        ].filter(Boolean),
        suggestedPrompts: [
          'Does sunscreen stick in beards?',
          'How to stop razor bumps on neck?',
          'Build my 3-step routine'
        ]
      };
    }

    // 7. Sunscreen / SPF / Protection
    if (
      query.includes('sunscreen') ||
      query.includes('spf') ||
      query.includes('shield') ||
      query.includes('white cast') ||
      query.includes('sun') ||
      query.includes('uv')
    ) {
      const shield = PRODUCTS.find((p) => p.id === 'aegis-shield-matte')!;
      return {
        message:
          "AEGIS SHIELD MATTE SPF 50 was engineered specifically to solve the two biggest complaints men have about sunscreen: greasiness and white residue in facial hair.\n\n" +
          "• Invisible Matte Finish & Zero White Cast: Micro-emulsion dries transparent on all skin tones and facial stubble.\n" +
          "• Broad-Spectrum SPF 50 PA++++: High-efficacy UVA/UVB protection that resists sweat and humidity.\n" +
          "• Oil-Control Polymer Matrix: Captures excess T-zone shine throughout the day without clogging pores.",
        recommendedProducts: [shield].filter(Boolean),
        suggestedPrompts: [
          'How much should I apply?',
          'Do I need cleanser to wash it off?',
          'Can I use it under a beard?'
        ]
      };
    }

    // 8. Specific Ingredients Inquiry
    const matchedIngredient = INGREDIENTS_DATA.find((ing) =>
      query.includes(ing.id) ||
      query.includes(ing.name.toLowerCase()) ||
      (ing.id === 'niacinamide' && query.includes('vitamin b3')) ||
      (ing.id === 'salicylic-acid' && (query.includes('bha') || query.includes('salicylic'))) ||
      (ing.id === 'ceramides' && query.includes('ceramide'))
    );

    if (matchedIngredient || query.includes('ingredient') || query.includes('actives')) {
      if (matchedIngredient) {
        const related = PRODUCTS.filter((p) => matchedIngredient.matchedProducts.includes(p.id));
        return {
          message:
            `**${matchedIngredient.name}**\n` +
            `• Category: ${matchedIngredient.category}\n` +
            `• Mechanism: ${matchedIngredient.whatItDoes}\n` +
            `• Best for: ${matchedIngredient.bestFor}\n` +
            `• Scientific Insight: ${matchedIngredient.scientificInsight}`,
          recommendedProducts: related,
          suggestedPrompts: [
            'Explain Salicylic Acid',
            'Explain 3:1:1 Ceramides',
            'View full ingredient list'
          ]
        };
      } else {
        return {
          message:
            "AEGIS MEN relies strictly on biocompatible actives at proven physiological concentrations. Key active ingredients include:\n\n" +
            "• Apple Amino Acids (15%): Sulfate-free cleansing base at pH 5.5\n" +
            "• Salicylic Acid (2.0% BHA): Oil-soluble pore-clearing acid\n" +
            "• Niacinamide (5.0% Vitamin B3): Sebum regulator & barrier promoter\n" +
            "• 3:1:1 Ceramides: Natural lipid restoration for post-shave recovery\n" +
            "• Ectoin (1.0%): Extremolyte cellular environmental defense\n" +
            "• Zinc PCA (1.0%): Antimicrobial mineral balancing shine",
          recommendedProducts: PRODUCTS.slice(0, 3),
          suggestedPrompts: [
            'Tell me about Niacinamide',
            'Tell me about Salicylic Acid',
            'Tell me about Ceramides'
          ]
        };
      }
    }

    // 9. About Sagar / Formulator
    if (query.includes('sagar') || query.includes('founder') || query.includes('who made') || query.includes('team')) {
      return {
        message:
          "Sagar serves as Founder & Chief Formulation Scientist for AEGIS MEN. Directing product development from our Delhi lab, he leads the architectural standard behind all formulations: 100% disclosed active percentages, 0% synthetic fragrance, and barrier-compatible physiological pH levels.",
        suggestedPrompts: [
          'Read our brand philosophy',
          'View our 3-minute protocol',
          'Explore the full formulation catalog'
        ]
      };
    }

    // 10. Fallback / General Guidance
    return {
      message:
        "I'm here to help you find the right AEGIS MEN routine for your skin. Skincare doesn't need to be complicated.\n\n" +
        "You can ask me about:\n" +
        "• Daily AM and PM routines\n" +
        "• Oily skin, blackheads, or acne\n" +
        "• Post-shave razor irritation & dryness\n" +
        "• Invisible SPF 50 sunscreen\n" +
        "• Any active ingredient (BHA, Niacinamide, Ceramides)",
      recommendedProducts: PRODUCTS.slice(0, 2),
      suggestedPrompts: [
        'Build my routine',
        'I have acne & oily skin',
        'My skin is dry after shaving',
        'Open Skin Analyst'
      ]
    };
  }
}

export const chatService = new ChatService();
