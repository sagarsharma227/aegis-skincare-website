import React, { useState, useMemo } from 'react';
import { REVIEWS, PRODUCTS } from '../data/products';
import { Star, ShieldCheck, CheckCircle2, Clock } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';

interface CustomerReviewsProps {
  onSelectProduct?: (productId: string) => void;
}

const FAST_SPRING = {
  type: 'spring' as const,
  stiffness: 250,
  damping: 26
};

export const CustomerReviews: React.FC<CustomerReviewsProps> = ({ onSelectProduct }) => {
  const prefersReducedMotion = !!useReducedMotion();
  const [skinTypeFilter, setSkinTypeFilter] = useState<string>('all');

  const filterOptions = [
    { id: 'all', label: 'All Verified Reviews' },
    { id: 'oily', label: 'Oily & T-Zone' },
    { id: 'sensitive', label: 'Razor-Prone & Sensitive' },
    { id: 'breakout', label: 'Breakouts & Pores' },
    { id: 'humid', label: 'Stubble & Humid Weather' }
  ];

  const filteredReviews = useMemo(() => {
    if (skinTypeFilter === 'all') return REVIEWS;
    return REVIEWS.filter((r) => {
      const st = (r.skinType || '').toLowerCase();
      if (skinTypeFilter === 'oily') return st.includes('oil') || st.includes('shine');
      if (skinTypeFilter === 'sensitive') return st.includes('sensitiv') || st.includes('shav');
      if (skinTypeFilter === 'breakout') return st.includes('breakout') || st.includes('congest');
      if (skinTypeFilter === 'humid') return st.includes('humid') || st.includes('stubble');
      return true;
    });
  }, [skinTypeFilter]);

  return (
    <section className="relative bg-transparent py-20 lg:py-24 border-b border-[#B8B2A4] text-left overflow-hidden">
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-2xl space-y-3"
          >
            <div className="inline-flex items-center gap-2 text-[10px] font-mono-spec tracking-[0.2em] uppercase text-[#3A4A2E] font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>VERIFIED DERMAL LOGBOOK</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-serif-editorial font-normal text-[#121413]">
              Everyday Experiences &amp; Routine Reviews
            </h2>
            <p className="text-xs sm:text-sm text-[#3F4540] leading-relaxed">
              Real feedback from verified buyers across India adhering to the 3-minute morning and evening protocol. Filter by skin profile to read matched results.
            </p>
          </motion.div>

          {/* Skin Type Filter Chips */}
          <div className="flex flex-wrap gap-2 shrink-0">
            {filterOptions.map((opt) => {
              const active = skinTypeFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSkinTypeFilter(opt.id)}
                  className={`px-3 py-1.5 rounded-[2px] text-xs font-mono-spec uppercase tracking-wider transition-colors cursor-pointer border ${
                    active
                      ? 'bg-[#3A4A2E] text-[#F7F5F0] border-[#3A4A2E] font-semibold'
                      : 'bg-[#F7F5F0] hover:bg-[#EAE5D9] text-[#2D332E] border-[#B8B2A4]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Reviews Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredReviews.map((review, idx) => {
            const matchedProduct = PRODUCTS.find(
              (p) =>
                p.name.toLowerCase() === review.productName?.toLowerCase() ||
                p.name.toLowerCase().includes(review.productName?.toLowerCase() || '') ||
                review.productName?.toLowerCase().includes(p.name.toLowerCase())
            );

            return (
              <motion.div
                key={review.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  ...FAST_SPRING,
                  delay: prefersReducedMotion ? 0 : idx * 0.04
                }}
                whileHover={prefersReducedMotion ? undefined : { y: -4 }}
                className="kinetic-card-trace bg-[#F7F5F0] border border-[#B8B2A4] rounded-[4px] p-6 flex flex-col justify-between space-y-4 hover:border-[#3A4A2E] transition-colors shadow-[0_10px_28px_-22px_rgba(18,20,19,0.18)] text-left"
              >
                <div className="space-y-3.5">
                  {/* Verified Skin-Type Badge & Rating */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex text-[#3A4A2E]">
                      {Array.from({ length: review.rating }).map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>
                    <span className="text-[10px] font-mono-spec text-[#2D332E] tabular-nums">
                      {review.date}
                    </span>
                  </div>

                  {/* Prominent Verified Skin-Type Badge */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-[2px] bg-[#EAE5D9] border border-[#B8B2A4] text-[9.5px] font-mono-spec font-bold text-[#3A4A2E] uppercase">
                      <ShieldCheck className="w-3 h-3 text-[#3A4A2E]" />
                      VERIFIED · {review.skinType || 'SKIN PROFILE'}
                    </span>
                    {review.usageDuration && (
                      <span className="inline-flex items-center gap-1 text-[9px] font-mono-spec text-[#2D332E] bg-[#F7F5F0] px-2 py-0.5 rounded-[2px] border border-[#B8B2A4]/80">
                        <Clock className="w-2.5 h-2.5 text-[#2D332E]" />
                        {review.usageDuration}
                      </span>
                    )}
                  </div>

                  <h3 className="font-serif-editorial text-base text-[#121413] leading-snug">
                    {review.title}
                  </h3>

                  <p className="text-xs text-[#3F4540] leading-relaxed italic">
                    "{review.comment}"
                  </p>
                </div>

                <div className="pt-3.5 border-t border-[#B8B2A4] space-y-2">
                  {/* Routine Protocol Tag */}
                  {review.routineProtocol && (
                    <div className="text-[10.5px] font-mono-spec text-[#2D332E] bg-[#EAE5D9]/80 px-2.5 py-1 rounded-[2px] border border-[#B8B2A4]/60 leading-tight">
                      <span className="text-[#3A4A2E] font-bold uppercase text-[9px]">Routine:</span>{' '}
                      <span className="text-[#121413] font-medium">{review.routineProtocol}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-[11px] font-mono-spec pt-0.5">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-[#121413]">{review.author}</span>
                      <span className="text-[#2D332E]">· {review.city}</span>
                    </div>

                    {matchedProduct && onSelectProduct ? (
                      <button
                        type="button"
                        onClick={() => onSelectProduct(matchedProduct.id)}
                        className="truncate max-w-[150px] text-[#3A4A2E] hover:text-[#121413] font-semibold underline underline-offset-2 cursor-pointer text-right transition-colors"
                        title={`View ${review.productName} specs`}
                      >
                        {review.productName}
                      </button>
                    ) : (
                      <span className="truncate max-w-[130px] text-[#2D332E]">{review.productName}</span>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
