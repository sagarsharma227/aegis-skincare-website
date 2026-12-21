import { PRODUCTS } from '../../src/data/products';
import type {
  RoutineStepPrescription,
  SkinAnalystInput,
  SkinAnalystReport,
  SkinDimensionScores
} from '../../src/types';
import { JOURNAL_INDEX, SITE_CONTACT } from './siteManifest';

export interface HistoryItem {
  sender: 'user' | 'assistant';
  text: string;
}

export type LanguageMode = 'hindi-devanagari' | 'hinglish' | 'english';

export interface LocalChatResult {
  message: string;
  recommendedProductIds: string[];
  suggestedPrompts: string[];
  language: LanguageMode;
}

const VALID_PRODUCT_IDS = new Set(PRODUCTS.map((p) => p.id));
const VALID_JOURNAL_IDS = new Set<string>(JOURNAL_INDEX.map((j) => j.id));

const HINGLISH_TOKENS = [
  'mera',
  'meri',
  'mere',
  'mujhe',
  'mujhko',
  'hai',
  'hain',
  'hoon',
  'hun',
  'ka',
  'ki',
  'ke',
  'ko',
  'kya',
  'kyu',
  'kyun',
  'kaise',
  'kaun',
  'kaunsa',
  'kaunsi',
  'kisne',
  'kiska',
  'kiski',
  'kitna',
  'kitne',
  'kitni',
  'bahut',
  'bohot',
  'zyada',
  'jyada',
  'kam',
  'nahi',
  'nahin',
  'aur',
  'bhi',
  'karu',
  'karun',
  'karna',
  'lagana',
  'lagau',
  'chahiye',
  'rahega',
  'hoga',
  'hota',
  'hoti',
  'yeh',
  'ye',
  'woh',
  'wo',
  'iska',
  'iski',
  'iske',
  'uska',
  'bana',
  'banayi',
  'banaya',
  'wala',
  'wali',
  'chehre',
  'chehra',
  'twacha',
  'daane',
  'muhase',
  'dhup',
  'subah',
  'raat',
  'din',
  'saaf',
  'paani',
  'tel',
  'khushk',
  'jaldi',
  'theek',
  'accha',
  'acha',
  'best rahega',
  'use karu',
  'batao',
  'bata',
  'samajh',
  'shukriya',
  'dhanyawad',
  'namaste'
];

export function detectLanguageMode(text: string): LanguageMode {
  if (/[\u0900-\u097F]/.test(text)) {
    return 'hindi-devanagari';
  }
  const lower = ` ${text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ')} `;
  let hits = 0;
  for (const token of HINGLISH_TOKENS) {
    if (token.includes(' ')) {
      if (lower.includes(` ${token} `)) hits += 2;
    } else if (lower.includes(` ${token} `)) {
      hits += 1;
    }
    if (hits >= 2) return 'hinglish';
  }
  if (
    /\b(karu|kaunsa|kaunsi|kisne|banayi|mera|mujhe|rahega|lagau|iska|chehre|muhase|twacha|bal|dhoop|paani|garmi|sardi|kya kare|kya lagau)\b/i.test(
      text
    )
  ) {
    return 'hinglish';
  }
  return 'english';
}

export function detectHinglish(text: string): boolean {
  return detectLanguageMode(text) === 'hinglish';
}

function isGibberishOrEmpty(query: string): boolean {
  const trimmed = query.trim();
  if (!trimmed) return true;
  if (/[\u0900-\u097F]/.test(trimmed)) return false;

  const lettersOnly = trimmed.toLowerCase().replace(/[^a-z]/g, '');
  if (lettersOnly.length >= 5) {
    const vowelCount = (lettersOnly.match(/[aeiou]/g) || []).length;
    const isKeyboardMash =
      /(asdf|qwer|zxcv|hjkl|yuio|lkjh|mnbv|fghj)/i.test(lettersOnly) ||
      /(.)\1{3,}/.test(lettersOnly);
    if (isKeyboardMash) return true;
    if (trimmed.split(/\s+/).length === 1 && vowelCount === 0) return true;
  }
  return false;
}

