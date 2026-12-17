import { Product } from '../../types';

export const BUNDLES: Product[] = [
  {
    id: 'aegis-starter-bundle',
    slug: 'starter-routine-system',
    stepNumber: 'BUNDLE / 01',
    stepCategory: 'ROUTINE',
    name: 'THE STARTER SYSTEM',
    subtitle: 'Essential 3-Step Daily Protocol',
    formulaSpec: 'WASH (150ml) + HYDRA (50ml) + SHIELD MATTE SPF 50 (50ml)',
    category: 'bundles',
    concerns: ['oil', 'dehydration', 'aging', 'sun'],
    skinTypes: ['All Skin Types', 'Normal', 'Combination'],
    subcategory: 'Complete Routine Bundle',
    price: 1699,
    originalPrice: 1997,
    rating: 5.0,
    reviewCount: 528,
    volume: 'Complete 3-Piece Kit (60-Day Supply)',
    phLevel: 'Physiological pH Matched',
    status: 'best-seller',
    badges: ['SAVE ₹298', 'MOST POPULAR', 'STARTER CHOICE'],
    shortDescription: 'The foundational everyday triad: Cleanse, Repair, and Defend in less than 2 minutes each morning and night.',
    whyItExists: 'Healthy skin doesn’t require a shelf full of confusing products. This 3-step system delivers everything men need for clear, resilient, and protected skin.',
    whatItDoes: 'Gently cleanses away daily grime, restores skin barrier lipids post-shave, and provides invisible matte broad-spectrum SPF 50 PA++++ defense.',
    benefits: [
      'Covers your complete morning (90 sec) and evening (60 sec) routine',
      'Saves ₹298 compared to purchasing items individually',
      'Includes full-size WASH (150ml), HYDRA (50ml), and SHIELD MATTE SPF 50 (50ml)'
    ],
    keyActives: [
      {
        name: 'Step 1: AEGIS WASH',
        concentration: '150 ml',
        role: 'Gentle Cleanse',
        mechanism: 'Apple amino acids preserve barrier pH 5.5.'
      },
      {
        name: 'Step 2: AEGIS HYDRA',
        concentration: '50 ml',
        role: 'Lipid & Hydration Repair',
        mechanism: 'Hyaluronic acid and niacinamide soothe and moisturize.'
      },
      {
        name: 'Step 3: AEGIS SHIELD MATTE SPF 50',
        concentration: '50 ml',
        role: 'Daily Defend',
        mechanism: 'Broad-Spectrum SPF 50 PA++++ Invisible Matte Finish with Zero White Cast.'
      }
    ],
    beforeYouBuy: {
      finish: 'Comfortable Invisible Matte Finish',
      fragrance: '100% Fragrance-free',
      skinType: 'All skin types, beginners, everyday users',
      routine: 'Full AM & PM Protocol',
      size: '150ml + 50ml + 50ml',
      expectedUse: 'Approximately 60–75 days'
    },
    howToUseTimeline: [
      {
        stepNumber: '01',
        action: 'AM / PM CLEANSE',
        amountOrTime: '30 sec',
        instruction: 'Lather AEGIS WASH with water and cleanse thoroughly.'
      },
      {
        stepNumber: '02',
        action: 'REPAIR',
        amountOrTime: '1 pump',
        instruction: 'Apply AEGIS HYDRA to face and neck.'
      },
      {
        stepNumber: '03',
        action: 'AM DEFEND',
        amountOrTime: '2 fingers',
        instruction: 'Apply AEGIS SHIELD MATTE SPF 50 as the morning top layer.'
      }
    ],
    compatibility: {
      worksWellWith: ['Universal compatibility'],
      useCarefullyWith: ['None'],
      explanation: 'Scientifically designed as a unified, synergistic daily system.'
    },
    comparison: {
      bestFor: 'Everyday skin health, post-shave comfort, and daily UV defense',
      keyActive: 'Amino Acids + Hyaluronic + SPF 50 PA++++',
      amUse: true,
      pmUse: true,
      targetSkin: 'All skin types'
    },
    protocolAM: 'WASH (30s) → HYDRA (1 pump) → SHIELD MATTE SPF 50 (2 fingers).',
    protocolPM: 'WASH (30s) → HYDRA (2 pumps across face & neck).',
    whoItsFor: 'Men who want an effortless, high-performance skincare routine with zero confusion.',
    fullIngredients: 'Refer to individual product listings for complete INCI disclosures.',
    faqList: [
      {
        question: 'How long does this kit last?',
        answer: 'Approximately 60 to 75 days of twice-daily recommended usage.'
      }
    ],
    image: '/aegis-starter-bundle.jpg',
    galleryImages: [
      '/aegis-starter-bundle.jpg',
      '/aegis-wash.jpg',
      '/aegis-hydra.jpg',
      '/aegis-shield-matte.jpg'
    ],
    isBundle: true,
    bundleItemIds: ['aegis-wash', 'aegis-hydra', 'aegis-shield-matte']
  },
  {
    id: 'aegis-clear-routine',
    slug: 'clear-routine-bundle',
    stepNumber: 'BUNDLE / 02',
    stepCategory: 'ROUTINE',
    name: 'AEGIS CLEAR ROUTINE',
    subtitle: 'Purify · Clear · Shield Matte Trio',
    formulaSpec: 'PURIFY (150ml) + CLEAR SERUM (30ml) + SHIELD MATTE SPF 50 (50ml)',
    category: 'bundles',
    concerns: ['acne', 'oil', 'redness', 'sun'],
    skinTypes: ['Oily', 'Combination', 'Acne-Prone'],
    subcategory: 'Anti-Acne Routine Bundle',
    price: 1799,
    originalPrice: 2077,
    rating: 4.9,
    reviewCount: 384,
    volume: 'Complete 3-Piece Kit (60-Day Supply)',
    phLevel: 'Physiological pH Matched',
    status: 'best-seller',
    badges: ['SAVE ₹278', 'OIL CONTROL', 'CLINICAL BHA'],
    shortDescription: 'Targeted daily clarifying triad combining Purify, Clear, and AEGIS Shield Matte SPF 50 to decongest pores, balance sebum, and eliminate midday shine.',
    whyItExists: 'Acne and excessive shine require consistent follicular decongestion. This flagship triad pairs Salicylic Acid + Zinc PCA cleansing, 10% Niacinamide + 2% BHA treatment, and an Invisible Matte Finish SPF 50 PA++++ with Zero White Cast.',
    whatItDoes: 'Clears clogged pores, regulates sebum production, and shields skin against UV-induced post-blemish dark marks via an Oil-Control Polymer Matrix.',
    benefits: [
      'Dissolves pore-clogging sebum and prevents blackheads',
      'Balances shiny T-zones without dehydrating skin',
      'Protects acne-prone skin with Zero White Cast and Invisible Matte Finish SPF 50 PA++++'
    ],
    keyActives: [
      {
        name: 'Step 1: AEGIS PURIFY',
        concentration: '150 ml',
        role: 'Purifying Cleanse',
        mechanism: '1.5% Salicylic Acid + 1.0% Zinc PCA at pH 5.0 lift surface grease.'
      },
      {
        name: 'Step 2: AEGIS CLEAR',
        concentration: '30 ml',
        role: 'Pore Decongestion',
        mechanism: '2% BHA + 10% Niacinamide + 1% Zinc PCA.'
      },
      {
        name: 'Step 3: AEGIS SHIELD MATTE SPF 50',
        concentration: '50 ml',
        role: 'Invisible Matte Defend',
        mechanism: 'Broad-Spectrum SPF 50 PA++++ with Oil-Control Polymer Matrix & Zero White Cast.'
      }
    ],
    beforeYouBuy: {
      finish: 'Invisible Matte Finish throughout the day',
      fragrance: '100% Fragrance-free',
      skinType: 'Oily, congested, acne-prone skin',
      routine: 'Full AM & PM Daily Protocol',
      size: '150ml + 30ml + 50ml',
      expectedUse: 'Approximately 60 days'
    },
    howToUseTimeline: [
      {
        stepNumber: '01',
        action: 'AM PURIFY',
        amountOrTime: '30 sec',
        instruction: 'Wash with AEGIS PURIFY and pat dry.'
      },
      {
        stepNumber: '02',
        action: 'AM CLEAR',
        amountOrTime: '2 drops',
        instruction: 'Press 2 drops of AEGIS CLEAR into oily zones.'
      },
      {
        stepNumber: '03',
        action: 'AM SHIELD MATTE',
        amountOrTime: '2 fingers',
        instruction: 'Seal with AEGIS SHIELD MATTE SPF 50 for Invisible Matte protection.'
      }
    ],
    compatibility: {
      worksWellWith: ['Synergistic acne defense'],
      useCarefullyWith: ['Physical scrub brushes'],
      explanation: 'Formulated to clear skin gently without barrier peeling.'
    },
    comparison: {
      bestFor: 'Oily shine, blackheads, breakouts, clogged pores',
      keyActive: '1.5% BHA Cleanse + 10% Niacinamide/2% BHA + SPF 50 PA++++',
      amUse: true,
      pmUse: true,
      targetSkin: 'Oily, combination, breakout-prone'
    },
    protocolAM: 'PURIFY (30s) → CLEAR (2 drops) → SHIELD MATTE SPF 50 (2 finger lengths).',
    protocolPM: 'PURIFY (30s) → CLEAR (3 drops across face).',
    whoItsFor: 'Men dealing with forehead shine, clogged nose pores, or regular breakouts.',
    fullIngredients: 'Refer to individual product listings for complete INCI disclosures.',
    faqList: [
      {
        question: 'Will this dry out my cheeks?',
        answer: 'No. AEGIS CLEAR is balanced with 10% niacinamide and hyaluronic acid to preserve moisture while AEGIS SHIELD MATTE controls only excess surface oil.'
      }
    ],
    image: '/aegis-clear-routine.jpg',
    galleryImages: [
      '/aegis-clear-routine.jpg',
      '/aegis-purify.jpg',
      '/aegis-clear.jpg',
      '/aegis-shield-matte.jpg'
    ],
    isBundle: true,
    bundleItemIds: ['aegis-purify', 'aegis-clear', 'aegis-shield-matte']
  },
  {
    id: 'aegis-even-routine',
    slug: 'even-routine-bundle',
    stepNumber: 'BUNDLE / 03',
    stepCategory: 'ROUTINE',
    name: 'AEGIS EVEN ROUTINE',
    subtitle: 'Tone & Texture Resurfacing System',
    formulaSpec: 'WASH (150ml) + EVEN SERUM (30ml) + SHIELD MATTE SPF 50 (50ml)',
    category: 'bundles',
    concerns: ['dark-spots', 'aging', 'sun', 'texture'],
    skinTypes: ['All Skin Types', 'Hyperpigmentation', 'Sun Damage'],
    subcategory: 'Tone Correcting Bundle',
    price: 1799,
    originalPrice: 2097,
    rating: 4.9,
    reviewCount: 226,
    volume: 'Complete 3-Piece Kit (60-Day Supply)',
    phLevel: 'Physiological pH Matched',
    status: 'best-seller',
    badges: ['SAVE ₹298', 'RESURFACES TEXTURE'],
    shortDescription: 'Clinical tone-correcting system designed to fade persistent marks and rough bumps while preventing new discoloration.',
    whyItExists: 'Post-blemish marks and uneven texture require active azelaic science combined with strict broad-spectrum UV protection.',
    whatItDoes: 'Fades stubborn marks, evens out blotchy skin tone, and locks in Broad-Spectrum SPF 50 PA++++ photoprotection.',
    benefits: [
      'Potassium Azeloyl Diglycinate and Niacinamide fade marks and smooth bumps',
      'AEGIS SHIELD MATTE SPF 50 prevents UV rays from re-darkening existing spots',
      'Improves overall facial clarity and radiance with Zero White Cast'
    ],
    keyActives: [
      {
        name: 'Step 1: AEGIS WASH',
        concentration: '150 ml',
        role: 'Cleanse & Prep',
        mechanism: 'Apple amino acids optimize active absorption.'
      },
      {
        name: 'Step 2: AEGIS EVEN',
        concentration: '30 ml',
        role: 'Tone & Texture Resurfacing',
        mechanism: '10% Potassium Azeloyl Diglycinate + 3% Niacinamide + Centella.'
      },
      {
        name: 'Step 3: AEGIS SHIELD MATTE SPF 50',
        concentration: '50 ml',
        role: 'Photoprotection',
        mechanism: 'Broad-Spectrum SPF 50 PA++++ blocks UV pigment reactivation cleanly.'
      }
    ],
    beforeYouBuy: {
      finish: 'Invisible Matte Finish',
      fragrance: '100% Fragrance-free',
      skinType: 'All skin types, dark spots, sun discoloration',
      routine: 'Full AM & PM Tone Protocol',
      size: '150ml + 30ml + 50ml',
      expectedUse: 'Approximately 60 days'
    },
    howToUseTimeline: [
      {
        stepNumber: '01',
        action: 'AM CLEANSE',
        amountOrTime: '30 sec',
        instruction: 'Wash with AEGIS WASH and pat dry.'
      },
      {
        stepNumber: '02',
        action: 'AM RESURFACE',
        amountOrTime: '2–3 drops',
        instruction: 'Press AEGIS EVEN into uneven areas and face.'
      },
      {
        stepNumber: '03',
        action: 'AM PROTECT',
        amountOrTime: '2 fingers',
        instruction: 'Apply AEGIS SHIELD MATTE SPF 50 diligently every morning.'
      }
    ],
    compatibility: {
      worksWellWith: ['Synergistic clarifying protocol'],
      useCarefullyWith: ['Never skip sunscreen when using active serums'],
      explanation: 'Sun protection is essential to prevent rebound pigmentation.'
    },
    comparison: {
      bestFor: 'Dark marks, texture roughness, blotchy tone, dull complexion',
      keyActive: 'Amino Acids + Azelaic Derivative (PAD) + SPF 50 PA++++',
      amUse: true,
      pmUse: true,
      targetSkin: 'All types with hyperpigmentation'
    },
    protocolAM: 'WASH (30s) → EVEN (2 drops) → SHIELD MATTE SPF 50 (2 fingers).',
    protocolPM: 'WASH (30s) → EVEN (3 drops across face & dark spots).',
    whoItsFor: 'Men with dark marks left behind after pimples heal or rough skin bumps.',
    fullIngredients: 'Refer to individual product listings for complete INCI disclosures.',
    faqList: [
      {
        question: 'How long until I see dark spots fade?',
        answer: 'Visible lightening typically begins in 4 to 6 weeks of daily twice-a-day application paired with consistent SPF 50 PA++++.'
      }
    ],
    image: '/aegis-even-routine.jpg',
    galleryImages: [
      '/aegis-even-routine.jpg',
      '/aegis-wash.jpg',
      '/aegis-even.jpg',
      '/aegis-shield-matte.jpg'
    ],
    isBundle: true,
    bundleItemIds: ['aegis-wash', 'aegis-even', 'aegis-shield-matte']
  }
];
