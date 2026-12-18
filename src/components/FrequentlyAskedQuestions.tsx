import React, { useState, useMemo } from 'react';
import { ChevronDown, HelpCircle, Sparkles, BookOpen, ShieldCheck, Search } from 'lucide-react';
import { NavView } from '../types';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';

interface FAQItem {
  id: string;
  category: 'routines' | 'ingredients' | 'shaving' | 'results';
  categoryLabel: string;
  question: string;
  shortAnswer: string;
  detailedAnswer: string[];
  keyActives?: string[];
  protocolTip?: string;
}

const EDITORIAL_EASE = [0.16, 1, 0.3, 1] as const;

const FAQ_ITEMS: FAQItem[] = [
  {
    id: 'faq-3-minute-routine',
    category: 'routines',
    categoryLabel: 'ROUTINES & PROTOCOLS',
    question: 'How does a 3-minute morning routine actually protect against environmental damage?',
    shortAnswer: 'By following a physiological sequence: non-stripping cleanse, weightless hydration, and broad-spectrum photoprotection.',
    detailedAnswer: [
      'Male facial skin faces three primary daily stressors: excess sebum flux, urban particulate accumulation, and uninterrupted UVA radiation that penetrates both cloud cover and architectural glass.',
      'Our 3-minute protocol focuses strictly on non-negotiable dermal physiology: Step 01 (PURIFY / WASH) clears overnight oxidized lipids without disrupting the acid mantle; Step 02 (CLEAR) delivers active niacinamide and BHA to regulate pores; Step 03 (AEGIS SHIELD MATTE SPF 50) forms a breathable Invisible Matte Finish barrier with Zero White Cast and an Oil-Control Polymer Matrix.',
      'Clinical studies show that 100% daily compliance with a streamlined 3-step regimen achieves superior barrier recovery compared to elaborate 8-step routines.'
    ],
    keyActives: ['1.5% Salicylic Acid', '10% Niacinamide', 'Zinc PCA', 'Oil-Control Polymer Matrix'],
    protocolTip: 'AM Sequence: 30s Purify → 20s Clear Serum → 30s Shield Matte SPF 50.'
  },
  {
    id: 'faq-layering-clear-repair',
    category: 'routines',
    categoryLabel: 'ROUTINES & PROTOCOLS',
    question: 'When should I apply active serums like BHA (AEGIS CLEAR) or Ceramides (AEGIS REPAIR)?',
    shortAnswer: 'Apply serums directly after cleansing onto clean skin, prior to heavier moisturizers or daytime sunscreen.',
    detailedAnswer: [
      'Active serums possess smaller molecular profiles designed for rapid trans-epidermal penetration. If applied over a heavy moisturizer or sunscreen, their penetration coefficient drops by over 70%.',
      'For AEGIS CLEAR (2% BHA + 10% Niacinamide): Dispense 2–3 drops onto clean, dry skin. Allow 20 seconds for the oil-soluble salicylic acid to enter the follicular infundibulum before locking in with AEGIS SHIELD MATTE SPF 50.',
      'For AEGIS REPAIR (3:1:1 Ceramides + Madecassoside): Apply whenever skin feels tight, sensitized, or immediately following shaving.'
    ],
    keyActives: ['2.0% Salicylic Acid', '10.0% Niacinamide', '3:1:1 Ceramides', 'Madecassoside'],
    protocolTip: 'Rule of thumb: Layer from thinnest liquid consistency to densest emulsion.'
  },
  {
    id: 'faq-sunscreen-indoor-beards',
    category: 'routines',
    categoryLabel: 'ROUTINES & PROTOCOLS',
    question: 'Why is daily broad-spectrum SPF 50 necessary even indoors or if I have a beard?',
    shortAnswer: 'UVA photons penetrate architectural glass and clouds year-round, while facial stubble provides negligible UV defense (UPF 1.5–3).',
    detailedAnswer: [
      'While UVB rays (which cause painful sunburns) are blocked by standard window glass, UVA rays (320–400 nm) account for 95% of ultraviolet radiation and penetrate deep into the reticular dermis uninterrupted.',
      'Spectrophotometric studies reveal that trimmed facial hair and 5 o\'clock shadows offer an average Ultraviolet Protection Factor of only UPF 1.5 to 3.0—far below the dermatological minimum of UPF 30–50.',
      'AEGIS SHIELD MATTE SPF 50 delivers Broad-Spectrum SPF 50 PA++++ protection powered by an Oil-Control Polymer Matrix and transparent organic hybrid filters (Tinosorb S, Uvinul A Plus), drying down to an Invisible Matte Finish within 20 seconds with Zero White Cast in beard hair.'
    ],
    keyActives: ['Broad-Spectrum SPF 50 PA++++', 'Oil-Control Polymer Matrix', 'Zinc PCA', 'Ectoin 1.0%'],
    protocolTip: 'Apply 2 finger-lengths evenly across face, ears, and exposed neck 15 minutes before stepping outdoors.'
  },
  {
    id: 'faq-shaving-skincare-routine',
    category: 'shaving',
    categoryLabel: 'SHAVING & BARRIER CARE',
    question: 'How should I adapt my skincare routine on days when I shave with a razor?',
    shortAnswer: 'Avoid aggressive exfoliants immediately post-shave; prioritize physiological pH restoration and lipid replenishment.',
    detailedAnswer: [
      'A multi-blade razor stroke removes up to 2–3 superficial layers of anucleated corneocytes alongside the facial hair, causing an immediate 35–50% spike in transepidermal water loss (TEWL) and microscopic surface fissures.',
      'Never apply high-proof alcohol aftershaves, which coagulate native barrier proteins and spark neurogenic stinging.',
      'On shave days: Cleanse gently with lukewarm water and AEGIS CALM or WASH. Pat dry gently—never rub—and calm with AEGIS AFTER or AEGIS REPAIR before finishing with daytime SPF.'
    ],
    keyActives: ['Panthenol (Pro-Vitamin B5)', 'Ectoin', 'Centella Asiatica', 'Phytosphingosine'],
    protocolTip: 'Give freshly wet-shaved skin calming lipid hydration before strong clarifying exfoliants.'
  },
  {
    id: 'faq-niacinamide-bha-combination',
    category: 'ingredients',
    categoryLabel: 'ACTIVE INGREDIENTS',
    question: 'Can I use Niacinamide together with Salicylic Acid (BHA) without causing irritation?',
    shortAnswer: 'Yes, they are highly synergistic when properly formulated at stabilized dermal pH ranges.',
    detailedAnswer: [
      'Niacinamide (Vitamin B3) and Salicylic Acid (BHA) target complementary biological pathways of follicular congestion: BHA is lipophilic, meaning it cuts through surface sebum to dissolve sticky dead cells inside the pore lining.',
      'Niacinamide works at the sebocyte level to moderate baseline lipid synthesis, while concurrently stimulating natural ceramide production to soothe redness.',
      'In AEGIS CLEAR, both actives are co-formulated at an optimal bio-compatible pH of 4.0–4.2 alongside 1.0% Zinc PCA and Centella Asiatica.'
    ],
    keyActives: ['Salicylic Acid (BHA)', 'Niacinamide (Vitamin B3)', 'Zinc PCA'],
    protocolTip: 'Suitable for daily AM and PM use. Start 3 times per week if you have reactive or easily flushed skin.'
  },
  {
    id: 'faq-timeline-results',
    category: 'results',
    categoryLabel: 'RESULTS & TIMELINES',
    question: 'How quickly should I expect to see improvements in oil control, redness, and texture?',
    shortAnswer: 'Surface comfort and shine reduction occur within 3–7 days; cellular barrier renewal and texture refinement manifest across 4–6 weeks.',
    detailedAnswer: [
      'Days 1–7 (Immediate Comfort): The elimination of harsh foaming sulfates and high-proof alcohol aftershaves immediately halts post-wash tightness. Sebum-absorbing silica and Zinc PCA balance midday forehead glare.',
      'Weeks 2–4 (Follicular Clearance): Lipophilic salicylic acid and niacinamide clear persistent follicular micro-plugs, visibly diminishing blackheads.',
      'Weeks 6–8 (Structural Renewal): At the 28–40 day full epidermal turnover cycle, baseline transepidermal water loss stabilizes and texture feels resilient and refined.'
    ],
    keyActives: ['Zinc PCA', '2% Salicylic Acid', '3:1:1 Ceramides', 'Tinosorb S'],
    protocolTip: 'Consistency is the primary determinant of dermatological outcomes.'
  },
  {
    id: 'faq-shave-acid-timing',
    category: 'shaving',
    categoryLabel: 'SHAVING & BARRIER CARE',
    question: 'Should I use BHA or clarifying serums right after wet shaving or trimming?',
    shortAnswer: 'Skip acidic actives like Salicylic Acid immediately over freshly shaved skin; soothe the barrier first and use clarifying serums later in the evening.',
    detailedAnswer: [
      'Even a clean, sharp razor creates microscopic breaks along the stratum corneum and hair follicles. Applying low-pH acids or concentrated niacinamide directly onto those micro-abrasions can trigger stinging and temporary flushing.',
      'Immediately after rinsing with cool water, calm inflammation with AEGIS AFTER (1.0% Bisabolol + 3.0% Panthenol + Centella Asiatica) to accelerate recovery without greasy oils.',
      'Reserve AEGIS CLEAR (2.0% BHA) for your evening wash-and-treat routine or on non-shave mornings so oil glands stay clear without stinging fresh razor passes.'
    ],
    keyActives: ['1.0% Bisabolol', '3.0% Panthenol', 'Centella Asiatica', '2.0% Salicylic Acid'],
    protocolTip: 'Morning shave = Soothing emulsion + SPF 50; Evening = Clarifying BHA serum.'
  },
  {
    id: 'faq-ph-balanced-cleanser',
    category: 'ingredients',
    categoryLabel: 'ACTIVE INGREDIENTS',
    question: 'Why does a cleanser’s pH (5.0–5.5) matter more than getting a squeaky-clean feel?',
    shortAnswer: 'Alkaline bar soaps (pH 9–10) swell skin proteins and strip protective lipids, whereas physiological pH 5.0–5.5 washes clean dirt without causing tightness or rebound oil.',
    detailedAnswer: [
      'Healthy male facial skin naturally sits at an acidic mantle pH between 4.8 and 5.5, which keeps antimicrobial peptides active and ceramide lipids neatly organized.',
      'Traditional bar soaps and high-foam sulfate gels often push skin alkalinity above pH 9. That harsh wash strips away moisture and prompts oil glands to rebound with double the midday grease.',
      'AEGIS WASH (pH 5.5 with 15% Apple Amino Acids) and AEGIS PURIFY (pH 5.0 with 1.5% BHA + 1.0% Zinc PCA) dissolve sweat, SPF, and excess sebum while preserving natural skin resilience.'
    ],
    keyActives: ['15% Apple Amino Acids', '1.5% Salicylic Acid', '1.0% Zinc PCA'],
    protocolTip: 'Skin should feel calm and flexible—never tight or squeaky—thirty seconds after rinsing.'
  }
];

