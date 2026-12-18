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

const FIRST_TOKEN_DEADLINE_MS = 2650;
const TOTAL_STREAM_DEADLINE_MS = 3800;

/**
 * AEGIS AI Skincare Assistant Service
 *
 * Guarantees <= 4s response turnaround by enforcing both a 2.65s first-token
 * deadline and a 3.8s total-stream ceiling before smoothly engaging the
 * multi-variant everyday dermatology & grooming guidance engine.
 */
class ChatService {
  private apiEndpoint: string = '/api/chat';

  constructor() {
    const metaEnv = (import.meta as unknown as { env?: Record<string, string> }).env;
    if (metaEnv?.VITE_AI_CHAT_API_URL) {
      this.apiEndpoint = metaEnv.VITE_AI_CHAT_API_URL;
    }
  }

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
    let settled = false;

    const emitLocalFallback = () => {
      if (settled) return;
      settled = true;
      const fallback = this.generateLocalResponse(cleanQuery, history);
      callbacks.onToken(fallback.message);
      callbacks.onDone({
        recommendedProducts: fallback.recommendedProducts || [],
        suggestedPrompts: fallback.suggestedPrompts || [
          'How do I test my skin type?',
          'Dark circles & puffy eyes tips',
          'Order of Vitamin C, Retinol & BHA'
        ]
      });
    };

    if (!this.apiEndpoint) {
      emitLocalFallback();
      return;
    }

    const controller = new AbortController();
    let receivedFirstVisibleToken = false;

    // Strict 2.65s first-token + 3.8s total-stream guard ensures total turnaround stays <= 4 seconds
    const firstTokenTimer = window.setTimeout(() => {
      if (!receivedFirstVisibleToken && !settled) {
        controller.abort();
        emitLocalFallback();
      }
    }, FIRST_TOKEN_DEADLINE_MS);

    const totalStreamTimer = window.setTimeout(() => {
      if (!settled) {
        controller.abort();
        if (!accumulatedText.trim()) {
          emitLocalFallback();
        } else {
          settled = true;
          callbacks.onDone({
            recommendedProducts: this.resolveProducts(
              this.inferMentionedProductIds(accumulatedText)
            ),
            suggestedPrompts: [
              'How do I test my skin type?',
              'Purging vs irritation breakouts',
              'Layering order'
            ]
          });
        }
      }
    }, TOTAL_STREAM_DEADLINE_MS);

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
        emitLocalFallback();
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let finished = false;