function normalizeQuery(q: string): string {
  return q
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function buildTrigrams(text: string): Set<string> {
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\u0900-\u097f\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .filter((w) => w.length > 1);
  const grams = new Set<string>();
  for (let i = 0; i <= words.length - 3; i++) {
    grams.add(`${words[i]} ${words[i + 1]} ${words[i + 2]}`);
  }
  return grams;
}

function pickNonRepeatingVariant<T extends { message: string }>(
  variants: T[],
  query: string,
  history: HistoryItem[]
): T {
  const normalizedCurrent = normalizeQuery(query);
  const priorAssistant = history.filter((h) => h.sender === 'assistant').slice(-8);

  if (priorAssistant.length === 0) {
    let hash = 0;
    for (let i = 0; i < normalizedCurrent.length; i++) {
      hash = (hash + normalizedCurrent.charCodeAt(i) * (i + 1)) % 997;
    }
    return variants[hash % variants.length];
  }

  const priorOpenings = priorAssistant.map((h) =>
    h.text.trim().slice(0, 36).toLowerCase()
  );
  const priorFullLower = priorAssistant.map((h) => h.text.trim().toLowerCase());
  const priorGrams = priorAssistant.map((h) => buildTrigrams(h.text));

  let bestCandidate = variants[0];
  let bestPenalty = Number.POSITIVE_INFINITY;

  const startIdx = priorAssistant.length % variants.length;
  for (let offset = 0; offset < variants.length; offset++) {
    const candidate = variants[(startIdx + offset) % variants.length];
    const candLower = candidate.message.trim().toLowerCase();
    const candOpening = candLower.slice(0, 36);
    const candGrams = buildTrigrams(candidate.message);

    let penalty = 0;
    if (priorFullLower.includes(candLower)) penalty += 5000;
    if (priorOpenings.includes(candOpening)) penalty += 1500;

    for (const prevGramSet of priorGrams) {
      let shared = 0;
      for (const g of candGrams) {
        if (prevGramSet.has(g)) shared++;
      }
      penalty += shared * 35;
    }

    if (penalty < bestPenalty) {
      bestPenalty = penalty;
      bestCandidate = candidate;
    }
  }

  return bestCandidate;
}

function findMentionedProduct(lower: string) {
  // Prioritize longest exact matches first
  const sorted = [...PRODUCTS].sort((a, b) => b.name.length - a.name.length);
  for (const p of sorted) {
    const nameLower = p.name.toLowerCase();
    const idTokens = p.id.replace(/^aegis-/, '').replace(/-/g, ' ');
    if (lower.includes(nameLower)) return p;
    if (idTokens.length >= 4 && lower.includes(idTokens)) return p;
  }
  if (lower.includes('shield') && lower.includes('hydrat')) {
    return PRODUCTS.find((p) => p.id === 'aegis-shield-hydrate');
  }
  if (lower.includes('shield')) {
    return PRODUCTS.find((p) => p.id === 'aegis-shield-matte');
  }
  return undefined;
}

function inferPriorContext(history: HistoryItem[]): {
  lastProduct: (typeof PRODUCTS)[number] | undefined;
  lastTopic: 'oily' | 'dry' | 'combo' | undefined;
} {
  let lastProduct: (typeof PRODUCTS)[number] | undefined;
  let lastTopic: 'oily' | 'dry' | 'combo' | undefined;

  for (const item of history) {
    const text = (item?.text || '').toLowerCase();
    const matched = findMentionedProduct(text);
    if (matched) lastProduct = matched;

    if (/\b(combo|combination|t-zone|tzone)\b|कॉम्बिनेशन/i.test(text)) {
      lastTopic = 'combo';
    } else if (/\b(dry|flak|tight|dehydrat|khushk|rukha)\b|रूख|ड्राई/i.test(text)) {
      lastTopic = 'dry';
    } else if (/\b(oily|acne|pimple|sebum|shine|tel|muhase|daane)\b|ऑयली|पिंपल|मुंहास/i.test(text)) {
      lastTopic = 'oily';
    }
  }

  return { lastProduct, lastTopic };
}

function wantsProductSuggestion(query: string, lower: string): boolean {
  if (/[\u0900-\u097F]/.test(query)) {
    return /(प्रोडक्ट|खरीद|कीमत|दाम|रुपये|रूटीन|कौनसा|कौन सा|sugges|recommend|aegis)/i.test(
      query
    );
  }
  return /\b(aegis|price|cost|kitna|kitne|rate|mrp|₹|rs\.?|inr|buy|order|recommend|suggest|kaunsa|kaunsi|what should i use|which product|product|bundle|kit|moisturizer|sunscreen|face wash|serum)\b/.test(
    lower
  );
}

export function generateLocalChatReply(
  rawQuery: string,
  history: HistoryItem[] = []
): LocalChatResult {
  const query = rawQuery.trim();
  const lower = query.toLowerCase();
  const lang = detectLanguageMode(query);
  const isHindi = lang === 'hindi-devanagari';
  const isHinglish = lang === 'hinglish';
  const prior = inferPriorContext(history);
  const explicitlyWantsProduct = wantsProductSuggestion(query, lower);

  // 1. Medical / Prescription guardrail (never push products here)
  if (
    /\b(cystic|eczema|psoriasis|infection|fungal|ringworm|rosacea|prescription|tretinoin|isotretinoin|accutane|bleed|oozing|doctor|dermatologist)\b/.test(
      lower
    ) ||
    /(दाद|खाज|खुजली|इन्फेक्शन|फंगल|एक्जिमा|डॉक्टर|सिस्टिक)/i.test(query)
  ) {
    const msg = isHindi
      ? 'गंभीर या दर्दनाक त्वचा समस्याओं (जैसे सिस्टिक एक्ने, फंगल इन्फेक्शन, एक्जिमा या दवाइयों से जुड़े सवाल) के लिए **डर्मेटोलॉजिस्ट (त्वचा विशेषज्ञ)** से मिलना सबसे सुरक्षित है।\n\nतब तक गुनगुने पानी और बिना खुशबू वाले माइल्ड क्लींजर का इस्तेमाल करें और किसी भी तेज़ एसिड या स्क्रब से बचें।'
      : isHinglish
        ? 'Severe ya painful skin issues (jaise cystic acne, eczema, fungal infection ya prescription medicines) ke liye **board-certified dermatologist** se milna sabse safe hai.\n\nTab tak apna routine bilkul simple rakhein: lukewarm paani, mild pH-balanced cleanser, aur zero scrub ya fragrance. (Cosmetic guidance only—not medical advice.)'
        : 'I cannot diagnose or prescribe for medical conditions like cystic acne, eczema, infections, or rosacea—those should be evaluated in person by a board-certified dermatologist.\n\nIn the meantime, keep things strictly gentle: lukewarm water, a mild pH-balanced cleanser, and zero harsh acids or scrubs.';
    return {
      message: msg,
      recommendedProductIds: [],
      suggestedPrompts: isHindi
        ? ['स्किन बैरियर कैसे सुरक्षित रखें?', 'सेंसिटिव स्किन की देखभाल']
        : isHinglish
          ? ['Barrier kaise protect karein?', 'Sensitive skin ke liye tips']
          : ['How do I protect my skin barrier?', 'What triggers razor bumps?'],
      language: lang
    };
  }

  // 2. Empty or true gibberish only
  if (isGibberishOrEmpty(query)) {
    const msg = isHindi
      ? 'कृपया अपना सवाल थोड़ा स्पष्ट लिखें—आप त्वचा विज्ञान (ऑयली/ड्राई स्किन, पिंपल्स, सनस्क्रीन, इंग्रेडिएंट्स), जीवनशैली या AEGIS MEN प्रोडक्ट्स के बारे में कुछ भी पूछ सकते हैं।'
      : isHinglish
        ? 'Lagta hai message unclear tha—koi baat nahi! Aap skin science (acne, dark spots, actives layering, shaving, diet/sleep) ya AEGIS MEN ke baare mein kuch bhi pooch sakte hain.'
        : 'I didn’t quite catch that message. Feel free to ask about skincare science (acne causes, active layering, SPF, shaving), general wellness, or any AEGIS MEN formula.';
    return {
      message: msg,
      recommendedProductIds: [],
      suggestedPrompts: isHindi
        ? ['पिंपल्स क्यों होते हैं?', 'सनस्क्रीन क्यों जरूरी है?']
        : ['Why do pimples happen?', 'Can I layer Niacinamide & Vitamin C?'],
      language: lang
    };
  }

  // 3. Creator / Website / GitHub / Contact disclosure
  const asksCreator =
    /\b(who made|who built|creator|founder|developer|owner|github|repo|email|contact|feedback|kisne banayi|kisne banaya|sagar|portfolio|concept project)\b/.test(
      lower
    ) || /(किसने बनाया|वेबसाइट|संपर्क|ईमेल)/i.test(query);

  const mentionedProduct = findMentionedProduct(lower);
  const asksPrice =
    /\b(price|cost|kitna|kitne|rate|mrp|rupee|inr|₹|iska price|how much)\b/.test(lower) ||
    /(कीमत|दाम|कितने का|कितना)/i.test(query);

  if (asksCreator && (mentionedProduct || asksPrice)) {
    const p = mentionedProduct || prior.lastProduct || PRODUCTS.find((x) => x.id === 'aegis-shield-matte')!;
    const msg = isHindi
      ? `**${p.name}** (${p.volume}) की कीमत **₹${p.price.toLocaleString('en-IN')}** है (${p.formulaSpec})।\n\nयह **AEGIS MEN** कॉन्सेप्ट वेबसाइट **${SITE_CONTACT.creator}** ने बनाई है। GitHub: ${SITE_CONTACT.github} | ईमेल: **${SITE_CONTACT.email}**`
      : isHinglish
        ? `**${p.name}** (${p.volume}) ka price **₹${p.price.toLocaleString('en-IN')}** hai (${p.formulaSpec}).\n\nYeh interactive concept website **${SITE_CONTACT.creator}** ne banayi hai. GitHub: ${SITE_CONTACT.github} — aur feedback email: **${SITE_CONTACT.email}**.`
        : `**${p.name}** (${p.volume}) is priced at **₹${p.price.toLocaleString('en-IN')}** (${p.formulaSpec}).\n\nThis interactive concept storefront was built by **${SITE_CONTACT.creator}**. GitHub: ${SITE_CONTACT.github} · Feedback: **${SITE_CONTACT.email}**.`;
    return {
      message: msg,
      recommendedProductIds: [p.id],
      suggestedPrompts: ['How do ingredients layer together?', 'Explore Skin Analysis'],
      language: lang
    };
  }

  if (asksCreator) {
    const msg = isHindi
      ? `यह **AEGIS MEN** कॉन्सेप्ट/पोर्टफोलियो वेबसाइट **${SITE_CONTACT.creator}** द्वारा बनाई गई है।\n\n• **GitHub:** ${SITE_CONTACT.github}\n• **ईमेल:** ${SITE_CONTACT.email}\n\nनोट: यह एक शोकेस प्रोजेक्ट है—यहाँ कोई असली पेमेंट या ऑर्डर प्रोसेस नहीं होता।`
      : isHinglish
        ? `Yeh **AEGIS MEN** interactive concept website **${SITE_CONTACT.creator}** ne banayi hai.\n\n• **GitHub:** ${SITE_CONTACT.github}\n• **Feedback Email:** ${SITE_CONTACT.email}\n\nNote: Yeh ek showcase project hai—checkout par koi real payment ya order place nahi hota.`
        : `AEGIS MEN is an interactive concept/portfolio storefront built by **${SITE_CONTACT.creator}**.\n\n• **GitHub:** ${SITE_CONTACT.github}\n• **Feedback:** ${SITE_CONTACT.email}\n\nNote: Checkout is a safe showcase reveal—no real charges or orders are created.`;
    return {
      message: msg,
      recommendedProductIds: [],
      suggestedPrompts: isHindi
        ? ['त्वचा का पीएच (pH) क्या होता है?', 'पिंपल्स क्यों होते हैं?']
        : ['Why does skin pH matter?', 'Can I pair Vitamin C & Niacinamide?'],
      language: lang
    };
  }

  // 4. Explicit Price Lookup
  if (asksPrice) {
    const p = mentionedProduct || prior.lastProduct;
    if (p) {
      const msg = isHindi
        ? `**${p.name}** (${p.volume}) की कीमत **₹${p.price.toLocaleString('en-IN')}** है।\n• **फॉर्मूला:** ${p.formulaSpec} (${p.phLevel})\n• **उपयोग:** ${p.protocolAM}`
        : isHinglish
          ? `**${p.name}** (${p.volume}) ka price **₹${p.price.toLocaleString('en-IN')}** hai.\n• **Formulation:** ${p.formulaSpec} (${p.phLevel})\n• **Use:** ${p.protocolAM}`
          : `**${p.name}** (${p.volume}) is **₹${p.price.toLocaleString('en-IN')}**.\n• **Key Spec:** ${p.formulaSpec} (${p.phLevel})\n• **How to use:** ${p.protocolAM}`;
      return {
        message: msg,
        recommendedProductIds: [p.id],
        suggestedPrompts: isHindi ? ['रात में कैसे लगाएं?', 'स्किन एनालिसिस खोलें'] : ['What about at night?', 'Open Skin Analysis'],
        language: lang
      };
    }
  }

  // 5. General Skincare Science, Nutrition & Daily Health Education (PURE HELPFUL ANSWERS — recommendedProductIds: [])
  if (
    /\b(vitamin c|vitamin|retinol|retinoid|niacinamide|salicylic|glycolic|aha|bha|azelaic|hyaluronic|ceramide|peptide|layering|pair|mix|together|sunscreen|spf|pa\+\+\+|uv|acid mantle|ph 5|tan|tanning|dark spot|hyperpigmentation|dark circle|water|drink|sleep|diet|sugar|stress|sweat|gym|protein|health|wellness|hydration|recovery)\b/.test(
      lower
    ) ||
    /(विटामिन सी|विटामिन|रेटिनॉल|नियासिनामाइड|सैलिसिलिक|सेरामाइड|सनस्क्रीन|धूप|टैनिंग|डार्क सर्कल|पानी|नींद|डाइट|पसीना|पीएच|क्यों होते हैं|कैसे काम करता|सेहत|स्वास्थ्य)/i.test(
      query
    )
  ) {
    let msg = '';
    if (/\b(retinol|retinoid)\b|रेटिनॉल/i.test(query)) {
      msg = isHindi
        ? 'रेटिनॉल और मजबूत एक्सफोलिएटिंग एसिड (जैसे Salicylic Acid या AHA) को एक ही रात में साथ लगाने से जलन और रूखापन बढ़ सकता है।\n• **सबसे अच्छा तरीका:** एक रात रेटिनॉल लगाएं और दूसरी रात BHA/AHA, या सुबह BHA फेस वॉश और रात में रेटिनॉल रखें।\n• **जरूरी टिप:** सुबह हमेशा ब्रॉड-स्पेक्ट्रम SPF 50 लगाएं क्योंकि रेटिनॉल से त्वचा धूप के प्रति संवेदनशील हो जाती है।'
        : isHinglish
          ? 'Retinol aur strong exfoliating acids (Salicylic Acid / AHA) ko same night layer karne se irritation aur barrier dryness ho sakti hai.\n• **Smart split:** Alternate nights use karein (Day 1 BHA, Day 2 Retinol), ya BHA wash subah aur Retinol raat mein.\n• **Rule:** Agli subah SPF zaroor lagayein aur moisturizer se buffer karein.'
          : 'Avoid layering **Retinol** and leave-on **Salicylic/Glycolic acids** in the exact same PM step—combining them raises barrier irritation and peeling risk.\n• **Best split:** Alternate nights (e.g., BHA Mon/Wed/Fri, Retinol Tue/Thu/Sat) or pair a simple barrier moisturizer with Retinol.\n• **Morning rule:** Always follow up with broad-spectrum sunscreen the next morning.';
    } else if (/\b(vitamin c|niacinamide)\b|विटामिन सी|नियासिनामाइड/i.test(query)) {
      msg = isHindi
        ? 'हाँ, आधुनिक स्थिर फॉर्मूले में **Vitamin C** और **Niacinamide** एक साथ आराम से काम करते हैं (पुराना मिथक बहुत ऊंचे तापमान पर ही लागू होता था)।\n• **लेयरिंग:** सुबह पहले हल्का Vitamin C लगाएं, फिर 30–60 सेकंड बाद Niacinamide और आखिर में SPF।\n• **फायदा:** Vitamin C रंगत निखारता है और एंटीऑक्सीडेंट सुरक्षा देता है, जबकि Niacinamide ऑयल संतुलन और स्किन बैरियर को मजबूत करता है।'
        : isHinglish
          ? 'Haan, modern skincare mein **Vitamin C** aur **Niacinamide** safely saath use ho sakte hain.\n• **Order:** Subah clean face par pehle Vitamin C, 30 sec baad Niacinamide/moisturizer, aur end mein SPF.\n• **Agar skin sensitive lage:** Vitamin C subah aur Niacinamide raat ko use karein—dono ka full benefit milega.'
          : 'Yes—modern formulated **Vitamin C** and **Niacinamide** pair safely and complement each other well.\n• **Layering:** Apply thinnest to thickest—Vitamin C first on clean skin, wait ~30 seconds, follow with Niacinamide/moisturizer, then morning SPF.\n• **Sensitive check:** If your skin flushes easily with low-pH L-Ascorbic Acid, keep Vitamin C in the AM and Niacinamide in the PM.';
    } else if (
      /\b(water|drink|sleep|diet|sugar|stress|sweat|gym|protein|health|wellness|hydration|recovery|vitamin)\b/.test(
        lower
      ) ||
      /पानी|नींद|डाइट|पसीना|सेहत|स्वास्थ्य|विटामिन/i.test(query)
    ) {
      msg = isHindi
        ? 'दैनिक स्वास्थ्य और त्वचा की सेहत का सीधा रिश्ता है:\n• **नींद (7–8 घंटे):** रात की गहरी नींद में कोलेजन और स्किन बैरियर की मरम्मत सबसे तेज़ होती है; कम नींद से कॉर्टिसोल और सूजन बढ़ते हैं।\n• **पानी और संतुलित आहार:** पर्याप्त पानी, अच्छा प्रोटीन और कम मीठा भोजन तेल के संतुलन को सुधारता है।\n• **पसीना और धूप:** भारी गर्मी या पसीने के 15–20 मिनट बाद चेहरा सादे पानी या हल्के फेस वॉश से धो लें ताकि रोमछिद्र बंद न हों।'
        : isHinglish
          ? 'Daily health aur skin biology seedhe jude hote hain:\n• **Neend (7–8 hrs):** Raat ko barrier recovery aur cellular repair peak par hoti hai; kam neend se stress cortisol aur oiliness badhti hai.\n• **Hydration & Diet:** Din bhar paani, balanced protein aur kam refined sugar pores aur energy dono ke liye accha hai.\n• **Sweat Hygiene:** Garmi ya paseene ke 15–20 min ke andar mild rinse karne se clogged pores nahi bante.'
          : 'Daily health habits shape how resilient and clear skin looks:\n• **Sleep (7–8 hrs):** Overnight recovery peaks during deep sleep—short nights elevate stress cortisol, triggering midday shine and under-eye pooling.\n• **Hydration & Nutrition:** Consistent water, steady protein, and fewer refined sugar spikes keep inflammation and excess sebum calmer.\n• **Sweat & Heat Hygiene:** Rinse your face gently within 15–20 minutes after heavy sweating so salt and oil do not linger inside pores.';
    } else if (/\b(spf|sunscreen|pa\+\+\+|uv|tan|tanning)\b|सनस्क्रीन|धूप|टैनिंग/i.test(query)) {
      msg = isHindi
        ? '**SPF** UVB किरणों (जो त्वचा को जलाती हैं) से बचाव मापता है, जबकि **PA++++** UVA किरणों (जो टैनिंग, काले धब्बे और समय से पहले झुर्रियां लाती हैं) से सुरक्षा दिखाता है।\n• **सही मात्रा:** पूरे चेहरे और गर्दन पर **दो उंगलियों (two-finger rule)** के बराबर लगाएं।\n• **कब लगाएं:** घर से निकलने से 15 मिनट पहले, और लगातार धूप या पसीने में हर 2–3 घंटे में दोहराएं।'
        : isHinglish
          ? '**SPF** UVB rays (sunburn) se protection batata hai aur **PA++++** UVA rays (tanning, dark marks, premature aging) ke against rating hai.\n• **Sahi quantity:** Chehre aur neck ke liye **2-finger length** sunscreen zaroori hai—bahut kam lagane se full protection nahi milti.\n• **Timing:** Outdoor nikalne se 15 min pehle lagayein, aur direct dhoop/paseene mein har 2–3 ghante mein reapply karein.'
          : '**SPF** measures protection against **UVB** rays (burning), while **PA++++** grades defense against **UVA** rays (tanning, dark spots, and collagen breakdown).\n• **Correct amount:** Use roughly **two finger-lengths** across your face, jawline, and neck—applying too thinly drops real-world protection.\n• **Indoor & Cloudy Days:** UVA passes through window glass and clouds, making morning sunscreen worthwhile even on desk days.';
    } else {
      msg = isHindi
        ? 'स्वस्थ त्वचा का मुख्य आधार **स्किन बैरियर** और संतुलित **pH (लगभग 5.0–5.5)** है। जब हम बहुत कठोर साबुन या बार-बार स्क्रब इस्तेमाल करते हैं, तो त्वचा की सुरक्षात्मक नमी खत्म हो जाती है और वह बदले में या तो ज्यादा तेल बनाने लगती है या बहुत रूखी व लाल हो जाती है।\n• तीन बुनियादी कदम—सौम्य सफाई, ज़रूरत के हिसाब से हल्की नमी (जैसे Hyaluronic/Ceramides), और दिन में SPF—ज्यादातर त्वचा समस्याओं को शांत रख सकते हैं।'
        : isHinglish
          ? 'Healthy skin ka core principle **natural skin pH (5.0–5.5)** aur **moisture barrier** ko protect rakhna hai. Harsh soap ya daily physical scrubs barrier ko strip kar dete hain, jisse extra oil, tightness ya redness badhti hai.\n• **Keep it simple:** Mild cleansing + targeted care (oil control ke liye Salicylic/Niacinamide, dryness ke liye Ceramides) + daily broad-spectrum sun protection.'
          : 'Healthy skin comes down to protecting your **natural pH balance (5.0–5.5)** and **moisture barrier**. Harsh soaps and rough scrubs strip away natural oils, which can trigger either extra shine or dry tightness.\n• **Core ingredient basics:** Salicylic Acid (BHA) is oil-soluble and clears inside pores; Niacinamide balances oil and calms redness; Ceramides + Hyaluronic Acid restore moisture cleanly.';
    }

    return {
      message: msg,
      recommendedProductIds: [],
      suggestedPrompts: isHindi
        ? ['पिंपल्स क्यों होते हैं?', 'मेरी त्वचा के हिसाब से रूटीन बताएं']
        : isHinglish
          ? ['Retinol aur BHA saath use kar sakte hain?', 'Mere skin type ke liye routine batao']
          : ['How does skin pH affect breakouts?', 'Build a simple routine for my skin'],
      language: lang
    };
  }

  // 6. Night / PM follow-up
  if (
    /\b(at night|night routine|pm routine|before bed|raat|raat ko|sone se pehle)\b/.test(lower) ||
    /(रात को|सोने से पहले|नाइट रूटीन)/i.test(query)
  ) {
    const isDry = prior.lastTopic === 'dry';
    const isCombo = prior.lastTopic === 'combo';
    const msg = isHindi
      ? 'रात (PM) की देखभाल का मुख्य उद्देश्य दिन भर की धूल, पसीना और सनस्क्रीन साफ करके त्वचा को रिपेयर होने देना है:\n1. **सफाई:** गुनगुने पानी और हल्के फेस वॉश से 30 सेकंड धोएं।\n2. **ट्रीटमेंट (वैकल्पिक):** अगर ऑयली/दाने हैं तो हल्का BHA/Niacinamide सीरम लगाएं (जिस दिन शेव किया हो उस दिन तेज़ एसिड न लगाएं)।\n3. **नमी लॉक करें:** हल्की गीली त्वचा पर मॉइस्चराइज़र लगाएं—रात में सनस्क्रीन की ज़रूरत नहीं होती।'
      : isHinglish
        ? 'Raat (PM) ko din bhar ka sunscreen, sweat aur dust hatana zaroori hai taaki skin overnight repair kar sake:\n1. **Cleanse:** Lukewarm paani se 30 sec gentle face wash.\n2. **Treat (optional):** Non-shave nights par targeted active serum (oily ke liye BHA/Niacinamide).\n3. **Moisturize:** Barrier repair cream ya light gel lagayein—raat ko SPF nahi lagana hota.'
        : isDry
          ? 'At night for dry skin, skip acids and focus on lipid recovery:\n1. **Cleanse:** 30-second lukewarm gentle non-stripping wash.\n2. **Replenish:** Apply humectants/ceramides onto slightly damp skin.\n3. **Seal:** Finish with a soothing barrier cream overnight (no sunscreen needed at night).'
          : isCombo
            ? 'At night for combination skin, remove daytime SPF cleanly with a gentle wash, spot-treat only oily T-zone pores if congested, and hydrate evenly across cheeks and jawline.'
            : 'Evening care should wash away daytime sunscreen, sweat, and pollution, support targeted pore or redness recovery on non-shave nights, and lock in lightweight hydration before sleep.';
    return {
      message: msg,
      recommendedProductIds: explicitlyWantsProduct
        ? isDry
          ? ['aegis-calm', 'aegis-recover']
          : ['aegis-wash', 'aegis-hydra']
        : [],
      suggestedPrompts: isHindi
        ? ['सुबह की देखभाल कैसे करें?', 'स्किन एनालिसिस खोलें']
        : ['What about morning care?', 'Open Skin Analysis'],
      language: lang
    };
  }

  // 7. Combination skin
  if (lower.includes('combination') || lower.includes('mixed skin') || lower.includes('t-zone') || /(कॉम्बिनेशन|टी-ज़ोन)/i.test(query)) {
    const msg = isHindi
      ? '**कॉम्बिनेशन स्किन** (माथा-नाक ऑयली और गाल नॉर्मल/ड्राई) में ज़ोन के हिसाब से संतुलन सबसे ज़रूरी है:\n• चेहरे को बहुत तेज़ साबुन से बार-बार न धोएं—इससे गाल खिंचे लगेंगे और माथा और ज्यादा तेल बनाएगा।\n• हल्के pH 5.5 फेस वॉश से सफाई करें, पूरे चेहरे पर ऑयल-फ्री हाइड्रेशन लगाएं और केवल ऑयली T-zone पर ही ऑयल-कंट्रोल सीरम सीमित रखें।'
      : isHinglish
        ? 'Combination skin mein **zone-based balance** best kaam karta hai—harsh wash se cheeks dry hote hain aur T-zone aur tel chhodta hai.\n• Gentle pH 5.5 cleanser use karein, cheeks par lightweight hydration rakhein, aur pore actives sirf shiny forehead/nose par lagayein.'
        : 'For **combination skin**, use a dual-zone strategy instead of stripping your cheeks to dry out your forehead:\n• Cleanse gently at pH 5.0–5.5, hydrate cheeks with a weightless gel, keep BHA/oil-control actives concentrated on the T-zone, and wear matte broad-spectrum SPF daily.';
    return {
      message: msg,
      recommendedProductIds: explicitlyWantsProduct ? ['aegis-wash', 'aegis-hydra'] : [],
      suggestedPrompts: isHindi ? ['रात को क्या लगाएं?', 'ड्राई स्किन के टिप्स'] : ['What about at night?', 'Open Skin Analysis'],
      language: lang
    };
  }

  // 8. Dry skin / Dehydration / Barrier
  if (
    /\b(dry|flaky|tight|khushk|dehydrat|moisturiz|barrier|dull)\b/.test(lower) ||
    /(ड्राई|रूखी|सूखी|खिंचाव|मॉइस्चराइजर|पपड़ी)/i.test(query)
  ) {
    const msg = isHindi
      ? '**रूखी या खिंची हुई त्वचा (Dry/Dehydrated Skin)** में प्राकृतिक लिपिड बैरियर कमजोर हो जाता है:\n• **गर्म पानी से बचें:** गुनगुने या ठंडे पानी से मुंह धोएं, और झाग वाले कठोर फेस वॉश की जगह बिना सल्फेट/सेरामाइड वाला क्लींजर चुनें।\n• **60-सेकंड नियम:** चेहरा पोंछने के तुरंत बाद हल्की नमी पर **Ceramides + Hyaluronic Acid + Squalane** युक्त मॉइस्चराइज़र लगाएं ताकि पानी त्वचा के अंदर लॉक रहे।\n• **धूप से बचाव:** दिन में हाइड्रेटिंग सनस्क्रीन लगाएं ताकि त्वचा और बेजान न दिखे।'
      : isHinglish
        ? 'Dry aur tight skin mein **moisture barrier** rebuild karna zaroori hai:\n• **Garam paani avoid karein:** Lukewarm paani aur non-foaming gentle wash use karein.\n• **60-Second Damp Rule:** Muh dhone ke turant baad halki geeli skin par Ceramides ya Hyaluronic-based moisturizer lagayein taaki hydration lock rahe.'
        : 'Dry, tight, or flaky skin means your surface is losing water faster than it can hold it:\n• **Switch water & wash:** Skip hot showers and harsh soaps in favor of lukewarm water and mild fragrance-free cleansing.\n• **60-Second Damp Rule:** Apply hydration (Hyaluronic Acid + 3:1:1 Ceramides/Squalane) onto slightly damp skin within one minute of washing to seal in water.';
    return {
      message: msg,
      recommendedProductIds: explicitlyWantsProduct
        ? ['aegis-calm', 'aegis-repair', 'aegis-recover']
        : [],
      suggestedPrompts: isHindi
        ? ['इसके लिए कौनसा मॉइस्चराइजर ठीक रहेगा?', 'रात में कैसे ध्यान रखें?']
        : ['Which AEGIS moisturizer fits dry skin?', 'Open Skin Analysis'],
      language: lang
    };
  }

  // 9. Oily skin / Acne / Pimples / Shaving irritation
  if (
    /\b(oily|oil|shine|greasy|acne|pimple|muhase|daane|blackhead|breakout|pore|shav|razor|bump|ingrown)\b/.test(
      lower
    ) ||
    /(ऑयली|तैलीय|चिपचिपी|पिंपल|पिंपल्स|मुंहासे|दाने|ब्लैकहेड्स|पोर्स|रोमछिद्र|शेविंग|रेज़र)/i.test(
      query
    )
  ) {
    const isShave = /\b(shav|razor|bump|ingrown)\b/.test(lower) || /(शेविंग|रेज़र)/i.test(query);
    const msg = isShave
      ? isHindi
        ? '**शेविंग के बाद जलन या रेज़र बम्प्स** से बचने के लिए:\n• हमेशा बालों के उगने की दिशा (with the grain) में साफ ब्लेड से शेव करें और बार-बार एक ही जगह पर रेज़र न चलाएं।\n• शेव के ठीक बाद अल्कोहल वाले आफ्टरशेव की बजाय बिना खुशबू वाला सूदिंग लोशन (Bisabolol, Panthenol, Centella) लगाएं, और शेव वाले दिन मजबूत एसिड सीरम न लगाएं।'
        : isHinglish
          ? 'Razor burn aur neck bumps rokne ke liye hamesha **with the grain** shave karein, clean blade use karein, aur alcohol wale aftershave ki jagah soothing Panthenol/Bisabolol ya Centella barrier care lagayein.'
          : 'To prevent razor burn and neck bumps, shave **with the grain** using lukewarm water, skip alcohol-heavy cologne splashes, and calm the jawline with Panthenol/Centella/Ceramides—keeping exfoliating acids for non-shave days.'
      : isHindi
        ? '**ऑयली त्वचा और पिंपल्स** तब होते हैं जब अतिरिक्त सीबम (तेल), मृत कोशिकाएं और धूल रोमछिद्रों को बंद कर देते हैं:\n• **ओवर-वॉश न करें:** दिन में सिर्फ 2 बार (सुबह और रात) हल्के या 1–2% सैलिसिलिक एसिड वाले फेस वॉश से धोएं—बार-बार धोने से त्वचा और ज्यादा तेल बनाती है।\n• **हल्का मॉइस्चराइज़र न छोड़ें:** ऑयली त्वचा को भी ऑयल-फ्री हाइड्रेशन (जैसे Niacinamide 5–10% + जेल) की ज़रूरत होती है।\n• **धूप से बचाव:** रोज़ हल्का मैट SPF 50 लगाएं ताकि पुराने दानों के निशान काले न पड़ें और पिंपल्स को कभी न फोड़ें।'
        : isHinglish
          ? 'Oily skin aur pimples tab badhte hain jab excess sebum aur dead skin pores block kar dete hain:\n1. **Over-wash mat karein:** Din mein 2 baar gentle ya mild Salicylic Acid wash kaafi hai—bar-bar dhone se skin aur zyada oil banati hai.\n2. **Oil-free hydration + Niacinamide:** Skin ko hydrate rakhna zaroori hai taaki rebound sebum na aaye.\n3. **Daily matte SPF:** Sun rays acne marks ko dark karti hain, aur pimples ko pop karne se nishan ban jaate hain.'
          : 'Pimples and excess shine form when sebum mixes with dead skin cells and oxidizes inside pores:\n• **Cleanse gently (2× daily max):** Over-washing or harsh scrubs strip your barrier and trigger rebound oiliness.\n• **Use pore-targeting actives:** Oil-soluble **Salicylic Acid (BHA)** clears inside follicles while **Niacinamide** helps balance surface shine.\n• **Protect & don’t pick:** Oil-free gel hydration + daily matte SPF keep marks from darkening.';

    return {
      message: msg,
      recommendedProductIds: explicitlyWantsProduct
        ? isShave
          ? ['aegis-after', 'aegis-calm']
          : ['aegis-purify', 'aegis-clear', 'aegis-shield-matte']
        : [],
      suggestedPrompts: isHindi
        ? ['इसके लिए कौनसा रूटीन सही रहेगा?', 'नियासिनामाइड कैसे काम करता है?']
        : ['Recommend AEGIS products for this', 'Can Niacinamide reduce oil?'],
      language: lang
    };
  }

  // 10. Shipping / Returns / Demo Checkout
  if (/\b(shipping|delivery|return|refund|cod|payment|order|checkout|free ship)\b/.test(lower)) {
    const msg = isHindi
      ? 'यह एक **इंटरैक्टिव कॉन्सेप्ट स्टोरफ्रंट** है—चेकआउट पर कोई असली कार्ड/UPI जानकारी नहीं मांगी जाती और कोई वास्तविक ऑर्डर नहीं होता। डेमो के अनुसार ₹999+ पर फ्री एक्सप्रेस शिपिंग (2–4 दिन) दिखाई जाती है।'
      : isHinglish
        ? 'Yeh ek interactive **concept storefront** hai—checkout par koi live card/UPI detail nahi maangi jaati aur koi real order place nahi hota. Demo policy notes ke hisaab se ₹999+ par free express shipping (2–4 days) dikhayi jaati hai.'
        : 'AEGIS MEN is an interactive **concept showcase**—checkout collects zero live card/UPI credentials and creates no real charges or orders. Illustrative demo policy highlights free express shipping over ₹999.';
    return {
      message: msg,
      recommendedProductIds: [],
      suggestedPrompts: ['Who built this website?', 'Why do pimples form?'],
      language: lang
    };
  }

  // 11. Specific product lookup (only when an AEGIS product is directly named)
  if (mentionedProduct) {
    const p = mentionedProduct;
    const msg = isHindi
      ? `**${p.name}** (${p.volume} · ₹${p.price.toLocaleString('en-IN')})\n• **मुख्य तत्व:** ${p.formulaSpec} (${p.phLevel})\n• **किसके लिए:** ${p.whoItsFor}\n• **उपयोग:** ${p.protocolAM}`
      : isHinglish
        ? `**${p.name}** (${p.volume} · ₹${p.price.toLocaleString('en-IN')})\n• **Actives:** ${p.formulaSpec} (${p.phLevel})\n• **Best fit:** ${p.whoItsFor}\n• **Use:** ${p.protocolAM}`
        : `**${p.name}** (${p.volume} · ₹${p.price.toLocaleString('en-IN')})\n• **Formula:** ${p.formulaSpec} (${p.phLevel})\n• **Best for:** ${p.whoItsFor}\n• **AM/PM:** ${p.protocolAM}`;
    return {
      message: msg,
      recommendedProductIds: [p.id],
      suggestedPrompts: ['What about at night?', 'Open Skin Analysis'],
      language: lang
    };
  }

  // 12. Out-of-Scope Short Answer & Diverse Redirect to Skincare, Grooming & Daily Health (ZERO 'fitness', ZERO repetition)
  const isOutOfScope =
    /\b(code|coding|python|javascript|typescript|html|css|react|java|sql|math|algebra|calculus|movie|film|song|music|cricket|ipl|football|fifa|stock|crypto|bitcoin|share market|election|politics|prime minister|president|capital of|who won|recipe|biryani|pizza|flight|hotel|travel|joke|shayari|gaming|playstation|fitness)\b/.test(
      lower
    ) ||
    /^\s*\d+\s*[\+\-\*\/x]\s*\d+/.test(lower) ||
    /(कोडिंग|गणित|फिल्म|गाना|क्रिकेट|चुनाव|राजनीति|शायरी|चुटकुला|रेसिपी|फिटनेस)/i.test(query);

  if (isOutOfScope) {
    const pickedOutOfScope = pickNonRepeatingVariant(
      isHindi
        ? [
            {
              message:
                'मैं इस विषय को संक्षिप्त रख रहा हूँ क्योंकि मेरी विशेषज्ञता स्किनकेयर, ग्रूमिंग और दैनिक स्वास्थ्य में है—क्या आप अपनी त्वचा के प्रकार या सही फेस वॉश के बारे में जानना चाहेंगे?',
              recommendedProductIds: [],
              suggestedPrompts: ['पिंपल्स क्यों होते हैं?', 'सही सनस्क्रीन कैसे चुनें?']
            },
            {
              message:
                'यह सवाल मेरे दायरे से अलग है; मेरी मदद मुख्य रूप से त्वचा देखभाल, शेविंग और रोज़मर्रा की सेहत पर केंद्रित है—बताइए, टैनिंग, ब्लैकहेड्स या रूखेपन में क्या मदद करूँ?',
              recommendedProductIds: [],
              suggestedPrompts: ['मेरी त्वचा रूखी है, क्या करूँ?', 'शेविंग की जलन कैसे रोकें?']
            },
            {
              message:
                'इस विषय पर ज्यादा विस्तार नहीं दे पाऊंगा, पर त्वचा विज्ञान और दैनिक स्वास्थ्य के लिए हमेशा तैयार हूँ—क्या आप जानना चाहेंगे कि पर्याप्त नींद और पानी चेहरे पर कैसे असर डालते हैं?',
              recommendedProductIds: [],
              suggestedPrompts: ['नींद और पानी का त्वचा पर असर', 'ऑयली त्वचा की देखभाल']
            },
            {
              message:
                'मेरे कार्यक्षेत्र के अनुसार मैं केवल स्किनकेयर, शेविंग देखभाल और सेहत से जुड़े सुझाव दे सकता हूँ—बताइए, अपनी सुबह की रूटीन या SPF के बारे में कुछ पूछना है?',
              recommendedProductIds: [],
              suggestedPrompts: ['सुबह 90-सेकंड रूटीन क्या है?', 'विटामिन C और नियासिनामाइड']
            }
          ]
        : isHinglish
          ? [
              {
                message:
                  'Is topic ko yahin short rakhte hain—meri asli expertise skincare science, grooming aur daily health mein hai. Bataiye, oily T-zone ya pimples ke liye kya tips chahiye?',
                recommendedProductIds: [],
                suggestedPrompts: ['Pimples kyu hote hain?', 'Matte sunscreen kaise chunein?']
              },
              {
                message:
                  'Yeh sawaal mere scope se thoda alag hai, isliye aapse skin, shaving care ya rozana ki sehat ke baare mein baat karna chahunga—dryness ya tanning ko lekar koi confusion hai?',
                recommendedProductIds: [],
                suggestedPrompts: ['Dry skin ke liye tips', 'Tanning kaise hatayein?']
              },
              {
                message:
                  'Main is par detail mein nahi jaunga kyunki mera focus chehre ki dekhbhal aur daily wellness par rehta hai—kya aap jaanna chahenge ki Vitamin C aur Niacinamide saath kaise lagate hain?',
                recommendedProductIds: [],
                suggestedPrompts: ['Vitamin C aur Niacinamide saath lagayein?', 'Night routine kya rakhein?']
              },
              {
                message:
                  'Chaliye chat ko waapas aapki skin aur sehat par laate hain—subah ke SPF, blackheads ya razor bumps se juda koi sawaal poochna pasand karenge?',
                recommendedProductIds: [],
                suggestedPrompts: ['Blackheads kam karne ka tarika', 'Razor bumps kaise rokein?']
              }
            ]
          : [
              {
                message:
                  "Keeping that answer brief since my lane is skincare science, grooming, and daily health—would you like to check how morning SPF prevents uneven tone?",
                recommendedProductIds: [],
                suggestedPrompts: ['Why do dark spots linger?', 'How much sunscreen should I apply?']
              },
              {
                message:
                  "That topic sits outside my specialty, so let's steer back to skin biology and everyday grooming—are you trying to calm shine, dryness, or razor irritation?",
                recommendedProductIds: [],
                suggestedPrompts: ['How to stop midday T-zone shine', 'Calm post-shave redness']
              },
              {
                message:
                  "I’ll keep this short and bring us back to barrier care and daily health: curious how pH 5.5 cleansing protects pores without leaving skin tight?",
                recommendedProductIds: [],
                suggestedPrompts: ['Why does skin pH matter?', 'Build a 3-step routine']
              },
              {
                message:
                  "Quick note—I’m built for dermatological care, active ingredients, and healthy daily habits rather than general trivia. Want to look at ingredient pairing or sleep recovery?",
                recommendedProductIds: [],
                suggestedPrompts: ['Can Niacinamide & Salicylic Acid pair?', 'How sleep impacts skin barrier']
              }
            ],
      query,
      history
    );
    return { ...pickedOutOfScope, language: lang };
  }

  // 13. Helpful Educational Greeting / Default Focused on Skincare, Grooming & Daily Health (Zero 'fitness')
  const picked = pickNonRepeatingVariant(
    isHindi
      ? [
          {
            message:
              'नमस्ते! मैं **AEGIS AI** हूँ—आपकी **स्किनकेयर, ग्रूमिंग और दैनिक स्वास्थ्य** से जुड़े सवालों में मदद करने के लिए। आप पिंपल्स, रूखापन, सनस्क्रीन, इंग्रेडिएंट्स, नींद या शेविंग देखभाल के बारे में पूछ सकते हैं।',
            recommendedProductIds: [],
            suggestedPrompts: [
              'पिंपल्स क्यों होते हैं?',
              'सनस्क्रीन कैसे चुनें?',
              'Open Skin Analysis'
            ]
          },
          {
            message:
              'मेरी विशेषज्ञता **त्वचा विज्ञान और रोज़मर्रा के स्वास्थ्य** में है—आप हिंदी, हिंग्लिश या अंग्रेज़ी में कोई भी सवाल पूछ सकते हैं। बताइए, आज किस समस्या पर मार्गदर्शन चाहिए?',
            recommendedProductIds: [],
            suggestedPrompts: [
              'मेरी त्वचा ड्राई है, क्या करूँ?',
              'अच्छी नींद और हाइड्रेशन के फायदे'
            ]
          },
          {
            message:
              'आप अपनी त्वचा, शेविंग या सक्रिय तत्वों (जैसे Niacinamide, Salicylic Acid, Retinol) से जुड़ा कोई भी प्रश्न यहाँ पूछ सकते हैं—सीधे और व्यावहारिक जवाब के लिए तैयार हूँ।',
            recommendedProductIds: [],
            suggestedPrompts: ['विटामिन C और नियासिनामाइड', 'रात्रि देखभाल कैसे करें?']
          }
        ]
      : isHinglish
        ? [
            {
              message:
                'Namaste! Main **AEGIS AI** hoon—**skincare, grooming aur daily health** ke liye aapka guide. Aap skin science (pimples, dryness, actives layering, shaving), hydration ya sleep ke baare mein kuch bhi pooch sakte hain.',
              recommendedProductIds: [],
              suggestedPrompts: [
                'Pimples kyu hote hain?',
                'Razor burn kaise rokein?',
                'Open Skin Analysis'
              ]
            },
            {
              message:
                'Meri expertise **skincare science aur daily health** mein hai—aap English, Hinglish ya हिंदी mein sawaal pooch sakte hain. Bataiye aapki skin care ya routine ko lekar kya jaanna chahte hain?',
              recommendedProductIds: [],
              suggestedPrompts: ['Dry skin ke liye tips', 'Vitamin C aur Niacinamide saath use karu?']
            },
            {
              message:
                'Aap pores, tanning, sunscreen ya active ingredients ke baare mein seedha sawaal pooch sakte hain—main bina sales pitch kiye clear aur practical jawab dunga.',
              recommendedProductIds: [],
              suggestedPrompts: ['T-zone oil kaise control karein?', 'Night routine kya hona chahiye?']
            }
          ]
        : [
            {
              message:
                "Happy to help! My expertise focuses on **skincare science, grooming, and daily health**—ask me anything about breakouts, active ingredients, SPF, shaving care, sleep, or hydration (without pushy sales).",
              recommendedProductIds: [],
              suggestedPrompts: [
                'Why do pimples happen & how to prevent them?',
                'How does daily sleep affect skin barrier?',
                'Open Skin Analysis'
              ]
            },
            {
              message:
                'I specialize in **clinical skincare, shaving comfort, and everyday health habits**. Feel free to ask a skin biology question, ingredient-pairing check, or routine timing question anytime.',
              recommendedProductIds: [],
              suggestedPrompts: ['How does skin pH affect oiliness?', 'Open Skin Analysis']
            },
            {
              message:
                'Ask away on anything related to pores, UV protection, ceramides, or daily skin habits—I’ll give you a concise, science-backed answer.',
              recommendedProductIds: [],
              suggestedPrompts: ['Can I layer Vitamin C & Niacinamide?', 'Calm post-shave redness']
            }
          ],
    query,
    history
  );
  return { ...picked, language: lang };
}

function clampScore(val: number): number {
  const num = Number.isFinite(val) ? val : 5;
  return Math.round(Math.min(10, Math.max(1, num)) * 10) / 10;
}

/**
 * Deterministic safety guardrail preventing harsh active clashes
 * (e.g., never stacking high-strength BHA + Azelaic for sensitive/razor-burn/maintenance profiles).
 */
export function enforceProtocolSafety(
  steps: RoutineStepPrescription[],
  input: SkinAnalystInput,
  fallbackSteps: RoutineStepPrescription[]
): RoutineStepPrescription[] {
  const valid = (Array.isArray(steps) ? steps : [])
    .filter(
      (s): s is RoutineStepPrescription =>
        Boolean(
          s &&
            typeof s.productId === 'string' &&
            VALID_PRODUCT_IDS.has(s.productId) &&
            typeof s.stepLabel === 'string' &&
            typeof s.instruction === 'string' &&
            typeof s.reason === 'string'
        )
    )
    .slice(0, 4);

  if (valid.length === 0) return fallbackSteps;

  const isMaintenance =
    input.concerns.length === 0 ||
    (input.concerns.length === 1 && input.concerns[0] === 'maintenance');
  const needsGentle =
    input.skinType === 'sensitive' ||
    input.skinType === 'dry' ||
    input.concerns.includes('razor-burn');

  // Avoid harsh acid stacking (aegis-purify + aegis-clear together) on gentle/dry/maintenance profiles
  const hasPurify = valid.some((s) => s.productId === 'aegis-purify');
  const hasClear = valid.some((s) => s.productId === 'aegis-clear');
  if ((needsGentle || isMaintenance) && hasPurify && hasClear) {
    return valid.map((s) =>
      s.productId === 'aegis-purify'
        ? {
            ...s,
            productId: needsGentle ? 'aegis-calm' : 'aegis-wash',
            reason:
              'Swapped to a gentle pH 5.5 cleanser to avoid stacking multiple salicylic acids on the same routine.'
          }
        : s
    );
  }

  // Prevent pairing AEGIS CLEAR (2% BHA) immediately on sensitive skin
  if (input.skinType === 'sensitive' && hasClear) {
    return valid.map((s) =>
      s.productId === 'aegis-clear'
        ? {
            ...s,
            productId: 'aegis-repair',
            instruction: 'Smooth 1 pump onto slightly damp skin instead of high-strength exfoliating acids.',
            reason: 'Safety adjustment: 3:1:1 Ceramides protect reactive barriers without acid stinging.'
          }
        : s
    );
  }

  return valid;
}

export function buildDeterministicSkinAnalystReport(
  input: SkinAnalystInput
): SkinAnalystReport {
  const { skinType, concerns, sunExposure, climate, shavingFrequency, routineAdherence } = input;
  const has = (c: SkinAnalystInput['concerns'][number]) => concerns.includes(c);

  const isMaintenance =
    concerns.length === 0 || (concerns.length === 1 && concerns[0] === 'maintenance');
  const isOilyAcne =
    (skinType === 'oily' || skinType === 'combination') &&
    (has('acne') || has('post-gym-breakouts') || has('midday-shine'));
  const isDryDull =
    (skinType === 'dry' || has('dullness') || has('uneven-texture')) && !isOilyAcne && !isMaintenance;
  const isSensitiveOrRazor = skinType === 'sensitive' || has('razor-burn');

  // Distinct baseline scores reflecting actual answers
  let clarity = isMaintenance ? 8.2 : isOilyAcne ? 4.9 : isDryDull ? 6.6 : 7.0;
  let oilControl = isMaintenance ? 7.8 : skinType === 'oily' ? 4.1 : skinType === 'combination' ? 5.2 : 7.6;
  let hydrationBarrier = isMaintenance
    ? 8.0
    : skinType === 'dry'
      ? 4.2
      : skinType === 'sensitive'
        ? 4.6
        : 6.4;
  let texturePores = isMaintenance
    ? 7.9
    : has('dullness') || has('uneven-texture') || has('acne')
      ? 5.0
      : 6.8;
  let underEyeFreshness = has('puffy-eyes') ? 4.8 : isMaintenance ? 7.7 : 6.7;

  if (climate === 'humid' && (skinType === 'oily' || skinType === 'combination')) oilControl -= 0.4;
  if (climate === 'dry') hydrationBarrier -= 0.4;
  if (shavingFrequency === 'daily') hydrationBarrier -= 0.4;
  if (routineAdherence === 'consistent') {
    clarity += 0.4;
    hydrationBarrier += 0.4;
  }

  const scores: SkinDimensionScores = {
    clarity: clampScore(clarity),
    oilControl: clampScore(oilControl),
    hydrationBarrier: clampScore(hydrationBarrier),
    texturePores: clampScore(texturePores),
    underEyeFreshness: clampScore(underEyeFreshness)
  };

  let headline = 'Balanced Daily Maintenance Protocol';
  let skinStateSummary = '';
  let amProtocol: RoutineStepPrescription[] = [];
  let pmProtocol: RoutineStepPrescription[] = [];
  let triggers: string[] = [];
  let matchedJournalIds: string[] = [];

  if (isMaintenance) {
    headline = 'Balanced Daily Maintenance Protocol';
    skinStateSummary = `Your profile reflects a healthy, low-reactivity epidermal baseline with intact barrier function under ${climate} conditions and ${sunExposure} daytime UV exposure. Because thicker male skin naturally loses moisture across ${shavingFrequency} grooming cycles and indoor-to-outdoor transitions, preserving your acidic mantle (pH 5.0–5.5) with non-stripping 15% Apple Amino Acids is far more effective than introducing unneeded exfoliating acids. Paired with oil-free Hyaluronic + 3% Niacinamide hydration and invisible broad-spectrum SPF 50 PA++++, this 3-step sequence sustains comfort in Weeks 1–2 while protecting long-term collagen clarity and even tone across Weeks 4–8.`;
    amProtocol = [
      {
        productId: 'aegis-wash',
        stepLabel: '01 · CLEANSE (30s)',
        instruction: 'Wash gently with 1 pump of lukewarm water each morning.',
        reason: '15% Apple Amino Acids keep healthy skin fresh without stripping protective lipids.'
      },
      {
        productId: 'aegis-hydra',
        stepLabel: '02 · HYDRATE (15s)',
        instruction: 'Press 1 pump onto slightly damp skin to keep moisture balanced.',
        reason: 'Lightweight Hyaluronic + 3% Niacinamide supports resilience without heavy oiliness.'
      },
      {
        productId:
          skinType === 'dry'
            ? 'aegis-shield-hydrate'
            : skinType === 'oily'
              ? 'aegis-shield-matte'
              : 'aegis-shield',
        stepLabel: '03 · PROTECT (20s)',
        instruction: 'Apply two finger-lengths across face and neck before stepping outdoors.',
        reason: `Broad-spectrum SPF 50 guards your healthy baseline against daily ${sunExposure} UV exposure with zero white cast.`
      }
    ];
    pmProtocol = [
      {
        productId: 'aegis-wash',
        stepLabel: '01 · RESET WASH (30s)',
        instruction: 'Rinse away daytime sunscreen, commute dust, and sweat with lukewarm water.',
        reason: 'Maintains clear pores gently without aggressive salicylic acid overload.'
      },
      {
        productId: skinType === 'dry' ? 'aegis-recover' : 'aegis-hydra',
        stepLabel: '02 · NIGHT SEAL (15s)',
        instruction: 'Apply a light layer before sleep to maintain barrier hydration overnight.',
        reason: `Counters moisture evaporation from ${climate === 'dry' ? 'AC/dry air' : 'overnight sleep'} so healthy skin stays comfortable.`
      }
    ];
    triggers = [
      `Daily ${sunExposure} UV exposure (preventive defense keeps tone even long-term)`,
      `Environmental moisture shifts in ${climate} climates`
    ];
    matchedJournalIds = ['art-morning-routine-90-seconds', 'art-matte-sunscreen-no-white-cast'];
  } else if (isOilyAcne) {
    headline = 'Purifying Sebum & Blemish Reset Protocol';
    skinStateSummary = `Your Skin Analysis highlights excess oil production and clogged T-zone pores intensified by ${climate} heat and ${sunExposure} daytime UV exposure. Rather than harsh soaps—which strip natural moisture and trigger extra oil within hours—this routine pairs oil-soluble 1.5%–2.0% Salicylic Acid (BHA) to clear deep pore buildup with 10% Niacinamide and 1.0% Zinc PCA to calm redness and visibly refine enlarged pores. Alternating a BHA morning wash with a gentle pH 5.5 amino-acid evening cleanser avoids over-drying across ${shavingFrequency} shaving intervals, while an Oil-Control Polymer Matrix SPF 50 keeps midday shine down in Weeks 1–2 and prevents post-acne dark marks through Weeks 4–8.`;
    amProtocol = [
      {
        productId: 'aegis-purify',
        stepLabel: '01 · CLARIFY (30s)',
        instruction: 'Massage 1 pump across forehead, nose, and jawline with lukewarm water.',
        reason: '1.5% Salicylic Acid + 1.0% Zinc PCA cuts through overnight oil that fuels midday breakouts.'
      },
      {
        productId: 'aegis-hydra',
        stepLabel: '02 · LIGHT BALANCE (15s)',
        instruction: 'Smooth a pea-sized gel layer onto slightly damp skin.',
        reason: 'Oil-free hydration stops dehydrated skin from producing rebound sebum later in the day.'
      },
      {
        productId: 'aegis-shield-matte',
        stepLabel: '03 · MATTE UV SHIELD (25s)',
        instruction: 'Apply two finger-lengths evenly across face and neck.',
        reason: 'Oil-Control Polymer Matrix gives an invisible matte finish so acne marks do not darken under UV.'
      }
    ];
    pmProtocol = [
      {
        productId: 'aegis-wash',
        stepLabel: '01 · GENTLE RESET (30s)',
        instruction: 'Dissolve sunscreen and urban grime cleanly with lukewarm water (no harsh scrubbing).',
        reason: 'Using pH 5.5 amino-acid cleansing at night prevents stacking salicylic acid directly before your serum.'
      },
      {
        productId: 'aegis-clear',
        stepLabel: '02 · TARGET CONGESTION (20s)',
        instruction: 'Press 2–3 drops onto dry blemish-prone zones on non-shave evenings.',
        reason: '2.0% Salicylic Acid + 10.0% Niacinamide directly clears trapped plugs and calms active pimple redness.'
      },
      {
        productId: 'aegis-hydra',
        stepLabel: '03 · OIL-FREE SEAL (15s)',
        instruction: 'Finish with 1 light pump to cushion active treatment overnight.',
        reason: 'Protects your barrier while keeping pores clear and shine-free.'
      }
    ];
    triggers = [
      `Overactive sebum oxidizing in ${climate} weather, trapping dead cells inside pores`,
      'Skipping lightweight hydration or sunscreen, which worsens rebound oil and post-acne marks'
    ];
    matchedJournalIds = [
      'art-control-midday-shine-and-blackheads',
      'art-matte-sunscreen-no-white-cast',
      'art-morning-routine-90-seconds'
    ];
  } else if (isDryDull) {
    headline = 'Barrier-First Radiance & Hydration Protocol';
    skinStateSummary = `Your Skin Analysis shows depleted moisture oils and dull surface texture under ${climate} air conditions, worsened by dryness after ${shavingFrequency} shaving and daily ${sunExposure} UV exposure. Skipping foaming scrubs and strong acids stops tiny surface cracks in the outer skin layer and quickly eases tight, flaky discomfort. Instead, cleansing with soothing Colloidal Oat + Ceramides followed within 60 seconds by 3:1:1 Ceramides, Squalane, and gentle Azelaic tone-care rebuilds your moisture barrier in Weeks 1–2 while brightening uneven patches steadily over Weeks 4–8.`;
    amProtocol = [
      {
        productId: 'aegis-calm',
        stepLabel: '01 · COMFORT CLEANSE (25s)',
        instruction: 'Massage lightly with cool-to-lukewarm water; avoid hot shower spray.',
        reason: '3:1:1 Ceramides + Colloidal Oat remove morning residue without stripping scarce natural lipids.'
      },
      {
        productId: 'aegis-even',
        stepLabel: '02 · TONE BRIGHTEN (20s)',
        instruction: 'Press 2–3 drops over damp cheeks and forehead to soften dullness and uneven tone.',
        reason: '10% Azelaic PAD + 3% Niacinamide visibly lifts dullness and uneven texture gently—no harsh acid sting.'
      },
      {
        productId: 'aegis-shield-hydrate',
        stepLabel: '03 · HYDRATING SPF (25s)',
        instruction: 'Smooth two finger-lengths evenly over face and neck as your final morning step.',
        reason: '2% Hyaluronic + Ceramide NP shields dry skin against UVA dullness while preventing midday flaking.'
      }
    ];
    pmProtocol = [
      {
        productId: 'aegis-calm',
        stepLabel: '01 · SOFT RESET (25s)',
        instruction: 'Cleanse gently at night to lift sunscreen without leaving tight, papery cheeks.',
        reason: 'Keeps the outer skin layer soft and comfortable before overnight repair.'
      },
      {
        productId: 'aegis-repair',
        stepLabel: '02 · BARRIER REPLENISH (20s)',
        instruction: 'Apply 1 pump within 60 seconds of patting dry to trap water.',
        reason: '3:1:1 Ceramides + Cholesterol + Madecassoside rebuild the lipid mortar behind healthy glow.'
      },
      {
        productId: 'aegis-recover',
        stepLabel: '03 · OVERNIGHT LOCK (20s)',
        instruction: 'Smooth a pea-sized layer across cheeks, brow, and jaw before sleep.',
        reason: 'Squalane and peptides seal moisture overnight against AC or dry climate evaporation.'
      }
    ];
    triggers = [
      `Low surface lipids and ${climate} air drawing water out of the outer barrier`,
      'Cumulative UV stress muting natural brightness and amplifying dry patchiness'
    ];
    matchedJournalIds = [
      'art-why-skin-feels-tight-after-showering',
      'art-night-reset-skin-recovery',
      'art-morning-routine-90-seconds'
    ];
  } else {
    headline = isSensitiveOrRazor
      ? 'Calm Barrier & Shave-Recovery Protocol'
      : 'Balanced Renewal & Daily Defense Protocol';
    skinStateSummary = `Tailored for ${skinType} skin experiencing ${shavingFrequency} grooming friction under ${climate} conditions and ${sunExposure} daytime UV exposure. Repeated razor contact and weather transitions sensitize the upper epidermal barrier, making alcohol-laden splashes or fragrance-heavy creams trigger persistent stinging and ingrown redness. By anchoring your routine with non-stripping pH 5.0–5.5 cleansing, soothing Bisabolol/Panthenol and 3:1:1 Ceramides, and zero-white-cast broad-spectrum SPF 50, post-shave redness settles quickly in Weeks 1–2 while skin resilience strengthens noticeably across Weeks 4–8.`;
    amProtocol = [
      {
        productId: isSensitiveOrRazor ? 'aegis-calm' : 'aegis-wash',
        stepLabel: '01 · CLEANSE (30s)',
        instruction: 'Use lukewarm water only; massage gently along cheeks and neckline.',
        reason: 'Protects freshly shaved or reactive skin from alkaline soap stinging.'
      },
      {
        productId: has('puffy-eyes') ? 'aegis-eye' : 'aegis-repair',
        stepLabel: '02 · TARGET (20s)',
        instruction: has('puffy-eyes')
          ? 'Tap a half-grain drop gently along the under-eye orbital bone.'
          : 'Press 1 pump evenly across damp cheeks and neck.',
        reason: has('puffy-eyes')
          ? '2% Caffeine + Eyeseryl Peptides reduce morning under-eye fluid and fatigue.'
          : '3:1:1 Ceramides + Madecassoside buffer daily razor friction and redness.'
      },
      {
        productId:
          skinType === 'dry' || skinType === 'sensitive'
            ? 'aegis-shield-hydrate'
            : skinType === 'oily'
              ? 'aegis-shield-matte'
              : 'aegis-shield',
        stepLabel: '03 · UV DEFENSE (20s)',
        instruction: 'Smooth two finger-lengths over face and stubble.',
        reason: 'Invisible broad-spectrum SPF 50 prevents post-shave dark spots with zero white residue.'
      }
    ];
    pmProtocol = [
      {
        productId: 'aegis-wash',
        stepLabel: '01 · RESET WASH (30s)',
        instruction: 'Remove sunscreen and daily dust cleanly before sleep.',
        reason: 'pH 5.5 cleansing keeps pores clear without barrier tightness.'
      },
      {
        productId: has('razor-burn') ? 'aegis-after' : 'aegis-repair',
        stepLabel: '02 · CALM & REPAIR (20s)',
        instruction: 'Apply generously across freshly trimmed jawline and neck.',
        reason: has('razor-burn')
          ? '1% Bisabolol + 3% Panthenol rapidly eases redness and ingrown bump irritation.'
          : 'Reinforces overnight barrier resilience between shaves.'
      },
      {
        productId: skinType === 'dry' ? 'aegis-recover' : 'aegis-hydra',
        stepLabel: '03 · MOISTURE SEAL (15s)',
        instruction: 'Lock in evening hydration across face and neck.',
        reason: 'Prevents overnight tightness in bedroom AC or dry air.'
      }
    ];
    triggers = [
      `Shaving friction (${shavingFrequency}) creating micro-stress along the jawline and neck`,
      `Daily ${sunExposure} UV exposure interacting with ${climate} moisture levels`
    ];
    matchedJournalIds = [
      'art-stop-razor-burn-and-neck-bumps',
      'art-morning-routine-90-seconds',
      'art-matte-sunscreen-no-white-cast'
    ];
  }

  const snapshotScore = Math.round(
    ((scores.clarity +
      scores.oilControl +
      scores.hydrationBarrier +
      scores.texturePores +
      scores.underEyeFreshness) /
      50) *
      100
  );

  const snapshotFactors: SkinAnalystReport['snapshotFactors'] = [
    {
      label: isMaintenance ? 'Few active issues' : isOilyAcne ? 'Breakouts & shine' : 'Moisture balance',
      impact: isMaintenance ? 'positive' : 'watch',
      note: isMaintenance
        ? 'No major concerns selected — focus stays on protection.'
        : isOilyAcne
          ? 'Oiliness and clogged pores pulled this snapshot slightly down.'
          : isDryDull
            ? 'Dryness or dullness suggests extra barrier hydration.'
            : 'Sensitivity or shaving friction needs gentle soothing steps.'
    },
    {
      label: routineAdherence === 'consistent' ? 'Consistent habit' : 'Simple starting routine',
      impact: routineAdherence === 'consistent' ? 'positive' : 'watch',
      note:
        routineAdherence === 'consistent'
          ? 'Daily consistency gives a helpful boost to skin comfort.'
          : 'A short AM/PM routine builds steadier results over time.'
    },
    {
      label: sunExposure === 'high' ? 'High daily sun' : 'Climate balance',
      impact: sunExposure === 'high' ? 'watch' : 'positive',
      note:
        sunExposure === 'high'
          ? 'Daily SPF 50 helps protect against UV marks and tanning.'
          : `Routine is matched to your ${climate} weather conditions.`
    }
  ];

  const ingredientSafetyChecks = [
    skinType === 'sensitive' || has('razor-burn')
      ? 'Zero acid stacking: skipped high-strength Salicylic Acid serum to avoid stinging on shaved or sensitive skin.'
      : 'Single-acid balance: avoids layering two strong exfoliating cleansers and serums in the exact same step.',
    'Fragrance-free & alcohol-free picks selected to protect the natural skin barrier.',
    'Patch-test any new serum on your jawline once before full-face daily use.'
  ];

  const twoWeekExpectation = isMaintenance
    ? 'More comfortable hydration, less post-wash tightness, and zero greasy sunscreen feel.'
    : isOilyAcne
      ? 'Flatter midday shine, fresher-feeling pores, and calmer redness around active bumps.'
      : 'Less tightness after washing, smoother feel on dry patches, and softer shaving recovery.';

  const longTermExpectation = isMaintenance
    ? 'Steady, protected skin barrier with fewer weather-related dry or oily swings.'
    : isOilyAcne
      ? 'Fewer repeat breakouts, visibly refined pores, and fading post-pimple marks with daily SPF.'
      : 'Stronger moisture barrier, even-looking skin tone, and calmer day-to-day resilience.';

  return {
    headline,
    skinStateSummary,
    keyTriggers: triggers.slice(0, 4),
    timelineExpectation: isMaintenance
      ? 'Weeks 1–2: Balanced hydration and zero heaviness. Weeks 4–8: Consistently clear, protected barrier health.'
      : isOilyAcne
        ? 'Weeks 1–2: Flatter midday shine and calmer pores. Weeks 4–8: Fewer new breakouts and smoother texture.'
        : 'Weeks 1–2: Relief from tightness and flaking. Weeks 4–8: Stronger, more even moisture barrier.',
    snapshotScore,
    snapshotFactors,
    ingredientSafetyChecks,
    twoWeekExpectation,
    longTermExpectation,
    scores,
    amProtocol: enforceProtocolSafety(amProtocol, input, amProtocol),
    pmProtocol: enforceProtocolSafety(pmProtocol, input, pmProtocol),
    timingTips: [
      'Wash with cool or lukewarm water for 25–30 seconds — hot water dries skin fast.',
      shavingFrequency === 'daily'
        ? 'Wait several hours after shaving before applying exfoliating serums.'
        : 'Put moisturizer on slightly damp skin within 60 seconds of washing.',
      'Use two finger-lengths of SPF 50 every morning across face, ears, and neck.'
    ],
    matchedJournalIds: matchedJournalIds.filter((id) => VALID_JOURNAL_IDS.has(id)),
    generatedAt: new Date().toISOString()
  };
}
