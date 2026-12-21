import React, { useState, useMemo } from 'react';
import { REVIEWS, PRODUCTS } from '../data/products';
import { Star, CheckCircle2 } from 'lucide-react';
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
    { id: 'all', label: 'All Reviews' },
    { id: 'oily', label: 'Oily & Shine' },
    { id: 'sensitive', label: 'Razor-Prone' },
    { id: 'breakout', label: 'Breakouts & Pores' },
    { id: 'humid', label: 'Humid Weather' }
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
    <section className="relative bg-transparent py-20 lg:py-24 border-b border-[#9E9788] text-left overflow-hidden">
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header + Compact Right-Hand Stats Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-end">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 space-y-2.5"
          >
            <p className="text-[10px] font-mono-spec tracking-[0.2em] uppercase text-[#3A4A2E] font-semibold">
              VERIFIED CUSTOMER LOGS
            </p>
            <h2 className="text-3xl sm:text-4xl font-serif-editorial font-normal text-[#121413]">
              Everyday Experiences &amp; Routine Reviews
            </h2>
            <p className="text-xs sm:text-sm text-[#2D332E] leading-relaxed max-w-xl">
              Short, verified notes from buyers following our 3-minute AM/PM routine.
            </p>
          </motion.div>

          {/* Compact Right-Hand Ledger */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 bg-[#F7F5F0] border border-[#9E9788] rounded-[4px] p-4 grid grid-cols-2 gap-3 text-left shadow-[0_10px_28px_-22px_rgba(18,20,19,0.16)]"
          >
            <div className="border-r border-[#9E9788]/60 pr-3 space-y-0.5">
              <div className="flex items-center gap-1.5 text-[#3A4A2E]">
                <Star className="w-3.5 h-3.5 fill-current" />
                <span className="font-mono-spec text-base font-bold text-[#121413] tabular-nums">
                  4.9 / 5.0
                </span>
              </div>
              <p className="text-[10px] font-mono-spec uppercase tracking-wider text-[#2D332E]">
                Avg Rating
              </p>
            </div>
            <div className="pl-1 space-y-0.5">
              <div className="font-mono-spec text-base font-bold text-[#121413] tabular-nums">
                1,400+
              </div>
              <p className="text-[10px] font-mono-spec uppercase tracking-wider text-[#2D332E]">
                Routine Logs
              </p>
            </div>
            <div className="border-t border-r border-[#9E9788]/60 pt-2 pr-3 space-y-0.5">
              <div className="font-mono-spec text-base font-bold text-[#3A4A2E] tabular-nums">
                94%
              </div>
              <p className="text-[10px] font-mono-spec uppercase tracking-wider text-[#2D332E]">
                Daily Consistency
              </p>
            </div>
            <div className="border-t border-[#9E9788]/60 pt-2 pl-1 space-y-0.5">
              <div className="font-mono-spec text-base font-bold text-[#3A4A2E] tabular-nums">
                0%
              </div>
              <p className="text-[10px] font-mono-spec uppercase tracking-wider text-[#2D332E]">
                Fragrance / Cast
              </p>
            </div>
          </motion.div>
        </div>

        {/* Filter Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 pb-2 border-b border-[#9E9788]/70">
          <div className="flex flex-wrap gap-2">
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
                      : 'bg-[#F7F5F0] hover:bg-[#EAE5D9] text-[#2D332E] border-[#9E9788]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
          <span className="text-[10px] font-mono-spec uppercase tracking-wider text-[#3A4A2E] font-semibold tabular-nums">
            {filteredReviews.length} {filteredReviews.length === 1 ? 'Review' : 'Reviews'}
          </span>
        </div>

        {/* Crisp, Uncluttered Reviews Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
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
                initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  ...FAST_SPRING,
                  delay: prefersReducedMotion ? 0 : idx * 0.04
                }}
                whileHover={prefersReducedMotion ? undefined : { y: -3 }}
                className="kinetic-card-trace bg-[#F7F5F0] border border-[#9E9788] rounded-[4px] p-5 flex flex-col justify-between space-y-4 hover:border-[#3A4A2E] transition-colors shadow-[0_10px_28px_-22px_rgba(18,20,19,0.18)] text-left"
              >
                <div className="space-y-2.5">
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

                  <p className="text-[10px] font-mono-spec uppercase tracking-wider text-[#3A4A2E] font-semibold">
                    {review.skinType || 'Verified'}
                    {review.usageDuration ? ` · ${review.usageDuration}` : ''}
                  </p>

                  <h3 className="font-serif-editorial text-base text-[#121413] leading-snug">
                    {review.title}
                  </h3>

                  <p className="text-xs text-[#2D332E] leading-relaxed line-clamp-3">
                    "{review.comment}"
                  </p>
                </div>

                <div className="pt-3 border-t border-[#9E9788] flex items-center justify-between gap-2 text-[11px] font-mono-spec">
                  <span className="text-[#121413] font-semibold truncate">
                    {review.author}{' '}
                    <span className="font-normal text-[#2D332E]">· {review.city}</span>
                  </span>

                  {matchedProduct && onSelectProduct ? (
                    <button
                      type="button"
                      onClick={() => onSelectProduct(matchedProduct.id)}
                      className="truncate max-w-[140px] text-[#3A4A2E] hover:text-[#121413] font-semibold underline underline-offset-2 cursor-pointer text-right transition-colors shrink-0"
                    >
                      {review.productName}
                    </button>
                  ) : (
                    <span className="truncate max-w-[130px] text-[#2D332E] shrink-0">
                      {review.productName}
                    </span>
                  )}
                </div>
              </motion.div>
            );
          })}

          {(filteredReviews.length % 3 !== 0 || filteredReviews.length % 2 !== 0) && (
            <div
              className={`bg-[#181A19] text-[#F7F5F0] border border-[#3E453D] rounded-[4px] p-5 flex flex-col justify-between space-y-4 text-left ${
                filteredReviews.length % 2 === 1 ? 'md:col-span-1' : 'md:col-span-2'
              } ${
                filteredReviews.length % 3 === 1
                  ? 'lg:col-span-2'
                  : filteredReviews.length % 3 === 2
                    ? 'lg:col-span-1'
                    : 'lg:hidden'
              }`}
            >
              <div className="space-y-2">
                <span className="text-[10px] font-mono-spec uppercase tracking-[0.18em] text-[#9CAF88] font-semibold block">
                  EVERYDAY PROTOCOL
                </span>
                <h3 className="font-serif-editorial text-lg text-[#F7F5F0] leading-snug">
                  Consistent in under 3 minutes a day.
                </h3>
              </div>
              <div className="space-y-2 pt-3 border-t border-[#3E453D] text-[11px] font-mono-spec">
                <div className="flex items-center gap-2 text-[#EAE5D9]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#9CAF88] shrink-0" />
                  <span>pH 5.0–5.5 balanced · Zero fragrance</span>
                </div>
                <div className="flex items-center gap-2 text-[#EAE5D9]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#9CAF88] shrink-0" />
                  <span>Zero white cast in beard stubble</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