      while (true) {
        const { value, done } = await reader.read();
        if (done || settled) break;

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() || '';

        for (const rawEvent of events) {
          if (settled) break;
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
            if (!receivedFirstVisibleToken) {
              receivedFirstVisibleToken = true;
              window.clearTimeout(firstTokenTimer);
            }
            accumulatedText += payload.text;
            callbacks.onToken(payload.text);
          } else if (eventName === 'fallback' || eventName === 'error') {
            finished = true;
            if (!accumulatedText.trim()) {
              emitLocalFallback();
            }
            return;
          } else if (eventName === 'done') {
            finished = true;
            if (!accumulatedText.trim()) {
              emitLocalFallback();
              return;
            }
            settled = true;
            const explicitIds: string[] = Array.isArray(payload?.recommendedProductIds)
              ? payload.recommendedProductIds
              : [];
            const resolved = this.resolveProducts(
              explicitIds.length > 0 ? explicitIds : this.inferMentionedProductIds(accumulatedText)
            );
            const prompts: string[] =
              Array.isArray(payload?.suggestedPrompts) && payload.suggestedPrompts.length > 0
                ? payload.suggestedPrompts
                : ['How do I test my skin type?', 'Shaving technique tips', 'Layering order'];
            callbacks.onDone({
              recommendedProducts: resolved,
              suggestedPrompts: prompts
            });
          }
        }
      }

      if (!finished && !settled) {
        if (!accumulatedText.trim()) {
          emitLocalFallback();
        } else {
          settled = true;
          callbacks.onDone({
            recommendedProducts: this.resolveProducts(this.inferMentionedProductIds(accumulatedText)),
            suggestedPrompts: ['How do I test my skin type?', 'Shaving technique tips']
          });
        }
      }
    } catch {
      if (!settled) {
        if (!accumulatedText.trim()) {
          emitLocalFallback();
        } else {
          settled = true;
          callbacks.onDone({
            recommendedProducts: this.resolveProducts(this.inferMentionedProductIds(accumulatedText)),
            suggestedPrompts: ['Layering order', 'Shaving technique tips']
          });
        }
      }
    } finally {
      window.clearTimeout(firstTokenTimer);
      window.clearTimeout(totalStreamTimer);
    }
  }

  public async sendMessage(query: string, history: ChatMessage[] = []): Promise<ChatResponse> {
    const cleanQuery = query.trim().toLowerCase();
    const skinContext = getSkinProfileContextSummary();

    if (this.apiEndpoint) {
      const controller = new AbortController();
      const abortTimer = window.setTimeout(() => controller.abort(), FIRST_TOKEN_DEADLINE_MS);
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
                'How do I test my skin type?',
                'Shaving technique tips',
                'Build my 3-step routine'
              ]
            };
          }
        }
      } catch {
        // Silent instant fallback
      } finally {
        window.clearTimeout(abortTimer);
      }
    }

    return this.generateLocalResponse(cleanQuery, history);
  }

  private resolveProducts(productIds: string[]): Product[] {
    const idSet = new Set(productIds);
    return PRODUCTS.filter((p) => idSet.has(p.id)).slice(0, 3);
  }

  private inferMentionedProductIds(text: string): string[] {
    const upper = text.toUpperCase();
    return PRODUCTS.filter((p) => upper.includes(p.name.toUpperCase())).map((p) => p.id).slice(0, 3);
  }

  private pickVariant<T extends { message: string }>(
    variants: T[],
    query: string,
    history: ChatMessage[]
  ): T {
    const recentAssistantTexts = history
      .filter((m) => m.sender === 'assistant')
      .slice(-2)
      .map((m) => m.text.trim());

    let hash = history.length * 13 + Math.floor(Date.now() / 60000);
    for (let i = 0; i < query.length; i++) {
      hash = (hash + query.charCodeAt(i)) % 997;
    }

    const startIdx = hash % variants.length;
    for (let offset = 0; offset < variants.length; offset++) {
      const candidate = variants[(startIdx + offset) % variants.length];
      if (!recentAssistantTexts.includes(candidate.message.trim())) {
        return candidate;
      }
    }
    return variants[startIdx];
  }

  private generateLocalResponse(query: string, history: ChatMessage[] = []): ChatResponse {
    // 1. Medical & Clinical Boundary Check
    if (
      /\b(cystic|eczema|psoriasis|infection|fungal|ringworm|rosacea|prescription|tretinoin|isotretinoin|accutane|dermatologist|cure|bleed|oozing)\b/.test(
        query
      )
    ) {
      return this.pickVariant(
        [
          {
            message:
              'Topical cosmetic skincare maintains surface hygiene and barrier comfort, but painful nodules, eczema flares, fungal rashes, or prescription actives (like tretinoin) belong with a board-certified dermatologist for clinical evaluation.\n\nWhile waiting for an appointment, keep your routine strictly minimal: lukewarm water, a gentle pH-balanced wash, and zero fragrance or scrubs.',
            recommendedProducts: [],
            suggestedPrompts: ['How do I protect my skin barrier?', 'Is fragrance bad for sensitive skin?', 'Can I still wear sunscreen?']
          },
          {
            message:
              'Medical conditions like cystic acne, dermatitis, or skin infections require in-person diagnosis rather than over-the-counter actives. Avoid picking or layering strong acids over broken skin.\n\nStick to cool/lukewarm water rinsing and a soothing barrier layer until a dermatologist advises a prescription plan.',
            recommendedProducts: [PRODUCTS.find((p) => p.id === 'aegis-repair')!].filter(Boolean),
            suggestedPrompts: ['What irritates a damaged barrier?', 'How should I wash sensitized skin?']
          }
        ],
        query,
        history
      );
    }

    // 2. Greetings & Conversational Opening
    if (
      /^(hi|hello|hey|yo|hii|sup|good morning|good evening|good afternoon|namaste|who are you|what can you do)[\s!?.]*$/.test(
        query
      )
    ) {
      return this.pickVariant(
        [
          {
            message:
              "Hey — ask me anything skin-related, whether it's diagnosing why your nose gets shiny by 2 PM, fixing post-shave neck bumps, checking ingredient order, or deciding how much water temperature matters. What's bothering your skin right now?",
            recommendedProducts: [],
            suggestedPrompts: ['How do I find my skin type?', 'Why is my nose always oily?', 'How to reduce dark circles?']
          },
          {
            message:
              "Good to hear from you. I can walk you through everyday skin physiology, active ingredient layering (Retinol, Vitamin C, BHA), shaving habits, lifestyle triggers like gym sweat, or routine building. Where should we start?",
            recommendedProducts: [],
            suggestedPrompts: ['Do hot showers hurt skin?', 'Sebaceous filaments vs blackheads', 'Build a 90-second routine']
          }
        ],
        query,
        history
      );
    }

    // 3. How to Test / Identify Skin Type (No product pitch)
    if (
      query.includes('skin type') ||
      query.includes('find my type') ||
      query.includes('know my skin') ||
      query.includes('bare face test') ||
      query.includes('combination skin')
    ) {
      return this.pickVariant(
        [
          {
            message:
              "The simplest way to identify your true skin type without guessing is the **60-Minute Bare-Face Test**:\n\n1. Wash your face with a gentle cleanser and lukewarm water, pat dry, and apply **nothing** afterward.\n2. Check your face under bright light 60 minutes later:\n• **Oily**: Forehead, nose, and cheeks all show visible shine.\n• **Combination**: Only the T-zone (forehead/nose) is shiny while cheeks feel normal or slightly tight.\n• **Dry**: Skin feels tight when smiling or shows subtle flaking.\n• **Balanced**: Comfortable, neither tight nor glossy.\n\nDid your cheeks feel tight or shiny after waiting?",
            recommendedProducts: [],
            suggestedPrompts: ['Open Skin Analysis', 'How to handle combination skin?', 'Can dehydrated skin still look oily?']
          },
          {
            message:
              "Don't judge your skin type right after a hot shower—steam temporarily dries everything out. Wait 1 hour after washing on a bare face:\n\n• Shine across the nose + forehead with comfortable cheeks = **Combination** (most common in men).\n• Shine everywhere = **Oily**.\n• Tightness across jaw & cheekbones = **Dry / Lipid-depleted**.\n\nAlso remember: **dehydrated skin can still produce excess oil** to compensate for lost water.",
            recommendedProducts: [],
            suggestedPrompts: ['How do I fix dehydrated oily skin?', 'Open Skin Analysis', 'Build my routine']
          }
        ],
        query,
        history
      );
    }

    // 4. Dark Circles / Puffy Morning Eyes / Under-Eye Fatigue
    if (
      query.includes('dark circle') ||
      query.includes('puffy') ||
      query.includes('eye bag') ||
      query.includes('under eye') ||
      query.includes('under-eye') ||
      query.includes('tired eyes')
    ) {
      return this.pickVariant(
        [
          {
            message:
              "Under-eye issues usually fall into three buckets—and creams alone won't fix the wrong cause:\n\n• **Morning Puffiness**: Pooled lymphatic fluid from high evening sodium, sleeping flat, or late screen time. Fix: sleep slightly elevated, apply a cool compress for 60 seconds, and limit salty late dinners.\n• **Blue/Purple Shadows**: Thin under-eye skin showing blood vessels (worsened by rubbing eyes or poor sleep).\n• **Brown Pigmentation**: UV exposure triggering melanin—always sweep sunscreen gently up to the orbital bone.",
            recommendedProducts: [PRODUCTS.find((p) => p.id === 'aegis-eye')!].filter(Boolean),
            suggestedPrompts: ['Does caffeine help dark circles?', 'Should sunscreen go under eyes?', 'Tips for morning puffiness']
          },
          {
            message:
              "First check the color under your eyes by gently pressing the skin:\n\n• If the shadow **fades slightly when pressed**, it's vascular congestion (lack of sleep, allergies, dehydration, eye rubbing).\n• If it **stays brownish**, it's sun/friction pigmentation.\n\nStart with 7+ hours of sleep, zero eye rubbing, cold water splashes in the morning, and gentle sun protection around the orbital area. Topical caffeine helps temporarily constrict sluggish morning puffiness.",
            recommendedProducts: [],
            suggestedPrompts: ['Tell me about AEGIS EYE', 'How to reduce morning puffiness fast?']
          }
        ],
        query,
        history
      );
    }

    // 5. Tanning / Dark Spots / Hyperpigmentation / Acne Marks
    if (
      query.includes('tan') ||
      query.includes('dark spot') ||
      query.includes('mark') ||
      query.includes('pigment') ||
      query.includes('uneven tone') ||
      query.includes('hyperpigment') ||
      query.includes('pih') ||
      query.includes('dull')
    ) {
      return this.pickVariant(
        [
          {
            message:
              "Post-acne dark marks (PIH) and sun tan linger for one main reason: **daily UV rays keep reactivating pigment cells**, even indoors near bright windows or during a 15-minute commute.\n\nThree habits fade marks faster than scrubbing:\n1. **Never scrub or pick spots** — physical friction deepens dark marks.\n2. **Consistent Broad-Spectrum SPF 50 daily** — without sun defense, fading serums lose progress every morning.\n3. **Targeted calmers** like Azelaic acid derivatives + Niacinamide gradually slow excess melanin transfer over 4–8 weeks.",
            recommendedProducts: [
              PRODUCTS.find((p) => p.id === 'aegis-even')!,
              PRODUCTS.find((p) => p.id === 'aegis-shield-matte')!
            ].filter(Boolean),
            suggestedPrompts: ['How long do acne marks take to fade?', 'Does sunscreen go over Azelaic serum?', 'Why is my forehead darker than my cheeks?']
          },
          {
            message:
              "To clear uneven tone or stubborn tan, focus on **stopping new pigment + accelerating gentle turnover**:\n\n• Avoid lemon juice, baking soda, or walnut scrubs (micro-inflammation makes Indian skin tones darken further).\n• Pair daily sun protection (two finger-lengths across face and neck) with Niacinamide or Azelaic-based toning in the evening.\n• Expect noticeable brightening around week 4–6 rather than overnight.",
            recommendedProducts: [PRODUCTS.find((p) => p.id === 'aegis-even')!].filter(Boolean),
            suggestedPrompts: ['Can I use Vitamin C with Niacinamide?', 'Does window glass cause tanning?']
          }
        ],
        query,
        history
      );
    }

    // 6. Sebaceous Filaments vs Blackheads
    if (
      query.includes('sebaceous') ||
      query.includes('nose dot') ||
      query.includes('tiny dot') ||
      query.includes('grey dot') ||
      query.includes('pore strip') ||
      query.includes('squeez')
    ) {
      return this.pickVariant(
        [
          {
            message:
              "Those uniform, tiny greyish-tan dots across your nose are almost always **sebaceous filaments**, not true blackheads.\n\n• **Why they return**: They are normal oil-channel linings—even if you squeeze them or yank a pore strip, they refill within 24–48 hours, and squeezing stretches pore walls and breaks capillaries.\n• **What actually keeps them minimal**: Massage cleanser over the nose for a full 30 seconds at night, and use a lipid-soluble BHA (Salicylic Acid) 3–4 nights a week to keep sebum fluid instead of oxidized.",
            recommendedProducts: [],
            suggestedPrompts: ['What dissolves oil inside pores?', 'Should I use pore strips?', 'How to shrink look of nose pores?']
          },
          {
            message:
              "Skip pore strips and nose squeezing—both irritate follicles and cause oil glands to pump faster.\n\nInstead, try gentle chemical dissolution: wash with lukewarm water for 30–40 seconds focusing around the nose creases, and keep oil soft with occasional Salicylic Acid (BHA) plus light Niacinamide to slow sebum output.",
            recommendedProducts: [PRODUCTS.find((p) => p.id === 'aegis-clear')!].filter(Boolean),
            suggestedPrompts: ['How often should I use BHA?', 'What causes enlarged pores?']
          }
        ],
        query,
        history
      );
    }

    // 7. Diet, Water, Sleep, Pillowcases, Shower Temp, Gym Sweat (Lifestyle & Hygiene)
    if (
      query.includes('diet') ||
      query.includes('food') ||
      query.includes('sugar') ||
      query.includes('milk') ||
      query.includes('dairy') ||
      query.includes('whey') ||
      query.includes('sleep') ||
      query.includes('stress') ||
      query.includes('pillow') ||
      query.includes('hot water') ||
      query.includes('shower') ||
      query.includes('lukewarm') ||
      query.includes('gym') ||
      query.includes('sweat') ||
      query.includes('helmet') ||
      query.includes('drink water')
    ) {
      return this.pickVariant(
        [
          {
            message:
              "Daily habits often account for half of stubborn breakouts and oil swings:\n\n• **Shower Temperature**: Hot water melts away protective barrier lipids; rinse your face at the sink with **lukewarm water** instead.\n• **Post-Gym & Helmets**: Sweat salt and friction trap bacteria under hairline/helmet straps—rinse or cleanse within 15 minutes of finishing your set, and wipe helmet pads weekly.\n• **Sleep & Fabric**: Change pillowcases every 3–4 days (especially if you use hair styling wax).\n• **Diet Clues**: High-glycemic sweets and whey protein/skim milk can spike IGF-1 sebum signaling in acne-prone skin.",
            recommendedProducts: [],
            suggestedPrompts: ['Does whey protein cause acne?', 'Should I wash face before or after gym?', 'How much water should I drink for skin?']
          },
          {
            message:
              "Here is what actually moves the needle biologically on lifestyle:\n\n1. **Sleep (<6 hrs)** raises cortisol, directly stimulating oil glands and slowing overnight barrier repair.\n2. **Drinking water** prevents dehydration fatigue, though surface moisture still requires a light humectant/moisturizer to prevent evaporation.\n3. **Touch & Friction**: Phone screens, dirty gym towels, and resting your chin on your hand transfer bacteria and cause localized jawline bumps.",
            recommendedProducts: [],
            suggestedPrompts: ['Best post-workout wash timing?', 'Why do I break out along my jawline?', 'Do I need moisturizer if I drink 3L water?']
          }
        ],
        query,
        history
      );
    }

    // 8. Beardruff / Beard Skin / Facial Hair Care
    if (
      query.includes('beardruff') ||
      query.includes('itchy beard') ||
      query.includes('flaky beard') ||
      query.includes('under beard') ||
      query.includes('under my beard') ||
      query.includes('beard skin')
    ) {
      return this.pickVariant(
        [
          {
            message:
              "Flakes and itch under a beard ('beardruff') usually come from two things: shampoo/body-soap residue trapped on skin, or coarse hair wicking moisture out of the epidermis.\n\n• Wash **down to the skin** beneath the beard 1x daily with a mild pH 5.5 facial cleanser (never harsh bar soap), then rinse thoroughly.\n• Work a few drops of lightweight, non-greasy hydration into the skin under the hair while still slightly damp—skip heavy comedogenic oils if you break out along the jawline.",
            recommendedProducts: [],
            suggestedPrompts: ['Can sunscreen go over a beard?', 'How to prevent ingrown beard hairs?']
          },
          {
            message:
              "Dry, itchy skin beneath stubble clears up fast when you stop using body wash or 2-in-1 shampoo on your face. Cleanse gently at night with lukewarm water, dry thoroughly (trapped dampness feeds yeast irritation), and press a light barrier serum onto the skin underneath.",
            recommendedProducts: [PRODUCTS.find((p) => p.id === 'aegis-wash')!].filter(Boolean),
            suggestedPrompts: ['Why does my chin peel under stubble?', 'Best shaving prep for sensitive neck?']
          }
        ],
        query,
        history
      );
    }

    // 9. Third-Party Actives & Layering Rules (Retinol, Vitamin C, AHA, Benzoyl Peroxide)
    if (
      query.includes('retinol') ||
      query.includes('vitamin c') ||
      query.includes('glycolic') ||
      query.includes('aha') ||
      query.includes('benzoyl') ||
      query.includes('mix') ||
      query.includes('together') ||
      query.includes('conflict')
    ) {
      return this.pickVariant(
        [
          {
            message:
              "Smart active pairing prevents chemical burns while getting better results:\n\n• **Morning (AM)**: Antioxidants (Vitamin C) + Niacinamide + Broad-Spectrum SPF.\n• **Evening (PM)**: Exfoliating acids (Salicylic BHA / Glycolic AHA) **OR** Retinol—avoid using both in the exact same night; alternate nights instead.\n• **Niacinamide**: Plays well with almost everything (Vitamin C, BHA, Retinol, Azelaic) and helps calm irritation.\n\nRemember: you can also test exact product combinations in our **At-Home Ingredient Checker** under Skin Analysis.",
            recommendedProducts: [],
            suggestedPrompts: ['Open Skin Analysis', 'Can I pair Salicylic Acid with Niacinamide?', 'When should I apply serums?']
          },
          {
            message:
              "Rule of thumb for strong actives: **Don't stack multiple exfoliants or Retinol + Benzoyl Peroxide in one pass.**\n\n• **Retinol + BHA**: Use on alternate evenings.\n• **Vitamin C + Strong Acids**: Keep Vitamin C in the morning before sunscreen, and save exfoliating acids for nighttime.\n• Always layer liquids/serums thinnest-to-thickest on clean skin.",
            recommendedProducts: [],
            suggestedPrompts: ['Explain exact AM/PM layering order', 'Can I use BHA after shaving?']
          }
        ],
        query,
        history
      );
    }

    // 9B. Purging vs Irritation / New Breakout Reactions
    if (
      query.includes('purg') ||
      query.includes('breaking out after') ||
      query.includes('worse after') ||
      query.includes('irritation') ||
      query.includes('burn') && query.includes('serum')
    ) {
      return this.pickVariant(
        [
          {
            message:
              "Knowing **purging vs. irritation** saves your skin barrier:\n\n• **Purging** happens ONLY with cell-turnover actives (Salicylic Acid BHA, Retinol, AHA/Azelaic). Tiny whiteheads surface faster in areas where you **already** clog, clearing within 3–4 weeks.\n• **Irritation / Breakout**: New red rashy bumps in unusual spots, itching, tightness, or peeling after starting a moisturizer, fragrance, or sunscreen. Stop the suspect product immediately and switch back to plain cleanser + ceramide recovery for 5 days.",
            recommendedProducts: [],
            suggestedPrompts: ['How often should I exfoliate?', 'What calms a damaged barrier?', 'Open Ingredient Checker']
          },
          {
            message:
              "If a gentle moisturizer or sunscreen makes you break out within 48 hours, that is **clogging or sensitivity—never purging**. Only exfoliating acids and retinoids accelerate micro-comedones to the surface.\n\nTo test safely: introduce one new active at a time, 2–3 nights a week, and keep the rest of your routine unchanged for 14 days.",
            recommendedProducts: [PRODUCTS.find((p) => p.id === 'aegis-repair')!].filter(Boolean),
            suggestedPrompts: ['How to spot-test a new serum?', 'How long does purging last?']
          }
        ],
        query,
        history
      );
    }

    // 9C. Exfoliation Frequency & Over-Exfoliation
    if (
      query.includes('exfoliat') ||
      query.includes('how often') ||
      query.includes('scrub') ||
      query.includes('dead skin')
    ) {
      return this.pickVariant(
        [
          {
            message:
              "More exfoliation does NOT equal clearer skin—overdoing acids strips surface lipids, causing shiny tightness and rebound breakouts.\n\n• **Oily / Blackhead-prone**: Leave-on BHA 3–5 nights/week (or daily once tolerated).\n• **Dry / Sensitive / Daily Shavers**: Stick to 1–2 non-shave evenings/week, since razor blades already exfoliate physically.\n• **Skip walnut/apricot scrubs**: They create jagged micro-tears.",
            recommendedProducts: [],
            suggestedPrompts: ['Can I exfoliate the day I shave?', 'Signs of over-exfoliation?']
          },
          {
            message:
              "If your skin looks unusually glossy yet feels tight or stings when applying water/moisturizer, you are **over-exfoliated**. Pause all BHA/AHA/Retinol for 7 days, wash with lukewarm water, and seal damp skin with ceramides until comfort returns.",
            recommendedProducts: [PRODUCTS.find((p) => p.id === 'aegis-repair')!].filter(Boolean),
            suggestedPrompts: ['How to rebuild a stripped barrier?', 'Best BHA frequency for humid weather?']
          }
        ],
        query,
        history
      );
    }

    // 10. Build Routine / AM-PM Layering / Climate Humidity
    if (
      query.includes('routine') ||
      query.includes('build my') ||
      query.includes('first') ||
      query.includes('start') ||
      query.includes('beginner') ||
      query.includes('how to use') ||
      query.includes('layer') ||
      query.includes('steps') ||
      query.includes('humid') ||
      query.includes('monsoon') ||
      query.includes('winter') ||
      query.includes('am') ||
      query.includes('pm')
    ) {
      return this.pickVariant(
        [
          {
            message:
              "Consistency beats 10-step complexity. Follow thinnest-to-thickest in under 3 minutes:\n\n• **Morning (~90s)**:\n  1. **Cleanse** with lukewarm water (or a mild pH 5.5 wash if oily).\n  2. **Hydrate** on slightly damp skin so humectants pull in moisture.\n  3. **Protect** with two finger-lengths of broad-spectrum SPF 50.\n• **Evening (~60s)**:\n  1. **Wash** thoroughly for 30 seconds to remove sunscreen, sweat, and urban dust.\n  2. **Treat or Repair** with a targeted serum or barrier moisturizer before sleep.",
            recommendedProducts: [
              PRODUCTS.find((p) => p.id === 'aegis-clear-routine') || PRODUCTS[0],
              PRODUCTS.find((p) => p.id === 'aegis-shield-matte')!
            ].filter(Boolean),
            suggestedPrompts: ['Open Skin Analysis', 'Shaving technique tips', 'Do I need moisturizer in humid weather?']
          },
          {
            message:
              "Calibrate texture to your climate rather than buying 7 bottles:\n\n• **Humid / Monsoon Heat**: Use a pH 5.5 cleanser, skip thick creams in the morning, and let a light water gel or hydrating matte SPF act as your daytime moisturizer.\n• **Dry Air / Heavy AC / Winter**: Press a ceramide barrier serum or richer balm onto slightly damp skin at night so indoor AC doesn't pull water out overnight.",
            recommendedProducts: [PRODUCTS.find((p) => p.id === 'aegis-starter-bundle')!].filter(Boolean),
            suggestedPrompts: ['Oily vs dry routine differences', 'How to wash off sunscreen at night?']
          },
          {
            message:
              "If you're starting from scratch, master three effortless habits for 30 days:\n\n1. **Nightly pH-balanced cleanse** (don't sleep with daytime sweat, pollution, or SPF on pores).\n2. **Lightweight daily hydration** so your skin doesn't rebound with excess oil.\n3. **Every-morning matte SPF 50** to block tanning and premature roughness.\n\nOnce those feel automatic, add a single targeted serum based on your main goal.",
            recommendedProducts: [],
            suggestedPrompts: ['How do I find my skin type?', 'How long until skin results show?']
          }
        ],
        query,
        history
      );
    }

    // 11. Acne / Breakouts / Blackheads
    if (
      query.includes('acne') ||
      query.includes('breakout') ||
      query.includes('pimple') ||
      query.includes('blackhead') ||
      query.includes('clogged') ||
      query.includes('pore') ||
      query.includes('blemish')
    ) {
      return this.pickVariant(
        [
          {
            message:
              "Acne and clogged pores start when sticky dead skin cells mix with excess sebum inside the follicle.\n\n• **Habit fixes first**: Don't pop whiteheads (pushes bacteria deeper and leaves dark scars), ditch walnut/apricot scrubs, rinse sweat within 15 minutes after training, and wipe your phone screen.\n• **Targeted clearance**: An oil-soluble **2% Salicylic Acid (BHA)** cuts through trapped oil inside pores, while **Niacinamide** calms redness and moderates oil output—always paired with light hydration so skin doesn't peel.",
            recommendedProducts: [
              PRODUCTS.find((p) => p.id === 'aegis-clear')!,
              PRODUCTS.find((p) => p.id === 'aegis-purify')!
            ].filter(Boolean),
            suggestedPrompts: ['Will Salicylic Acid dry my skin?', 'How to fade post-acne dark marks?', 'Why do gym workouts trigger acne?']
          },
          {
            message:
              "Trying to dry out pimples with toothpaste, alcohol, or aggressive 3x/day scrubbing backfires—it damages your moisture barrier and triggers **more** inflammation.\n\nWash gently 2x daily (max) for 30–40 seconds, apply a leave-on 2% BHA + Niacinamide serum onto dry skin 3–7 nights a week, and keep your pillowcase clean. Notice fewer new blackheads within 2–4 weeks.",
            recommendedProducts: [PRODUCTS.find((p) => p.id === 'aegis-clear')!].filter(Boolean),
            suggestedPrompts: ['Can I pair BHA with moisturizer?', 'Blackheads vs sebaceous filaments']
          }
        ],
        query,
        history
      );
    }

    // 12. Oily Skin / Shine / Greasiness
    if (
      query.includes('oily') ||
      query.includes('oil') ||
      query.includes('shine') ||
      query.includes('greasy') ||
      query.includes('sebum') ||
      query.includes('t-zone')
    ) {
      return this.pickVariant(
        [
          {
            message:
              "Men's oil glands are hormonally more active, and stripping your face with bar soap or washing 4 times a day makes it worse—your skin compensates with **rebound sebum** within two hours.\n\n• Wash morning and night only (use blotting tissue or cool water splash midday).\n• Don't skip oil-free hydration; balanced water levels signal oil glands to calm down.\n• Niacinamide (5–10%) + Zinc PCA gradually regulate surface shine without clogging pores.",
            recommendedProducts: [
              PRODUCTS.find((p) => p.id === 'aegis-clear')!,
              PRODUCTS.find((p) => p.id === 'aegis-shield-matte')!
            ].filter(Boolean),
            suggestedPrompts: ['Can I skip moisturizer if my skin is oily?', 'How to stop midday forehead glare?', 'Best sunscreen for oily skin']
          },
          {
            message:
              "Midday grease usually peaks because heavy creams sit on top of skin OR harsh cleansers strip away natural moisture.\n\nSwitch to lukewarm water, a pH 5.0–5.5 cleanser, a water-light serum/gel on damp skin, and an invisible oil-control matte SPF 50. What climate do you live in—humid coastal or dry heat?",
            recommendedProducts: [PRODUCTS.find((p) => p.id === 'aegis-hydra')!].filter(Boolean),
            suggestedPrompts: ['How to know if my skin is dehydrated or oily?', 'How often should I wash my face?']
          }
        ],
        query,
        history
      );
    }

    // 13. Dry Skin / Tightness / Barrier Damage
    if (
      query.includes('dry') ||
      query.includes('flak') ||
      query.includes('tight') ||
      query.includes('dehydrat') ||
      query.includes('barrier') ||
      query.includes('peel') ||
      query.includes('sting')
    ) {
      return this.pickVariant(
        [
          {
            message:
              "If your face feels tight, papery, or stings after washing, your outer **stratum corneum lipid barrier** is temporarily depleted.\n\n• **Morning tweak**: Try splashing with cool/lukewarm water only in the morning, saving cleanser for nighttime.\n• **60-Second Damp Lock**: Press moisturizer or a 3:1:1 Ceramide serum onto slightly damp skin within 60 seconds of patting dry to trap surface water.\n• Pause strong exfoliating acids until comfort returns (usually 5–7 days).",
            recommendedProducts: [
              PRODUCTS.find((p) => p.id === 'aegis-repair') || PRODUCTS.find((p) => p.id === 'aegis-hydra')!
            ].filter(Boolean),
            suggestedPrompts: ['Explain 3:1:1 Ceramides', 'Why does hot shower water cause dryness?', 'Best post-shave care for dry skin']
          },
          {
            message:
              "Dry, flaky skin often comes from alkaline soaps (pH 9+) or steaming-hot showers swelling surface skin proteins and washing away natural lipids.\n\nUse lukewarm water, zero alcohol splashes, and seal moisture with ceramides, panthenol, or squalane right after washing.",
            recommendedProducts: [
              PRODUCTS.find((p) => p.id === 'aegis-wash')!,
              PRODUCTS.find((p) => p.id === 'aegis-recover')!
            ].filter(Boolean),
            suggestedPrompts: ['Should I wash my face twice a day if dry?', 'Can I still exfoliate dry skin?']
          }
        ],
        query,
        history
      );
    }

    // 14. Shaving / Razor Burn / Neck Bumps / Ingrown Hairs
    if (
      query.includes('shav') ||
      query.includes('razor') ||
      query.includes('burn') ||
      query.includes('bump') ||
      query.includes('ingrown') ||
      query.includes('stubble')
    ) {
      return this.pickVariant(
        [
          {
            message:
              "Every blade pass scrapes 1–2 micro-layers off your skin barrier. Fixing **technique** eliminates 80% of razor bumps:\n\n1. Shave **right after** a warm shower so facial hair absorbs water and softens.\n2. Shave strictly **WITH the grain** on the neck (never against the grain if you get ingrowns) using light pressure.\n3. Rinse the blade under warm water after every stroke and swap dull blades after 5–7 shaves.\n4. Skip alcohol aftershaves; calm skin with Panthenol/Bisabolol instead.",
            recommendedProducts: [PRODUCTS.find((p) => p.id === 'aegis-after')!].filter(Boolean),
            suggestedPrompts: ['Can I use Salicylic Acid after shaving?', 'How do I treat ingrown neck hairs?', 'Do I apply moisturizer or aftershave first?']
          },
          {
            message:
              "Neck bumps and razor burn happen when multi-blade cartridges pull hair slightly below the follicle opening before slicing, letting curled tips trap underneath.\n\nSwitch to single-direction passes with a sharp blade, avoid stretching the neck skin tight while shaving, splash with cool water afterward, and apply a calming, fragrance-free emulsion. Save exfoliating acids for non-shave hours.",
            recommendedProducts: [
              PRODUCTS.find((p) => p.id === 'aegis-after')!,
              PRODUCTS.find((p) => p.id === 'aegis-shield-matte')!
            ].filter(Boolean),
            suggestedPrompts: ['Wait time between shaving and BHA serum?', 'Should I trim or wet shave with acne?']
          }
        ],
        query,
        history
      );
    }

    // 15. Sunscreen / SPF / Double Cleansing / White Cast / Indoor UV
    if (
      query.includes('sunscreen') ||
      query.includes('spf') ||
      query.includes('shield') ||
      query.includes('white cast') ||
      query.includes('sun') ||
      query.includes('uv') ||
      query.includes('double cleans') ||
      query.includes('wash off')
    ) {
      return this.pickVariant(
        [
          {
            message:
              "Even indoors near windows or on cloudy commutes, **UVA rays penetrate glass year-round**—accelerating dark marks, oil oxidation, and uneven texture.\n\n• **Amount matters**: Use two full finger-lengths across face, ears, and front of neck so you actually get labeled SPF 50.\n• **Beard/stubble rule**: Stubble only offers ~UPF 2 protection; tap a transparent fluid/matte polymer SPF gently into facial hair so zero white streaks settle.",
            recommendedProducts: [PRODUCTS.find((p) => p.id === 'aegis-shield-matte')!].filter(Boolean),
            suggestedPrompts: ['How do I wash off sunscreen at night?', 'How often should I reapply SPF?', 'Do I wear moisturizer under SPF?']
          },
          {
            message:
              "To **remove water-resistant sunscreen cleanly without clogging pores**, massage a pH 5.5 amino-acid gel cleanser onto damp skin for a full 40–60 seconds at night (focusing around nose creases and hairline) before rinsing with lukewarm water.\n\nIf you wore waterproof beach/sport sunscreen, emulsify with micellar water or a gentle cleansing balm first, then rinse with your regular cleanser.",
            recommendedProducts: [PRODUCTS.find((p) => p.id === 'aegis-wash')!].filter(Boolean),
            suggestedPrompts: ['Do I need a cleansing oil for SPF?', 'Indoor SPF rules?']
          },
          {
            message:
              "If sunscreens make you look chalky or greasy by afternoon, look for modern organic UV filters paired with sebum-absorbing polymers rather than heavy zinc pastes.\n\nApply SPF as your **final** morning skincare step, wait 60 seconds for it to set, and reapply if you spend >2 hours in direct midday sun.",
            recommendedProducts: [PRODUCTS.find((p) => p.id === 'aegis-shield-matte')!].filter(Boolean),
            suggestedPrompts: ['Can sunscreen clog pores?', 'Should SPF go over moisturizer?']
          }
        ],
        query,
        history
      );
    }

    // 16. Specific Ingredients Lookup
    const matchedIngredient = INGREDIENTS_DATA.find(
      (ing) =>
        query.includes(ing.id) ||
        query.includes(ing.name.toLowerCase()) ||
        (ing.id === 'niacinamide' && query.includes('vitamin b3')) ||
        (ing.id === 'salicylic-acid' && (query.includes('bha') || query.includes('salicylic'))) ||
        (ing.id === 'ceramides' && query.includes('ceramide'))
    );

    if (matchedIngredient || query.includes('ingredient') || query.includes('actives')) {
      if (matchedIngredient) {
        const related = PRODUCTS.filter((p) => matchedIngredient.matchedProducts.includes(p.id)).slice(0, 2);
        return {
          message:
            `**${matchedIngredient.name}** (${matchedIngredient.category})\n` +
            `• **What it does**: ${matchedIngredient.whatItDoes}\n` +
            `• **Who benefits most**: ${matchedIngredient.bestFor}\n` +
            `• **Formulation insight**: ${matchedIngredient.scientificInsight}`,
          recommendedProducts: related,
          suggestedPrompts: ['Can I layer this with other actives?', 'Explain 3:1:1 Ceramides', 'Open Ingredient Checker']
        };
      }
      return {
        message:
          'Active ingredients work best when matched to one clear job rather than stacked randomly:\n\n' +
          '• **Salicylic Acid (BHA)**: Oil-soluble; unclogs pores and blackheads.\n' +
          '• **Niacinamide (Vitamin B3)**: Moderates excess sebum and strengthens barrier lipids.\n' +
          '• **3:1:1 Ceramides**: Mimic natural mortar between skin cells to stop tightness.\n' +
          '• **Azelaic Derivative + Panthenol**: Calm redness and fade lingering dark marks.\n\nWhich ingredient or product label are you trying to decode?',
        recommendedProducts: [],
        suggestedPrompts: ['Tell me about Salicylic Acid', 'Tell me about Niacinamide', 'Tell me about Ceramides']
      };
    }

    // 17. About Sagar / Brand
    if (query.includes('sagar') || query.includes('founder') || query.includes('who made') || query.includes('team')) {
      return {
        message:
          'AEGIS MEN was founded by Sagar, Chief Formulation Scientist based in Delhi, India. Every batch follows three strict lab standards: 100% disclosed active percentages, physiological pH 5.0–5.5 buffering, and 0% synthetic perfume so shave-sensitive skin stays calm.',
        recommendedProducts: [],
        suggestedPrompts: ['Why does cleanser pH matter?', 'Build my 3-minute routine']
      };
    }

    // 18. Varied Intelligent General Fallback (never repeats identical canned text)
    return this.pickVariant(
      [
        {
          message:
            "Tell me a bit more about what you're noticing on your skin—is it midday shine, clogged nose pores, dryness/tightness after showering, post-shave neck irritation, dark marks, or figuring out how to layer products you already own?\n\nShare your skin concern (or even a lifestyle question like shower water or gym sweat) and I'll give you a direct answer.",
          recommendedProducts: [],
          suggestedPrompts: ['How do I find my skin type?', 'Sebaceous filaments vs blackheads', 'Dark circles & puffy eyes tips']
        },
        {
          message:
            "Good skincare comes down to matching the right daily habit to what your skin is actually doing. I can help with:\n\n• **Diagnostics**: Identifying oily vs. dehydrated skin or razor irritation\n• **Everyday habits**: Water temp, pillowcase hygiene, gym sweat, shaving angles\n• **Formulation & Layering**: Pairing BHA, Niacinamide, Vitamin C, Retinol, or SPF 50\n\nWhat would you like to troubleshoot?",
          recommendedProducts: [],
          suggestedPrompts: ['Order of Retinol, Vitamin C & BHA', 'Why do I get post-gym breakouts?', 'Build my routine']
        }
      ],
      query,
      history
    );
  }
}

export const chatService = new ChatService();
