import React from 'react';
import { X, Check } from 'lucide-react';
import { AegisMonogram } from './AegisMonogram';
import { motion, useReducedMotion } from 'motion/react';

const FAST_SPRING = {
  type: 'spring' as const,
  stiffness: 240,
  damping: 26
};

export const ClinicalComparison: React.FC = () => {
  const prefersReducedMotion = !!useReducedMotion();

  return (
    <section className="relative bg-transparent text-[#121413] py-20 lg:py-28 border-b border-[#9E9788] overflow-hidden">

      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: prefersReducedMotion ? 0 : 0.32, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16"
      >
        <div className="max-w-3xl mx-auto text-center space-y-4">
          <div className="inline-flex items-center gap-2 text-[#3A4A2E] text-[10.5px] font-mono-spec tracking-[0.25em] uppercase font-semibold">
            <AegisMonogram size={14} showWordmark={false} decorative={true} color="#3A4A2E" />
            <span>WHY IT MATTERS</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-serif-editorial font-normal leading-tight text-[#121413]">
            Why Ordinary Face Washes <br />
            <span className="italic text-[#3A4A2E]">Dry Out Your Skin.</span>
          </h2>
          <p className="text-xs sm:text-sm text-[#2D332E] max-w-xl mx-auto leading-relaxed">
            How typical harsh washes compare with our gentle, skin-balanced formulas.
          </p>
        </div>

        {/* 2-Column Comparison Matrix */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, x: -16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={FAST_SPRING}
            whileHover={prefersReducedMotion ? undefined : { y: -4 }}
            className="kinetic-card-trace p-8 bg-[#F7F5F0] border border-[#9E9788] rounded-[4px] space-y-6 transition-colors duration-200 shadow-[0_12px_30px_-22px_rgba(18,20,19,0.18)]"
          >
            <div className="space-y-1 pb-4 border-b border-[#9E9788]">
              <span className="text-[10px] font-mono-spec text-[#9E382B] font-bold uppercase tracking-widest">
                CONVENTIONAL PRODUCTS
              </span>
              <h3 className="font-serif-editorial text-2xl text-[#121413]">
                Harsh &amp; Stripping
              </h3>
            </div>

            <div className="space-y-4 text-xs text-[#2D332E]">
              <div className="flex items-start gap-3">
                <X className="w-4 h-4 text-[#9E382B] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#121413] block">Harsh Soap Bases (pH 8.0 – 10.0)</strong>
                  <p className="text-[11px] text-[#2D332E]">Strips your natural protective layer, making skin produce even more oil later.</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <X className="w-4 h-4 text-[#9E382B] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#121413] block">Heavy Artificial Perfumes &amp; Menthol</strong>
                  <p className="text-[11px] text-[#2D332E]">Gives a brief cooling tingle that can cause stinging and redness.</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <X className="w-4 h-4 text-[#9E382B] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#121413] block">Drying Alcohol Toners &amp; Aftershaves</strong>
                  <p className="text-[11px] text-[#2D332E]">Strips out natural moisture, leaving freshly shaved skin raw and tight.</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <X className="w-4 h-4 text-[#9E382B] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#121413] block">Heavy Chalky Sunscreens</strong>
                  <p className="text-[11px] text-[#2D332E]">Leaves a greasy white film that catches visibly in stubble and beards.</p>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, x: 16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ ...FAST_SPRING, delay: 0.05 }}
            whileHover={prefersReducedMotion ? undefined : { y: -4 }}
            className="kinetic-card-trace p-8 bg-[#181A19] border border-[#3E453D] rounded-[4px] space-y-6 relative transition-colors duration-200 shadow-[0_18px_40px_-22px_rgba(18,20,19,0.45)]"
          >
            <div className="space-y-1 pb-4 border-b border-[#3E453D]">
              <span className="text-[10px] font-mono-spec text-[#9CAF88] font-bold uppercase tracking-widest">
                THE AEGIS APPROACH
              </span>
              <h3 className="font-serif-editorial text-2xl text-[#F7F5F0]">
                Skin-Friendly &amp; Gentle
              </h3>
            </div>

            <div className="space-y-4 text-xs text-[#D6D1C6]">
              <div className="flex items-start gap-3">
                <Check className="w-4 h-4 text-[#9CAF88] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#F7F5F0] block">Skin-Balanced pH 5.5</strong>
                  <p className="text-[11px] text-[#EAE5D9]">Clears daily dirt and sweat while keeping your skin's natural balance intact.</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Check className="w-4 h-4 text-[#9CAF88] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#F7F5F0] block">100% Fragrance-Free &amp; Calming</strong>
                  <p className="text-[11px] text-[#EAE5D9]">Made with Centella Asiatica to soothe redness and calm razor burn.</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Check className="w-4 h-4 text-[#9CAF88] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#F7F5F0] block">3:1:1 Ceramide Moisture Blend</strong>
                  <p className="text-[11px] text-[#EAE5D9]">Restores ceramides, cholesterol, and fatty acids to lock in comfortable moisture.</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Check className="w-4 h-4 text-[#9CAF88] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#F7F5F0] block">Clear, No-Cast Sun Protection</strong>
                  <p className="text-[11px] text-[#EAE5D9]">Lightweight gel SPF 50 that disappears into skin and facial hair in seconds.</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
};
