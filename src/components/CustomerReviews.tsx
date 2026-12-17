import React from 'react';
import { REVIEWS, PRODUCTS } from '../data/products';
import { Star, ShieldCheck } from 'lucide-react';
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

  return (
    <section className="relative bg-transparent py-20 lg:py-24 border-b border-[#B8B2A4] text-left overflow-hidden">

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-2xl space-y-3"
        >
          <div className="inline-flex items-center gap-2 text-[10px] font-mono-spec tracking-[0.2em] uppercase text-[#3A4A2E] font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>COMMUNITY FEEDBACK</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-serif-editorial font-normal text-[#121413]">
            Everyday Experiences
          </h2>
          <p className="text-xs sm:text-sm text-[#3F4540] leading-relaxed">
            Real feedback from men using the 3-minute protocol across varying climates and skin types.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {REVIEWS.map((review, idx) => {
            const matchedProduct = PRODUCTS.find(
              (p) =>
                p.name.toLowerCase() === review.productName.toLowerCase() ||
                p.name.toLowerCase().includes(review.productName.toLowerCase()) ||
                review.productName.toLowerCase().includes(p.name.toLowerCase())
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
                className="kinetic-card-trace bg-[#F7F5F0] border border-[#B8B2A4] rounded-[4px] p-6 flex flex-col justify-between space-y-4 hover:border-[#3A4A2E] transition-colors shadow-[0_10px_28px_-22px_rgba(18,20,19,0.18)]"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex text-[#3A4A2E]">
                      {Array.from({ length: review.rating }).map((_, i) => (
                        <Star key={i} className="w-3 h-3 fill-current" />
                      ))}
                    </div>
                    <span className="text-[10px] font-mono-spec text-[#3F4540] tabular-nums">
                      {review.date}
                    </span>
                  </div>

                  <p className="text-xs text-[#121413] leading-relaxed font-serif-editorial italic">
                    "{review.comment}"
                  </p>
                </div>

                <div className="pt-3 border-t border-[#B8B2A4] space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#121413] font-serif-editorial">
                      {review.author}
                    </span>
                    {review.verifiedBuyer && (
                      <span className="text-[9px] font-mono-spec text-[#3A4A2E] font-semibold uppercase">
                        ✓ Verified
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between text-[10px] font-mono-spec text-[#3F4540]">
                    <span>{review.city}</span>
                    {matchedProduct && onSelectProduct ? (
                      <button
                        type="button"
                        onClick={() => onSelectProduct(matchedProduct.id)}
                        className="truncate max-w-[140px] text-[#3A4A2E] hover:text-[#121413] font-semibold underline underline-offset-2 cursor-pointer text-right transition-colors"
                        title={`View ${review.productName} specs`}
                      >
                        {review.productName}
                      </button>
                    ) : (
                      <span className="truncate max-w-[120px]">{review.productName}</span>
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
