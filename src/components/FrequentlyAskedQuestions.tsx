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
    question: 'How does a 3-minute morning routine actually protect your skin?',
    shortAnswer: 'It covers the three basics your skin needs every day: gentle cleansing, targeted care, and broad-spectrum sun protection.',
    detailedAnswer: [
      'Men’s skin deals with three everyday challenges: extra daytime oil, city dust and sweat, and daily UV rays that pass right through clouds and window glass.',
      'Our 3-minute routine keeps it simple: Step 01 (PURIFY / WASH) clears overnight oil without leaving skin tight; Step 02 (CLEAR) uses Niacinamide and BHA to keep pores clear; Step 03 (AEGIS SHIELD MATTE SPF 50) gives breathable matte sun protection with zero white cast.',
      'A short routine you actually follow every morning delivers better, steadier results than a complicated 8-step setup.'
    ],
    keyActives: ['1.5% Salicylic Acid', '10% Niacinamide', 'Zinc PCA', 'Oil-Control Polymer Matrix'],
    protocolTip: 'AM Sequence: 30s Purify → 20s Clear Serum → 30s Shield Matte SPF 50.'
  },
  {
    id: 'faq-layering-clear-repair',
    category: 'routines',
    categoryLabel: 'ROUTINES & PROTOCOLS',
    question: 'When should I apply serums like BHA (AEGIS CLEAR) or Ceramides (AEGIS REPAIR)?',
    shortAnswer: 'Apply serums right after washing your face, before heavier moisturizers or daytime sunscreen.',
    detailedAnswer: [
      'Serums have a thin, watery texture so they sink in quickly. If you put them on top of a thick cream or sunscreen, far less of the ingredient reaches your skin.',
      'For AEGIS CLEAR (2% BHA + 10% Niacinamide): Apply 2–3 drops onto clean, dry skin. Wait about 20 seconds so the oil-soluble Salicylic Acid can get into pores before locking in with AEGIS SHIELD MATTE SPF 50.',
      'For AEGIS REPAIR (3:1:1 Ceramides + Madecassoside): Use whenever your skin feels dry, tight, or right after shaving.'
    ],
    keyActives: ['2.0% Salicylic Acid', '10.0% Niacinamide', '3:1:1 Ceramides', 'Madecassoside'],
    protocolTip: 'Easy rule: Apply products from thinnest texture (watery serum) to thickest (cream or SPF).'
  },
  {
    id: 'faq-sunscreen-indoor-beards',
    category: 'routines',
    categoryLabel: 'ROUTINES & PROTOCOLS',
    question: 'Why do I need SPF 50 even indoors or if I have a beard?',
    shortAnswer: 'Daily UVA rays pass right through windows and clouds, and beard stubble barely blocks UV light (around UPF 1.5–3).',
    detailedAnswer: [
      'Standard window glass blocks burning UVB rays, but aging UVA rays make up about 95% of daylight UV and still reach your skin indoors near windows.',
      'Trimmed beards and stubble only offer roughly UPF 1.5 to 3 protection—far below the SPF 30–50 recommended for daily sun defense.',
      'AEGIS SHIELD MATTE SPF 50 gives Broad-Spectrum SPF 50 PA++++ protection with transparent filters (Tinosorb S, Uvinul A Plus) that dry to an invisible matte finish in 20 seconds with zero white cast in beard hair.'
    ],
    keyActives: ['Broad-Spectrum SPF 50 PA++++', 'Oil-Control Polymer Matrix', 'Zinc PCA', 'Ectoin 1.0%'],
    protocolTip: 'Use 2 finger-lengths across your face, ears, and neck 15 minutes before heading outside.'
  },
  {
    id: 'faq-shaving-skincare-routine',
    category: 'shaving',
    categoryLabel: 'SHAVING & BARRIER CARE',
    question: 'How should I adjust my routine on days when I shave?',
    shortAnswer: 'Skip strong exfoliating acids right after shaving; focus on calming and replenishing moisture first.',
    detailedAnswer: [
      'Even a gentle shave lifts off the very top surface of skin along with the hair, causing temporary moisture loss and tiny sensitive spots.',
      'Avoid strong alcohol aftershaves, which sting and dry out freshly shaved skin.',
      'On shave days: Wash gently with lukewarm water and AEGIS CALM or WASH. Pat dry (do not rub), soothe with AEGIS AFTER or AEGIS REPAIR, and finish with daytime SPF.'
    ],
    keyActives: ['Panthenol (Pro-Vitamin B5)', 'Ectoin', 'Centella Asiatica', 'Phytosphingosine'],
    protocolTip: 'Give freshly shaved skin calming hydration before using stronger oil-clearing acids.'
  },
  {
    id: 'faq-niacinamide-bha-combination',
    category: 'ingredients',
    categoryLabel: 'ACTIVE INGREDIENTS',
    question: 'Can I use Niacinamide together with Salicylic Acid (BHA)?',
    shortAnswer: 'Yes—they work really well together when blended at a gentle, balanced pH.',
    detailedAnswer: [
      'Niacinamide (Vitamin B3) and Salicylic Acid (BHA) tackle clogged pores from two helpful angles: BHA dissolves oil and trapped debris inside pores.',
      'Niacinamide helps calm surface oil production while supporting your skin’s natural moisture barrier and reducing redness.',
      'In AEGIS CLEAR, both are paired together at a skin-compatible pH of 4.0–4.2 with 1.0% Zinc PCA and soothing Centella Asiatica.'
    ],
    keyActives: ['Salicylic Acid (BHA)', 'Niacinamide (Vitamin B3)', 'Zinc PCA'],
    protocolTip: 'Gentle enough for daily use. If your skin gets red easily, start 3 nights a week.'
  },
  {
    id: 'faq-timeline-results',
    category: 'results',
    categoryLabel: 'RESULTS & TIMELINE',
    question: 'How soon will I see changes in oiliness, redness, and skin texture?',
    shortAnswer: 'Less tightness and shine show up in 3–7 days; clearer pores and smoother texture build over 4–6 weeks.',
    detailedAnswer: [
      'Days 1–7 (Immediate Comfort): Dropping harsh soaps and alcohol aftershaves stops post-wash tightness. Oil-absorbing silica and Zinc PCA help cut down midday forehead shine.',
      'Weeks 2–4 (Clearer Pores): Oil-soluble Salicylic Acid and Niacinamide gradually clear out trapped oil and help blackheads look smaller.',
      'Weeks 6–8 (Smoother Skin): Over a full 28–40 day skin renewal cycle, moisture stays balanced and overall texture feels calmer and smoother.'
    ],
    keyActives: ['Zinc PCA', '2% Salicylic Acid', '3:1:1 Ceramides', 'Tinosorb S'],
    protocolTip: 'Sticking with a simple routine daily beats switching products every week.'
  },
  {
    id: 'faq-shave-acid-timing',
    category: 'shaving',
    categoryLabel: 'SHAVING & BARRIER CARE',
    question: 'Should I use BHA or clearing serums right after wet shaving?',
    shortAnswer: 'Skip acids like Salicylic Acid right after shaving; soothe first and save clearing serums for the evening.',
    detailedAnswer: [
      'Even a sharp razor leaves tiny sensitive spots along the skin’s surface. Putting strong acids or high-strength Niacinamide directly onto them can sting or cause temporary redness.',
      'After rinsing with cool water, calm your skin with AEGIS AFTER (1.0% Bisabolol + 3.0% Panthenol + Centella Asiatica) to soothe without feeling greasy.',
      'Save AEGIS CLEAR (2.0% BHA) for your evening routine or non-shave mornings so pores stay clear without stinging fresh shaves.'
    ],
    keyActives: ['1.0% Bisabolol', '3.0% Panthenol', 'Centella Asiatica', '2.0% Salicylic Acid'],
    protocolTip: 'Morning shave = Soothing lotion + SPF 50; Evening = Clarifying BHA serum.'
  },
  {
    id: 'faq-ph-balanced-cleanser',
    category: 'ingredients',
    categoryLabel: 'ACTIVE INGREDIENTS',
    question: 'Why does a cleanser’s pH (5.0–5.5) matter more than a squeaky-clean feel?',
    shortAnswer: 'Harsh bar soaps (pH 9–10) strip away natural moisture, while balanced pH 5.0–5.5 cleans thoroughly without leaving skin tight or extra oily.',
    detailedAnswer: [
      'Healthy skin naturally sits at a slightly acidic pH between 4.8 and 5.5, which helps keep moisture locked in and irritation down.',
      'Traditional bar soaps and high-foam washes can push your skin above pH 9. That strips natural oils and makes your skin bounce back with even more shine midday.',
      'AEGIS WASH (pH 5.5 with 15% Apple Amino Acids) and AEGIS PURIFY (pH 5.0 with 1.5% BHA + 1.0% Zinc PCA) rinse away sweat, SPF, and oil while keeping skin comfortable.'
    ],
    keyActives: ['15% Apple Amino Acids', '1.5% Salicylic Acid', '1.0% Zinc PCA'],
    protocolTip: 'Skin should feel calm and soft—never tight or squeaky—thirty seconds after washing.'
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
