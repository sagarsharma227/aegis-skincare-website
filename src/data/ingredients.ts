import { IngredientInfo } from '../types';

export const INGREDIENTS_DATA: IngredientInfo[] = [
  {
    id: 'niacinamide',
    name: 'Niacinamide (Vitamin B3)',
    category: 'Barrier & Tone Support',
    whatItDoes: 'Helps balance surface sebum production, strengthens the skin moisture barrier, and visibly fades post-acne marks and uneven skin tone.',
    bestFor: 'Oily T-zones, enlarged pores, dark marks, and barrier maintenance.',
    howToUse: 'Suitable for daily morning and evening application. Pairs seamlessly with salicylic acid, hyaluronic acid, and zinc PCA.',
    scientificInsight: 'Niacinamide acts as an essential precursor to cellular co-enzymes (NAD/NADP), aiding natural ceramide biosynthesis and down-regulating transfer of melanosomes to keratinocytes.',
    matchedProducts: ['aegis-clear', 'aegis-even', 'aegis-hydra', 'aegis-shield-matte']
  },
  {
    id: 'zinc-pca',
    name: 'Zinc PCA (1.0%)',
    category: 'Purifying & Calming Mineral',
    whatItDoes: 'Helps regulate surface sebum levels while calming inflammation, inhibiting acne-causing microbes, and supporting a balanced skin microbiome.',
    bestFor: 'Excess shine, breakout-prone skin, enlarged pores, and post-shave bumps.',
    howToUse: 'Combined with niacinamide and BHA in lightweight water-based serums for daily morning or evening use.',
    scientificInsight: 'PCA (Pyrrolidone Carboxylic Acid) is an endogenous component of natural moisturizing factors (NMF), enhancing the dermal bioavailability of elemental zinc while maintaining skin hydration.',
    matchedProducts: ['aegis-clear', 'aegis-purify']
  },
  {
    id: 'salicylic-acid',
    name: 'Salicylic Acid (BHA)',
    category: 'Oil-Soluble Pore Cleanser',
    whatItDoes: 'An oil-soluble beta-hydroxy acid that gets inside pores to loosen trapped oil, dead skin cells, and daily buildup.',
    bestFor: 'Blackheads, clogged pores, breakouts, body acne, and razor bumps.',
    howToUse: 'Apply 2-3 drops after cleansing. Can be used daily or 3-4 times a week depending on skin tolerance and formulation strength.',
    scientificInsight: 'Because salicylic acid dissolves in oil, it clears the buildup inside clogged pores without harsh physical scrubbing.',
    matchedProducts: ['aegis-wash', 'aegis-purify', 'aegis-clear', 'aegis-body-wash']
  },
  {
    id: 'hyaluronic-acid',
    name: 'Multi-Weight Hyaluronic Acid',
    category: 'Multi-Depth Hydration',
    whatItDoes: 'Pulls water into the upper and deeper surface layers of skin for smooth, plump, non-sticky hydration.',
    bestFor: 'Dehydration, dullness, tight skin after showers, and under-eye fatigue.',
    howToUse: 'Apply to freshly cleansed, slightly damp skin before moisturizers or sunscreen.',
    scientificInsight: 'Pairs larger molecules that hold moisture on the surface with smaller molecules that sink into the top layer of skin for lasting hydration.',
    matchedProducts: ['aegis-hydra', 'aegis-eye', 'aegis-repair']
  },
  {
    id: 'ceramides',
    name: '3:1:1 Biomimetic Ceramides (NP, AP, EOP)',
    category: 'Barrier Repair Lipids',
    whatItDoes: 'Refills your skin’s natural protective fats to stop water loss and speed up recovery from shaving and dry weather.',
    bestFor: 'Dryness, post-shave sensitivity, tightness, flaking, and irritated skin barriers.',
    howToUse: 'Apply as a fluid moisturizer after serums or directly post-shave to soothe and rebuild.',
    scientificInsight: 'Healthy skin’s outer barrier is made of ceramides, cholesterol, and fatty acids in roughly a 3:1:1 ratio — matching that mix helps rebuild comfort faster.',
    matchedProducts: ['aegis-calm', 'aegis-repair', 'aegis-recover', 'aegis-body-lotion']
  },
  {
    id: 'panthenol',
    name: 'Panthenol (Pro-Vitamin B5)',
    category: 'Soothing & Hydrating Agent',
    whatItDoes: 'Sinks into skin to calm irritation, support recovery, and keep skin feeling soft and flexible.',
    bestFor: 'Razor burn, stinging, post-sun redness, chapped lips, and dry irritated skin.',
    howToUse: 'Formulated in cleansers, recovery serums, and daily moisturizers for continuous all-day calming.',
    scientificInsight: 'Pro-Vitamin B5 supports healthy skin recovery while helping strengthen the outer moisture barrier and visibly calm redness.',
    matchedProducts: ['aegis-wash', 'aegis-calm', 'aegis-after', 'aegis-repair']
  },
  {
    id: 'alpha-arbutin',
    name: 'Alpha Arbutin (2.0%)',
    category: 'Targeted Pigment Balancer',
    whatItDoes: 'Safely and visibly reduces hyperpigmentation, dark post-acne blemishes, and sun spots without irritating sensitive or deeper melanin-rich skin.',
    bestFor: 'Post-blemish dark marks (PIH), sun discoloration, and uneven skin tone.',
    howToUse: 'Apply 2-3 drops morning and evening before moisturizer, followed by SPF 50 during daytime.',
    scientificInsight: 'Alpha Arbutin is a glycosylated hydroquinone derivative that competitively inhibits tyrosinase activity without cytotoxic effects on melanocytes, offering a safe, stable depigmenting action.',
    matchedProducts: ['aegis-even']
  },
  {
    id: 'tranexamic-acid',
    name: 'Tranexamic Acid (3.0%)',
    category: 'Advanced Tone Clarifier',
    whatItDoes: 'Blocks the inflammatory pathway that triggers melanocyte hyperactivation following breakouts, UV exposure, or shaving friction.',
    bestFor: 'Stubborn dark patches, persistent post-acne discoloration, and post-inflammatory pigmentation.',
    howToUse: 'Pairs synergistically with Niacinamide and Alpha Arbutin for comprehensive tone correction.',
    scientificInsight: 'Tranexamic acid inhibits the plasminogen/plasmin pathway, preventing the release of intracellular inflammatory arachidonic acid and prostaglandins that over-stimulate melanin synthesis.',
    matchedProducts: ['aegis-even']
  },
  {
    id: 'squalane',
    name: 'Plant-Derived Squalane (100% Olive/Sugarcane)',
    category: 'Biocompatible Emollient',
    whatItDoes: 'Mimics the skin’s natural sebum components to lock in moisture without clogging pores or leaving an oily film.',
    bestFor: 'Dehydrated, barrier-compromised skin, rough patches, and dry lips.',
    howToUse: 'Formulated directly into fluid moisturizers and lip balms for weightless sealing.',
    scientificInsight: 'Squalane is the fully hydrogenated, non-comedogenic, oxidation-stable form of squalene—a lipid that makes up approximately 13% of healthy human sebum.',
    matchedProducts: ['aegis-recover', 'aegis-hydra']
  },
  {
    id: 'peptides',
    name: 'Multi-Peptide Matrix (Matrixyl 3000 + Copper Peptides)',
    category: 'Structural Signaling Molecules',
    whatItDoes: 'Signals dermal fibroblasts to produce collagen, elastin, and hyaluronic acid, improving firmness and reducing under-eye fatigue and fine lines.',
    bestFor: 'Under-eye puffiness, sleep-deprived skin, expression lines, and loss of skin elasticity.',
    howToUse: 'Apply nightly or around the orbital eye area morning and evening.',
    scientificInsight: 'Synthetic signal peptides (matrikines) bind to cell surface receptors to activate extracellular matrix renewal pathways, counteracting dermal degradation caused by UV exposure and chronological stress.',
    matchedProducts: ['aegis-recover', 'aegis-eye']
  },
  {
    id: 'beta-glucan',
    name: 'Oat Beta-Glucan',
    category: 'Deep Soothing Polysaccharide',
    whatItDoes: 'Provides 20% more moisture retention than hyaluronic acid at comparable concentrations while dramatically reducing skin stinging and itching.',
    bestFor: 'Reactive skin, razor irritation, extreme dryness, and environmental wind-burn.',
    howToUse: 'Applied in barrier recovery serums and gentle morning/evening lotions.',
    scientificInsight: 'Made from soothing oats, beta-glucan reaches into the skin’s moisture barrier to calm irritation and support faster surface recovery.',
    matchedProducts: ['aegis-calm', 'aegis-repair']
  },
  {
    id: 'apple-amino-acids',
    name: 'Apple Amino Acid Surfactants',
    category: 'Gentle Low-Foam Cleansing',
    whatItDoes: 'Gently cleanses skin and beard stubble by lifting dirt and oil without damaging skin proteins or stripping natural oils.',
    bestFor: 'All skin types, especially skin that feels tight, itchy, or stripped after conventional soap.',
    howToUse: 'Used as the primary cleansing surfactant in AEGIS WASH at skin-friendly pH 5.5.',
    scientificInsight: 'Made from gentle amino acids, these cleansers protect your skin’s natural pH balance and avoid the harsh moisture stripping caused by sulfates (SLS/SLES).',
    matchedProducts: ['aegis-wash', 'aegis-purify']
  },
  {
    id: 'ectoin',
    name: 'Ectoin (1.0%)',
    category: 'Everyday Environmental Shield',
    whatItDoes: 'A natural protective molecule that helps shield skin from daily stress, heat, city pollution, and screen light.',
    bestFor: 'Daily outdoor commuting, screen exposure, and urban defense.',
    howToUse: 'Included in daily sunscreen formulas for all-day sun and city defense.',
    scientificInsight: 'Originally found in microbes surviving harsh desert climates, ectoin forms a calming moisture shield around skin cells.',
    matchedProducts: ['aegis-shield-matte']
  },
  {
    id: 'caffeine',
    name: 'Caffeine (2.0%) + Green Tea EGCG',
    category: 'Micro-Circulation & De-Puffing',
    whatItDoes: 'Constricts delicate micro-capillaries around the eyes, accelerating lymphatic drainage to visibly reduce puffiness and dark vascular circles.',
    bestFor: 'Late-night fatigue, under-eye bags, and morning puffiness.',
    howToUse: 'Gently tap 1 small drop around the orbital bone morning and evening.',
    scientificInsight: 'Caffeine acts as a phosphodiesterase inhibitor, stimulating intracellular lipolysis and vasoconstriction in periorbital tissue.',
    matchedProducts: ['aegis-eye']
  }
];
