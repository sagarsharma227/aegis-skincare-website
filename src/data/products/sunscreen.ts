import { Product } from '../../types';

export const SUNSCREEN: Product[] = [
  {
    id: 'aegis-shield-matte',
    slug: 'shield-matte-spf50-oil-control',
    stepNumber: '03 / SHIELD',
    stepCategory: 'DEFEND',
    name: 'AEGIS SHIELD MATTE SPF 50',
    subtitle: 'Invisible Matte Daily Sunscreen',
    formulaSpec: 'BROAD-SPECTRUM SPF 50 PA++++ + OIL-CONTROL POLYMER MATRIX + 1.0% ECTOIN',
    category: 'spf',
    concerns: ['oil', 'acne', 'sun', 'aging'],
    skinTypes: ['All Skin Types', 'Oily', 'Combination', 'Acne-Prone', 'Beard & Stubble Friendly'],
    subcategory: 'Invisible Matte UV Fluid',
    price: 799,
    originalPrice: 949,
    rating: 5.0,
    reviewCount: 421,
    volume: '50 ml / 1.7 fl. oz.',
    phLevel: 'pH 6.0',
    badges: ['BESTSELLER', 'INVISIBLE MATTE', 'ZERO WHITE CAST'],
    shortDescription: 'Invisible Matte Finish broad-spectrum SPF 50 PA++++ daily fluid engineered with an Oil-Control Polymer Matrix for zero white cast and all-day shine defense.',
    whyItExists: 'Conventional sunscreens melt in humid heat or leave chalky white streaks trapped in beard stubble. AEGIS SHIELD MATTE SPF 50 combines photostable Broad-Spectrum SPF 50 PA++++ UV filters with a breathable Oil-Control Polymer Matrix that absorbs completely transparent with an Invisible Matte Finish.',
    whatItDoes: 'Delivers high-potency Broad-Spectrum SPF 50 PA++++ photoprotection, locks down midday T-zone shine via an Oil-Control Polymer Matrix, and dries with an Invisible Matte Finish and Zero White Cast.',
    benefits: [
      'Invisible Matte Finish with zero chalky residue across deep skin tones, beards, and stubble',
      'Broad-Spectrum SPF 50 PA++++ photoprotection against UVA, UVB, and post-blemish dark marks',
      'Oil-Control Polymer Matrix absorbs excess sebum for up to 8 hours without clogging pores'
    ],
    keyActives: [
      {
        name: 'Broad-Spectrum UV Filter Complex',
        concentration: 'SPF 50 PA++++',
        role: 'Zero White Cast Defense',
        mechanism: 'Photostable next-generation organic UV filters that absorb invisibly across all skin tones and facial hair.'
      },
      {
        name: 'Oil-Control Polymer Matrix & Silica Aerogel',
        concentration: '3.0%',
        role: 'Invisible Matte Finish',
        mechanism: 'Micro-porous polymer network that captures excess surface sebum without drying out the moisture barrier.'
      },
      {
        name: 'Zinc PCA + Ectoin',
        concentration: '1.0% + 1.0%',
        role: 'Sebum & Cellular Defense',
        mechanism: 'Regulates sebaceous hyperactivity while shielding skin cells from urban heat stress and oxidative pollution.'
      }
    ],
    beforeYouBuy: {
      finish: 'Invisible Matte Finish, Zero White Cast',
      fragrance: 'Fragrance-free',
      skinType: 'All skin types, oily, combination, stubble & beard friendly',
      routine: 'AM (Step 03 / Final Step)',
      size: '50 ML',
      expectedUse: 'Approximately 45–60 days'
    },
    howToUseTimeline: [
      {
        stepNumber: '01',
        action: 'SHAKE',
        amountOrTime: '5 seconds',
        instruction: 'Shake bottle gently to suspend the Oil-Control Polymer Matrix.'
      },
      {
        stepNumber: '02',
        action: 'APPLY',
        amountOrTime: '2 finger lengths',
        instruction: 'Apply evenly across forehead, nose, cheeks, ears, and shaved neck 15 minutes before sun exposure.'
      },
      {
        stepNumber: '03',
        action: 'MATTE SET',
        amountOrTime: '15–20 seconds',
        instruction: 'Blends into skin and stubble with an Invisible Matte Finish and Zero White Cast.'
      }
    ],
    compatibility: {
      worksWellWith: ['AEGIS PURIFY', 'AEGIS CLEAR', 'AEGIS HYDRA', 'AEGIS WASH'],
      useCarefullyWith: ['Apply as a standalone top layer rather than mixing into moisturizers'],
      explanation: 'Engineered to set into an Invisible Matte Finish directly over lightweight serums without pilling.'
    },
    comparison: {
      bestFor: 'Zero White Cast daily SPF, shine control, stubble & humid climates',
      keyActive: 'SPF 50 PA++++ + Oil-Control Polymer Matrix + Zinc PCA',
      amUse: true,
      pmUse: false,
      targetSkin: 'All skin types, oily, combination, breakout-prone'
    },
    completeRoutineItemIds: ['aegis-purify', 'aegis-clear', 'aegis-shield-matte'],
    completeRoutineDiscount: 278,
    protocolAM: 'Apply 2 finger lengths evenly over face and neck as the final AM step. Reapply after heavy sweating.',
    protocolPM: 'Not required at night. Cleanse thoroughly with AEGIS PURIFY or AEGIS WASH.',
    whoItsFor: 'Men who want Broad-Spectrum SPF 50 PA++++ protection with an Invisible Matte Finish and Zero White Cast.',
    fullIngredients: 'Aqua, Diethylamino Hydroxybenzoyl Hexyl Benzoate, Ethylhexyl Triazone, Bis-Ethylhexyloxyphenol Methoxyphenyl Triazine, Silica, Acrylates/C10-30 Alkyl Acrylate Crosspolymer (Oil-Control Polymer Matrix), Zinc PCA (1.0%), Ectoin (1.0%), Niacinamide, Camellia Sinensis Leaf Extract, Propanediol, Tocopherol, Phenoxyethanol, Ethylhexylglycerin.',
    faqList: [
      {
        question: 'Will this leave white streaks in my beard or stubble?',
        answer: 'No. AEGIS SHIELD MATTE SPF 50 delivers Zero White Cast and absorbs into an Invisible Matte Finish within 20 seconds.'
      },
      {
        question: 'Does the Oil-Control Polymer Matrix feel dry or chalky?',
        answer: 'No. It selectively binds excess surface shine while Ectoin and Niacinamide keep the underlying barrier comfortable and hydrated.'
      }
    ],
    image: '/aegis-shield-matte.jpg',
    galleryImages: [
      '/aegis-shield-matte.jpg',
      '/aegis-clear-routine.jpg',
      '/aegis-purify.jpg'
    ],
    pairsWith: ['aegis-purify', 'aegis-clear', 'aegis-hydra']
  },
  {
    id: 'aegis-shield-hydrate',
    slug: 'shield-hydrate-spf50-nourishing-sunscreen',
    stepNumber: '04 / DEFEND',
    stepCategory: 'DEFEND',
    name: 'AEGIS SHIELD HYDRATE SPF 50',
    subtitle: 'Hydrating Daily Sunscreen',
    formulaSpec: 'SPF 50+ PA++++ + 2% HYALURONIC + 1.5% PANTHENOL + CERAMIDE NP',
    category: 'spf',
    concerns: ['dehydration', 'sun', 'barrier', 'aging'],
    skinTypes: ['Dry', 'Normal', 'Dehydrated', 'Flaky Skin', 'Post-Shave'],
    subcategory: 'Moisture-Rich Daily Defense Cream-Fluid',
    price: 799,
    originalPrice: 949,
    rating: 4.9,
    reviewCount: 174,
    volume: '50 ml / 1.7 fl. oz.',
    phLevel: 'pH 6.2',
    badges: ['DEEP HYDRATION', 'NO WHITE CAST', 'DEWY SATIN'],
    shortDescription: 'Cushioning, barrier-reinforcing daily sunscreen that replenishes dry, flaky skin while providing maximum broad-spectrum UV protection.',
    whyItExists: 'Many high-SPF sunscreens contain alcohol or chalky drying powders that emphasize facial dry patches and beard dandruff. AEGIS SHIELD HYDRATE combines photostable filters with biomimetic ceramides and multi-molecular hyaluronic acid to deeply moisturize dry skin all day long.',
    whatItDoes: 'Protects against intense UVA/UVB photoaging, quenches dry tightness, reinforces compromised barriers, and leaves a comfortable natural satin finish.',
    benefits: [
      'Multi-weight Hyaluronic Acid and Ceramide NP cushion dry, tight skin with 12-hour hydration',
      'Completely transparent formula leaves zero white cast across dark beard stubble and deep skin tones',
      'Soothes shaving tightness and windburn in dry, air-conditioned, or winter environments'
    ],
    keyActives: [
      {
        name: 'Broad Spectrum UV Complex',
        concentration: 'SPF 50+ / PA++++',
        role: 'Photostable UVA/UVB Protection',
        mechanism: 'Next-generation filters that convert damaging UV photons into harmless heat energy.'
      },
      {
        name: 'Multi-Molecular Hyaluronic Acid',
        concentration: '2.0%',
        role: 'Deep Hydration Magnet',
        mechanism: 'Penetrates stratified epidermal layers to lock in moisture and plump fine dehydration lines.'
      },
      {
        name: 'Panthenol & Ceramide NP',
        concentration: '1.5%',
        role: 'Moisture Barrier Shield',
        mechanism: 'Prevents transepidermal water loss and calms dry, sensitive cheek irritation.'
      }
    ],
    beforeYouBuy: {
      finish: 'Comfortable natural dewy-satin, non-sticky',
      fragrance: 'Fragrance-free',
      skinType: 'Dry, very dry, dehydrated, normal, post-shave skin',
      routine: 'AM (Final Step)',
      size: '50 ML',
      expectedUse: 'Approximately 45–60 days'
    },
    howToUseTimeline: [
      {
        stepNumber: '01',
        action: 'DISPENSE',
        amountOrTime: '2 fingers',
        instruction: 'Dispense two full finger lengths onto hand.'
      },
      {
        stepNumber: '02',
        action: 'SMOOTH',
        amountOrTime: 'Face & Neck',
        instruction: 'Smooth gently across face, shaved neck, and ears 15 minutes before sun exposure.'
      },
      {
        stepNumber: '03',
        action: 'ABSORB',
        amountOrTime: '30 seconds',
        instruction: 'Absorbs into a dewy, conditioned satin touch with zero chalkiness.'
      }
    ],
    compatibility: {
      worksWellWith: ['AEGIS CALM', 'AEGIS REPAIR', 'AEGIS HYDRA'],
      useCarefullyWith: ['None — compatible with all hydrating routines'],
      explanation: 'Can serve as both moisturizer and sunscreen for normal-to-dry skin on busy mornings.'
    },
    comparison: {
      bestFor: 'Dry tight skin, flaky patches, air-conditioned offices, winter sun protection',
      keyActive: 'SPF 50+ + 2% Hyaluronic Acid + Ceramide NP',
      amUse: true,
      pmUse: false,
      targetSkin: 'Dry, normal, dehydrated skin'
    },
    completeRoutineItemIds: ['aegis-calm', 'aegis-repair', 'aegis-shield-hydrate'],
    completeRoutineDiscount: 360,
    protocolAM: 'Apply 2 finger lengths as the final step of your morning skincare protocol.',
    protocolPM: 'Cleanse off before bed with AEGIS CALM or AEGIS WASH.',
    whoItsFor: 'Men whose skin feels tight, dry, or ashy after washing, or who spend long hours in air conditioning.',
    fullIngredients: 'Aqua, Diethylamino Hydroxybenzoyl Hexyl Benzoate, Ethylhexyl Triazone, Glycerin, Sodium Hyaluronate (2.0%), Panthenol (1.5%), Ceramide NP, Squalane, Tocopherol, Carbomer, Phenoxyethanol, Ethylhexylglycerin.',
    faqList: [
      {
        question: 'Can I skip moisturizer if I use this sunscreen?',
        answer: 'Yes! For normal to slightly dry skin, AEGIS SHIELD HYDRATE has enough lipid ceramides and hyaluronic acid to replace a morning moisturizer.'
      },
      {
        question: 'Will this make my face look greasy or sweaty?',
        answer: 'No. It absorbs cleanly into a natural hydrated satin finish, not an oily reflective shine.'
      }
    ],
    image: '/aegis-shield-hydrate.jpg',
    galleryImages: [
      '/aegis-shield-hydrate.jpg',
      '/aegis-hydra.jpg',
      '/aegis-repair.jpg'
    ],
    pairsWith: ['aegis-calm', 'aegis-repair', 'aegis-hydra']
  }
];
