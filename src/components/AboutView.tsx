import React, { useState } from 'react';
import { NavView } from '../types';
import { ArrowRight, Check, Copy, Mail } from 'lucide-react';
import { AegisMonogram } from './AegisMonogram';
import { motion, useReducedMotion } from 'motion/react';

interface AboutViewProps {
  setCurrentView: (view: NavView) => void;
}

const FAST_SPRING = {
  type: 'spring' as const,
  stiffness: 250,
  damping: 26
};

export const AboutView: React.FC<AboutViewProps> = ({ setCurrentView }) => {
  const prefersReducedMotion = !!useReducedMotion();
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = () => {
    const email = 'sagarsharma227.india@gmail.com';
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(email).then(() => {
        setCopiedEmail(true);
        setTimeout(() => setCopiedEmail(false), 2000);
      });
    }
  };

  return (
    <div className="relative z-10 bg-transparent text-[#121413] min-h-screen py-12 lg:py-20 text-left">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Top Manifesto */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-6 max-w-3xl"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#F7F5F0] border border-[#9E9788] rounded-[3px] text-[#3A4A2E] text-[10px] font-mono-spec tracking-[0.2em] uppercase font-semibold">
            <AegisMonogram size={14} showWordmark={false} color="#3A4A2E" />
            <span>EST. 2024 · DELHI, INDIA</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-serif-editorial font-normal text-[#121413] leading-tight">
            Why AEGIS exists.
          </h1>

          <div className="space-y-4 text-base sm:text-lg text-[#2D332E] leading-relaxed font-serif-editorial">
            <p className="text-[#121413] font-medium">
              Skincare became unnecessarily complicated.
            </p>
            <p>
              AEGIS was built around a simpler idea:
            </p>
            <ul className="space-y-2 text-[#121413] p-5 bg-[#F7F5F0] border border-[#9E9788] rounded-[4px]">
              <li>— Protect the skin barrier.</li>
              <li>— Target what actually matters.</li>
              <li>— Keep it consistent every day.</li>
            </ul>
            <p>
              For years, men were offered two extremes: harsh 3-in-1 body washes loaded with heavy fragrance and drying sulfates, or overwhelming 10-step routines that nobody has time to maintain.
            </p>
            <p>
              We formulated AEGIS around the everyday realities of men's skin—higher oil output, regular shaving friction, and daily sun exposure—using well-researched actives balanced to skin-friendly pH 5.5.
            </p>
          </div>
        </motion.div>

        {/* 3 Core Architectural Standards */}
        <motion.div
          initial={prefersReducedMotion ? false : 'hidden'}
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: { staggerChildren: 0.06 }
            }
          }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4"
        >
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 14 },
              visible: { opacity: 1, y: 0, transition: FAST_SPRING }
            }}
            className="kinetic-card-trace p-6 bg-[#F7F5F0] border border-[#9E9788] rounded-[4px] space-y-2 shadow-xs"
          >
            <span className="text-[10px] font-mono-spec text-[#3A4A2E] font-bold uppercase">STANDARD 01</span>
            <h3 className="font-serif-editorial text-lg text-[#121413]">100% Disclosed Actives</h3>
            <p className="text-xs text-[#2D332E] leading-relaxed">
              Every active percentage is clearly stated on the front of the bottle. No proprietary mystery blends.
            </p>
          </motion.div>

          <motion.div
            variants={{
              hidden: { opacity: 0, y: 14 },
              visible: { opacity: 1, y: 0, transition: FAST_SPRING }
            }}
            className="kinetic-card-trace p-6 bg-[#F7F5F0] border border-[#9E9788] rounded-[4px] space-y-2 shadow-xs"
          >
            <span className="text-[10px] font-mono-spec text-[#3A4A2E] font-bold uppercase">STANDARD 02</span>
            <h3 className="font-serif-editorial text-lg text-[#121413]">0% Synthetic Perfume</h3>
            <p className="text-xs text-[#2D332E] leading-relaxed">
              Formulated completely fragrance-free to prevent stinging and redness on freshly shaved skin.
            </p>
          </motion.div>

          <motion.div
            variants={{
              hidden: { opacity: 0, y: 14 },
              visible: { opacity: 1, y: 0, transition: FAST_SPRING }
            }}
            className="kinetic-card-trace p-6 bg-[#F7F5F0] border border-[#9E9788] rounded-[4px] space-y-2 shadow-xs"
          >
            <span className="text-[10px] font-mono-spec text-[#3A4A2E] font-bold uppercase">STANDARD 03</span>
            <h3 className="font-serif-editorial text-lg text-[#121413]">3-Minute Routine</h3>
            <p className="text-xs text-[#2D332E] leading-relaxed">
              Designed to take no more than 90 seconds in the morning and 60 seconds at night.
            </p>
          </motion.div>
        </motion.div>

        {/* Founder Profile */}
        <section id="founder-profile" className="p-8 sm:p-12 bg-[#F7F5F0] border border-[#9E9788] rounded-[4px] space-y-8 shadow-xs">
          <div className="space-y-3 border-b border-[#9E9788] pb-6">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-[#EAE5D9] border border-[#9E9788] rounded-[3px] text-[#3A4A2E] text-[10px] font-mono-spec tracking-widest uppercase font-semibold">
              <span>FOUNDER &amp; CHIEF FORMULATION SCIENTIST</span>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2">
              <h2 className="text-2xl sm:text-4xl font-serif-editorial text-[#121413]">
                Sagar
              </h2>
              <span className="text-xs sm:text-sm font-mono-spec text-[#2D332E]">
                Origin: Delhi, India · Formulation Lab Lead
              </span>
            </div>
            <div className="pt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
              <span className="text-[10px] font-mono-spec uppercase tracking-[0.18em] text-[#3A4A2E] font-bold inline-flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5" />
                <span>DIRECT CONTACT</span>
              </span>
              <a
                href="mailto:sagarsharma227.india@gmail.com"
                className="font-mono-spec text-xs text-[#0B0D0C] hover:text-[#3A4A2E] hover:underline underline-offset-4 decoration-[#3A4A2E] transition-colors"
              >
                sagarsharma227.india@gmail.com
              </a>
              <button
                id="about-copy-email-btn"
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-[2px] border border-[#9E9788] bg-[#EAE5D9] hover:bg-[#E2DCD0] hover:border-[#3A4A2E] text-[10px] font-mono-spec uppercase font-semibold text-[#121413] transition-colors cursor-pointer"
                aria-label="Copy Sagar email address"
              >
                {copiedEmail ? (
                  <>
                    <Check className="w-3 h-3 text-[#3A4A2E]" />
                    <span className="text-[#3A4A2E]">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3 text-[#2D332E]" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-4 text-sm text-[#2D332E] leading-relaxed">
              <p className="font-serif-editorial text-lg text-[#121413] leading-snug">
                Born and raised in Delhi, Sagar built AEGIS MEN after years studying molecular pharmacology and emulsion chemistry to solve the real-world skincare needs of men in demanding climates.
              </p>
              <p>
                Frustrated by a grooming market defined by harsh sulfates, stinging alcohol splashes, and chalky sunscreens, Sagar set out to establish AEGIS MEN as a clean, purposeful alternative.
              </p>
              <p>
                Working from our Delhi studio, Sagar oversees every prototype batch, testing active stability, invisible matte sunscreen wear in high-heat weather, and tolerance on shave-sensitive skin.
              </p>
              <blockquote className="p-5 bg-[#EAE5D9] border border-[#9E9788] rounded-[4px] italic font-serif-editorial text-[#121413] text-base sm:text-lg my-4">
                "Good formulation is an architecture of subtraction. Every active ingredient should have a clear job, buffered to skin-friendly pH 5.5."
              </blockquote>
            </div>

            <div className="lg:col-span-5 bg-[#EAE5D9] border border-[#9E9788] rounded-[4px] p-6 space-y-4">
              <div className="space-y-1">
                <span className="text-[10px] font-mono-spec text-[#3A4A2E] font-bold uppercase tracking-wider block">
                  BACKGROUND &amp; CREDENTIALS
                </span>
                <h4 className="font-serif-editorial text-base text-[#121413]">
                  Cosmetic Chemistry &amp; Skin Formulation
                </h4>
              </div>

              <ul className="space-y-3.5 text-xs text-[#121413]">
                <li className="flex items-start gap-2.5">
                  <span className="text-[#3A4A2E] font-mono-spec font-semibold text-[11px] mt-0.5">01</span>
                  <div>
                    <span className="font-semibold block text-[#121413]">M.Tech in Cosmetic Chemistry &amp; Molecular Pharmacology</span>
                    <span className="text-[#2D332E] text-[11px]">Delhi Institute of Pharmaceutical Sciences &amp; Research (DIPSAR), New Delhi</span>
                  </div>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-[#3A4A2E] font-mono-spec font-semibold text-[11px] mt-0.5">02</span>
                  <div>
                    <span className="font-semibold block text-[#121413]">Fellowship in Male Epidermal Barrier Restoration</span>
                    <span className="text-[#2D332E] text-[11px]">International Society of Dermal Formulation Scientists</span>
                  </div>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-[#3A4A2E] font-mono-spec font-semibold text-[11px] mt-0.5">03</span>
                  <div>
                    <span className="font-semibold block text-[#121413]">Principal Researcher in Photostable Lipid Emulsions</span>
                    <span className="text-[#2D332E] text-[11px]">Ex-Head of Emulsion Stability, South Asian Derma-Cosmetics Lab</span>
                  </div>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-[#3A4A2E] font-mono-spec font-semibold text-[11px] mt-0.5">04</span>
                  <div>
                    <span className="font-semibold block text-[#121413]">Lead Formulation Architect &amp; Author</span>
                    <span className="text-[#2D332E] text-[11px]">"Subtractive Formulation Protocols in High-Humidity Male Epidermis" (2023)</span>
                  </div>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-[#3A4A2E] font-mono-spec font-semibold text-[11px] mt-0.5">05</span>
                  <div>
                    <span className="font-semibold block text-[#121413]">Certification in Fragrance-Free pH Buffering</span>
                    <span className="text-[#2D332E] text-[11px]">Board of Clean Cosmetic Pharmacology, New Delhi</span>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <div className="p-8 sm:p-10 bg-[#181A19] text-[#F7F5F0] border border-[#3E453D] rounded-[4px] flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xs">
          <div className="space-y-1.5 text-left">
            <span className="text-[10px] font-mono-spec text-[#A7B69F] uppercase tracking-widest block font-semibold">
              BUILT FOR EVERYDAY CONSISTENCY
            </span>
            <h2 className="text-xl sm:text-2xl font-serif-editorial text-[#F7F5F0]">
              Engineered for Men's Skin
            </h2>
            <p className="text-xs text-[#D6D1C6]">
              100% transparent ingredient percentages, skin-friendly pH 5.5, and zero synthetic fragrance.
            </p>
          </div>
          <button
            id="about-explore-shop-btn"
            type="button"
            onClick={() => {
              setCurrentView('shop');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="btn-liquid-olive w-full sm:w-auto px-6 py-3.5 bg-[#3A4A2E] hover:bg-[#2B3821] text-[#F7F5F0] text-xs font-mono-spec uppercase tracking-widest font-semibold rounded-[3px] flex items-center justify-center gap-2 transition-colors shrink-0 cursor-pointer"
          >
            <span>Explore All Formulations</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