interface FrequentlyAskedQuestionsProps {
  setCurrentView?: (view: NavView) => void;
  onOpenConsultation?: () => void;
}

export const FrequentlyAskedQuestions: React.FC<FrequentlyAskedQuestionsProps> = ({
  setCurrentView,
}) => {
  const prefersReducedMotion = !!useReducedMotion();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const categories = [
    { id: 'all', label: 'ALL QUESTIONS' },
    { id: 'routines', label: 'ROUTINES & PROTOCOLS' },
    { id: 'shaving', label: 'SHAVING & BARRIER' },
    { id: 'ingredients', label: 'ACTIVE INGREDIENTS' },
    { id: 'results', label: 'RESULTS & TIMELINE' }
  ];

  const filteredFaqs = useMemo(() => {
    return FAQ_ITEMS.filter((item) => {
      const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.shortAnswer.toLowerCase().includes(q) ||
        item.detailedAnswer.some((p) => p.toLowerCase().includes(q)) ||
        (item.keyActives && item.keyActives.some((k) => k.toLowerCase().includes(q)));

      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  const toggleFAQ = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      id="aegis-home-faq"
      className="py-20 lg:py-24 border-b border-[#9E9788] bg-transparent text-left relative overflow-hidden"
    >

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.3, ease: EDITORIAL_EASE }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6"
        >
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-[10px] font-mono-spec tracking-[0.2em] uppercase text-[#3A4A2E] font-semibold">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>FAQ · DIRECT ANSWERS</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif-editorial font-normal text-[#121413] leading-[1.15] tracking-tight">
              FAQ
            </h2>
            <p className="text-sm sm:text-base text-[#2D332E] leading-relaxed">
              Straightforward, grounded clarifications on active ingredient percentages, layering order, and daily shave care.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-mono-spec">
            {setCurrentView && (
              <button
                id="faq-action-journal"
                type="button"
                onClick={() => setCurrentView('journal')}
                className="px-4 py-2.5 bg-[#F7F5F0] hover:bg-[#E2DCD0] border border-[#9E9788] hover:border-[#3A4A2E] rounded-[3px] text-[#121413] font-medium inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#3A4A2E]" />
                <span>Read The Journal</span>
              </button>
            )}
            {setCurrentView && (
              <button
                id="faq-action-quiz"
                type="button"
                onClick={() => setCurrentView('skin-analysis')}
                className="btn-liquid-olive px-4 py-2.5 bg-[#3A4A2E] hover:bg-[#2B3821] text-[#F7F5F0] rounded-[3px] font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#F7F5F0]" />
                <span>Skin Analysis</span>
              </button>
            )}
          </div>
        </motion.div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#9E9788]">
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat.id}
                id={`faq-cat-${cat.id}`}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3.5 py-1.5 rounded-[3px] text-xs font-mono-spec uppercase tracking-wider transition-colors whitespace-nowrap cursor-pointer border ${
                  selectedCategory === cat.id
                    ? 'bg-[#3A4A2E] text-[#F7F5F0] font-semibold border-[#3A4A2E]'
                    : 'bg-[#F7F5F0] hover:bg-[#E2DCD0] text-[#2D332E] hover:text-[#121413] border-[#9E9788]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#3A4A2E]" />
            <input
              id="faq-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search active, routine, or step..."
              className="w-full pl-9 pr-3 py-2 bg-[#F7F5F0] border border-[#9E9788] rounded-[3px] text-xs text-[#121413] placeholder-[#383E39] focus:outline-none focus:border-[#3A4A2E] transition-colors font-mono-spec"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-[#3A4A2E] hover:text-[#121413] cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <div className="space-y-4">
          {filteredFaqs.length === 0 ? (
            <div className="py-12 px-6 text-center border border-dashed border-[#9E9788] rounded-[4px] bg-[#F7F5F0] space-y-3">
              <HelpCircle className="w-8 h-8 text-[#3A4A2E] mx-auto opacity-80" />
              <p className="text-sm font-serif-editorial text-[#121413]">
                No matching inquiries found for "{searchQuery}".
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                }}
                className="text-xs font-mono-spec text-[#3A4A2E] font-bold uppercase underline underline-offset-4 hover:text-[#121413] cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            filteredFaqs.map((faq, index) => {
              const isOpen = expandedId === faq.id;

              return (
                <motion.div
                  key={faq.id}
                  id={`faq-item-${faq.id}`}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.28,
                    delay: prefersReducedMotion ? 0 : (index % 5) * 0.04,
                    ease: EDITORIAL_EASE
                  }}
                  className={`border transition-colors duration-200 rounded-[4px] overflow-hidden ${
                    isOpen
                      ? 'border-[#3A4A2E] bg-[#F7F5F0] shadow-[0_14px_30px_-20px_rgba(18,20,19,0.22)]'
                      : 'border-[#9E9788] bg-[#F7F5F0] hover:border-[#3A4A2E]'
                  }`}
                >
                  <button
                    id={`faq-toggle-${faq.id}`}
                    type="button"
                    onClick={() => toggleFAQ(faq.id)}
                    aria-expanded={isOpen}
                    className="w-full px-5 sm:px-6 py-5 flex items-start justify-between gap-4 text-left cursor-pointer"
                  >
                    <span className="space-y-1.5 flex-1 pr-2 block">
                      <span className="flex items-center gap-2 text-[10px] font-mono-spec uppercase text-[#3A4A2E] font-semibold tracking-wider">
                        <span>{faq.categoryLabel}</span>
                        <span className="text-[#8E8879]">·</span>
                        <span className="text-[#2D332E] tabular-nums">Q{String(index + 1).padStart(2, '0')}</span>
                      </span>
                      <span className="block text-base sm:text-lg font-serif-editorial text-[#121413] font-normal leading-snug">
                        {faq.question}
                      </span>
                      {!isOpen && (
                        <span className="block text-xs text-[#2D332E] pt-0.5 leading-relaxed">
                          {faq.shortAnswer}
                        </span>
                      )}
                    </span>
                    <span
                      className={`p-1.5 rounded-[3px] transition-transform duration-200 mt-1 shrink-0 border inline-flex items-center justify-center ${
                        isOpen
                          ? 'rotate-180 bg-[#3A4A2E] border-[#3A4A2E] text-[#F7F5F0]'
                          : 'bg-[#EAE5D9] border-[#9E9788] text-[#121413]'
                      }`}
                    >
                      <ChevronDown className="w-4 h-4" />
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={`faq-answer-${faq.id}`}
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: prefersReducedMotion ? 0 : 0.24, ease: EDITORIAL_EASE }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 sm:px-6 pb-6 pt-3 border-t border-[#9E9788] space-y-4">
                          <div className="p-3.5 bg-[#EAE5D9] border border-[#9E9788] rounded-[3px] text-xs text-[#121413] font-normal leading-relaxed">
                            <strong className="font-mono-spec uppercase text-[10px] text-[#3A4A2E] block mb-1 tracking-wider">
                              Key Takeaway
                            </strong>
                            {faq.shortAnswer}
                          </div>

                          <div className="space-y-3 text-xs sm:text-sm text-[#2D332E] leading-relaxed">
                            {faq.detailedAnswer.map((para, pIdx) => (
                              <p key={pIdx}>{para}</p>
                            ))}
                          </div>

                          <div className="pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-[#9E9788] text-xs font-mono-spec">
                            {faq.protocolTip && (
                              <div className="text-[#3A4A2E] flex items-start gap-1.5">
                                <ShieldCheck className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                                <span className="text-[11px] leading-tight">
                                  <strong>Daily Tip:</strong> {faq.protocolTip}
                                </span>
                              </div>
                            )}

                            {faq.keyActives && faq.keyActives.length > 0 && (
                              <div className="flex flex-wrap items-center gap-2 shrink-0 text-[10px] text-[#2D332E]">
                                <span className="text-[#3A4A2E] uppercase font-semibold">Actives:</span>
                                <span>{faq.keyActives.join(' · ')}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
};
