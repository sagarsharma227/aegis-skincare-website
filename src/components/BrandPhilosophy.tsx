import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Beaker, ShieldCheck, Droplet, Clock } from 'lucide-react';

const FAST_SPRING = {
  type: 'spring' as const,
  stiffness: 250,
  damping: 26
};

export const BrandPhilosophy: React.FC = () => {
  const prefersReducedMotion = !!useReducedMotion();

  const pillars = [
    {
      icon: ShieldCheck,
      title: "Designed for men's skin",
      copy: "Formulated specifically for thicker stratum corneum, higher sebum production, and daily shaving friction."
    },
    {
      icon: Beaker,
      title: 'Transparent active ingredients',
      copy: 'Clear percentages of clinical actives like Niacinamide and Salicylic Acid, without proprietary blends.'
    },
    {
      icon: Droplet,
      title: 'pH-conscious formulations',
      copy: "Strictly buffered formulations designed to respect and restore the skin's natural acidic mantle."
    },
    {
      icon: Clock,
      title: 'Simple daily routines',
      copy: 'Cleanse, correct, and protect in under 3 minutes per day. High adherence yields high results.'
    }
  ];

  return (
    <section className="relative bg-transparent text-[#121413] py-16 sm:py-20 border-b border-[#B8B2A4] overflow-hidden">

      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: prefersReducedMotion ? 0 : 0.32, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 max-w-7xl mx-auto px-6 sm:px-8"
      >
        <div className="mb-12 text-center sm:text-left">
          <h2 className="font-serif-editorial text-2xl sm:text-3xl text-[#121413] font-normal tracking-tight mb-2">
            Built Around The Essentials
          </h2>
          <p className="font-sans text-[#3A4A2E] text-sm sm:text-base font-medium">
            Science-backed formulations focused purely on daily biological utility.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {pillars.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <motion.div
                key={pillar.title}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  ...FAST_SPRING,
                  delay: prefersReducedMotion ? 0 : 0.04 * idx
                }}
                whileHover={prefersReducedMotion ? undefined : { y: -4 }}
                className="kinetic-card-trace space-y-4 p-5 rounded-[4px] bg-[#F7F5F0] border border-[#B8B2A4] hover:border-[#3A4A2E] transition-colors shadow-[0_10px_28px_-22px_rgba(18,20,19,0.18)]"
              >
                <Icon className="w-5 h-5 text-[#3A4A2E]" strokeWidth={1.6} />
                <h3 className="font-mono-spec text-xs tracking-widest text-[#121413] uppercase font-semibold">
                  {pillar.title}
                </h3>
                <p className="font-sans text-xs text-[#3F4540] leading-relaxed">
                  {pillar.copy}
                </p>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </section>
  );
};
