import React, { useState } from 'react';
import { NavView, Product } from '../types';
import { PRODUCTS } from '../data/products';
import { RoutineBuilder } from './RoutineBuilder';
import { Sun, Moon, Sparkles, Copy, Check } from 'lucide-react';
import { AegisMonogram } from './AegisMonogram';
import { motion, useReducedMotion } from 'motion/react';
import { CleanseIcon, CorrectIcon, DefendIcon, PurifyIcon, RepairIcon } from './RoutineStepIcons';

interface RoutinesViewProps {
  setCurrentView: (view: NavView) => void;
  onSelectProduct: (productId: string) => void;
  onAddToCart: (product: Product) => void;
  onAddMultipleToCart: (products: Product[]) => void;
}

const FAST_SPRING = {
  type: 'spring' as const,
  stiffness: 250,
  damping: 26
};

export const RoutinesView: React.FC<RoutinesViewProps> = ({
  setCurrentView,
  onSelectProduct,
  onAddToCart,
  onAddMultipleToCart
}) => {
  const prefersReducedMotion = !!useReducedMotion();
  const [profileType, setProfileType] = useState<'oily' | 'sensitive' | 'balanced'>('oily');
  const [copiedType, setCopiedType] = useState<'am' | 'pm' | 'all' | null>(null);
  const starterKit = PRODUCTS.find((p) => p.id === 'aegis-starter-bundle') || PRODUCTS[0];

  const copyRoutineText = (type: 'am' | 'pm' | 'all') => {
    let text = '';
    const step2AM = profileType === 'sensitive' ? 'AEGIS REPAIR' : 'AEGIS CLEAR SERUM';
    const step2AMDesc = profileType === 'sensitive'
      ? 'Apply 1 pump of AEGIS REPAIR barrier serum to calm shaving irritation and rebuild lost lipids.'
      : 'Apply 2-3 drops of 2% BHA + 5% Niacinamide across forehead and nose to control shine and keep pores clear.';

    const step2PM = profileType === 'sensitive' ? 'AEGIS RECOVER CREAM' : 'AEGIS CLEAR + HYDRA';
    const step2PMDesc = profileType === 'sensitive'
      ? 'Dime-sized amount of overnight recovery cream to accelerate barrier recovery from daily razor passes.'
      : 'Apply 3 drops of BHA serum to clear pore canals, followed by 1 pump of AEGIS HYDRA to replenish hydration.';

    if (type === 'am') {
      text = `AEGIS MEN — MORNING PROTOCOL (AM) [~90 SECONDS]
Skin Profile: ${profileType.toUpperCase()}
• 01 / CLEANSE (30s): AEGIS WASH — Lather 1 pump with water. Maintains pH 5.5 barrier.
• 02 / CORRECT (30s): ${step2AM} — ${step2AMDesc}
• 03 / DEFEND (30s): AEGIS SHIELD MATTE SPF 50 — Apply 2 finger lengths. Invisible Matte Finish & Zero White Cast.`;
    } else if (type === 'pm') {
      text = `AEGIS MEN — EVENING PROTOCOL (PM) [~60 SECONDS]
Skin Profile: ${profileType.toUpperCase()}
• 01 / PURIFY (30s): AEGIS WASH — Dissolves daytime particulate pollution, sunscreen, and oxidized oils.
• 02 / TREAT & REBUILD (30s): ${step2PM} — ${step2PMDesc}`;
    } else {
      text = `AEGIS MEN — COMPLETE 3-MINUTE DAILY PROTOCOL
Skin Profile: ${profileType.toUpperCase()}

MORNING PROTOCOL (AM) [~90s]:
• 01 / CLEANSE (30s): AEGIS WASH
• 02 / CORRECT (30s): ${step2AM}
• 03 / DEFEND (30s): AEGIS SHIELD MATTE SPF 50

EVENING PROTOCOL (PM) [~60s]:
• 01 / PURIFY (30s): AEGIS WASH
• 02 / TREAT & REBUILD (30s): ${step2PM}`;
    }

    navigator.clipboard.writeText(text).then(() => {
      setCopiedType(type);
      setTimeout(() => setCopiedType(null), 2200);
    });
  };

  return (
    <div className="bg-[#EAE5D9] text-[#121413] min-h-screen py-12 lg:py-20 text-left">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.3 }}
          className="max-w-3xl space-y-4 text-left"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#F7F5F0] border border-[#B8B2A4] rounded-[3px] text-[#3A4A2E] text-[10px] font-mono-spec tracking-[0.2em] uppercase font-semibold">
            <AegisMonogram size={14} showWordmark={false} color="#3A4A2E" />
            <span>THE 3-MINUTE COMMITMENT</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-serif-editorial font-normal text-[#121413] leading-tight">
            Your routine, <br />
            <span className="italic text-[#3A4A2E]">simplified.</span>
          </h1>
          <p className="text-sm sm:text-base text-[#3F4540] leading-relaxed">
            Effective skincare should not require a 10-step chore. By targeting the exact biological steps—Cleanse, Correct, and Defend—AEGIS fits into any morning and evening schedule in under three minutes.
          </p>
        </motion.div>

        <div className="bg-[#F7F5F0] border border-[#B8B2A4] rounded-[4px] p-4 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className="text-xs font-mono-spec text-[#3F4540] uppercase font-bold">
              EXPLORE ROUTINE FOR YOUR SKIN PROFILE:
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                id="routine-tab-oily"
                type="button"
                onClick={() => setProfileType('oily')}
                className={`px-3.5 py-1.5 rounded-[3px] text-xs font-mono-spec uppercase transition-colors cursor-pointer ${
                  profileType === 'oily'
                    ? 'bg-[#3A4A2E] text-[#F7F5F0] font-bold shadow-xs'
                    : 'bg-[#EAE5D9] text-[#121413] border border-[#B8B2A4] hover:border-[#3A4A2E]'
                }`}
              >
                Oily &amp; Congested
              </button>
              <button
                id="routine-tab-sensitive"
                type="button"
                onClick={() => setProfileType('sensitive')}
                className={`px-3.5 py-1.5 rounded-[3px] text-xs font-mono-spec uppercase transition-colors cursor-pointer ${
                  profileType === 'sensitive'
                    ? 'bg-[#3A4A2E] text-[#F7F5F0] font-bold shadow-xs'
                    : 'bg-[#EAE5D9] text-[#121413] border border-[#B8B2A4] hover:border-[#3A4A2E]'
                }`}
              >
                Post-Shave &amp; Dry
              </button>
              <button
                id="routine-tab-balanced"
                type="button"
                onClick={() => setProfileType('balanced')}
                className={`px-3.5 py-1.5 rounded-[3px] text-xs font-mono-spec uppercase transition-colors cursor-pointer ${
                  profileType === 'balanced'
                    ? 'bg-[#3A4A2E] text-[#F7F5F0] font-bold shadow-xs'
                    : 'bg-[#EAE5D9] text-[#121413] border border-[#B8B2A4] hover:border-[#3A4A2E]'
                }`}
              >
                Daily Maintenance
              </button>
            </div>
          </div>
        </div>

        {/* 2-Column AM / PM Protocol */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.12 }}
            transition={FAST_SPRING}
            className="kinetic-card-trace bg-[#F7F5F0] border border-[#B8B2A4] rounded-[4px] p-6 sm:p-8 space-y-6 shadow-xs transition-colors hover:border-[#3A4A2E]"
          >
            <div className="flex items-center justify-between pb-4 border-b border-[#B8B2A4]">
              <div className="flex items-center gap-2">
                <Sun className="w-4 h-4 text-[#3A4A2E]" />
                <h3 className="font-serif-editorial text-xl font-medium text-[#121413]">
                  Morning Protocol (AM)
                </h3>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="text-[11px] font-mono-spec text-[#3F4540] hidden sm:inline">~90 SECONDS</span>
                <button
                  id="copy-am-routine-btn"
                  type="button"
                  onClick={() => copyRoutineText('am')}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-mono-spec rounded-[3px] border border-[#B8B2A4] bg-[#EAE5D9] hover:bg-[#E2DCD0] text-[#121413] hover:border-[#3A4A2E] transition-colors cursor-pointer select-none"
                  title="Copy Morning Protocol to clipboard"
                >
                  {copiedType === 'am' ? (
                    <>
                      <Check className="w-3 h-3 text-[#3A4A2E]" />
                      <span className="text-[#3A4A2E] font-bold">COPIED</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3 text-[#3F4540]" />
                      <span>COPY ROUTINE</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <button
                type="button"
                onClick={() => onSelectProduct('aegis-wash')}
                className="w-full text-left p-4 bg-[#EAE5D9] hover:bg-[#E2DCD0] rounded-[3px] border border-[#B8B2A4] hover:border-[#3A4A2E] space-y-1.5 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between text-[11px] font-mono-spec">
                  <div className="flex items-center gap-2">
                    <CleanseIcon size={16} color="#3A4A2E" />
                    <span className="font-bold text-[#3A4A2E] uppercase">01 / CLEANSE (30s)</span>
                  </div>
                  <span className="text-[#121413] font-semibold">AEGIS WASH &rarr;</span>
                </div>
                <p className="text-xs text-[#3F4540] pl-6">
                  Lather 1 pump with water. Gently washes away overnight perspiration and oil while keeping your skin at pH 5.5.
                </p>
              </button>

              <button
                type="button"
                onClick={() => onSelectProduct(profileType === 'sensitive' ? 'aegis-repair' : 'aegis-clear')}
                className="w-full text-left p-4 bg-[#EAE5D9] hover:bg-[#E2DCD0] rounded-[3px] border border-[#B8B2A4] hover:border-[#3A4A2E] space-y-1.5 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between text-[11px] font-mono-spec">
                  <div className="flex items-center gap-2">
                    <CorrectIcon size={16} color="#3A4A2E" />
                    <span className="font-bold text-[#3A4A2E] uppercase">02 / CORRECT (30s)</span>
                  </div>
                  <span className="text-[#121413] font-semibold">
                    {profileType === 'sensitive' ? 'AEGIS REPAIR' : 'AEGIS CLEAR SERUM'} &rarr;
                  </span>
                </div>
                <p className="text-xs text-[#3F4540] pl-6">
                  {profileType === 'sensitive'
                    ? 'Apply 1 pump of AEGIS REPAIR barrier serum to calm shaving irritation and rebuild lost lipids.'
                    : 'Apply 2-3 drops of 2% BHA + 5% Niacinamide across forehead and nose to control shine and keep pores clear.'}
                </p>
              </button>

              <button
                type="button"
                onClick={() => onSelectProduct('aegis-shield-matte')}
                className="w-full text-left p-4 bg-[#EAE5D9] hover:bg-[#E2DCD0] rounded-[3px] border border-[#B8B2A4] hover:border-[#3A4A2E] space-y-1.5 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between text-[11px] font-mono-spec">
                  <div className="flex items-center gap-2">
                    <DefendIcon size={16} color="#3A4A2E" />
                    <span className="font-bold text-[#3A4A2E] uppercase">03 / DEFEND (30s)</span>
                  </div>
                  <span className="text-[#121413] font-semibold">AEGIS SHIELD MATTE SPF 50 &rarr;</span>
                </div>
                <p className="text-xs text-[#3F4540] pl-6">
                  Apply 2 finger lengths over face and neck. Broad-Spectrum SPF 50 PA++++ dries with an Invisible Matte Finish and Zero White Cast.
                </p>
              </button>
            </div>
          </motion.div>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.12 }}
            transition={{ ...FAST_SPRING, delay: prefersReducedMotion ? 0 : 0.05 }}
            className="kinetic-card-trace bg-[#F7F5F0] border border-[#B8B2A4] rounded-[4px] p-6 sm:p-8 space-y-6 shadow-xs transition-colors hover:border-[#3A4A2E]"
          >
            <div className="flex items-center justify-between pb-4 border-b border-[#B8B2A4]">
              <div className="flex items-center gap-2">
                <Moon className="w-4 h-4 text-[#121413]" />
                <h3 className="font-serif-editorial text-xl font-medium text-[#121413]">
                  Evening Protocol (PM)
                </h3>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="text-[11px] font-mono-spec text-[#3F4540] hidden sm:inline">~60 SECONDS</span>
                <button
                  id="copy-pm-routine-btn"
                  type="button"
                  onClick={() => copyRoutineText('pm')}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-mono-spec rounded-[3px] border border-[#B8B2A4] bg-[#EAE5D9] hover:bg-[#E2DCD0] text-[#121413] hover:border-[#3A4A2E] transition-colors cursor-pointer select-none"
                  title="Copy Evening Protocol to clipboard"
                >
                  {copiedType === 'pm' ? (
                    <>
                      <Check className="w-3 h-3 text-[#3A4A2E]" />
                      <span className="text-[#3A4A2E] font-bold">COPIED</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3 text-[#3F4540]" />
                      <span>COPY ROUTINE</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <button
                type="button"
                onClick={() => onSelectProduct('aegis-wash')}
                className="w-full text-left p-4 bg-[#EAE5D9] hover:bg-[#E2DCD0] rounded-[3px] border border-[#B8B2A4] hover:border-[#3A4A2E] space-y-1.5 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between text-[11px] font-mono-spec">
                  <div className="flex items-center gap-2">
                    <PurifyIcon size={16} color="#3A4A2E" />
                    <span className="font-bold text-[#3A4A2E] uppercase">01 / PURIFY (30s)</span>
                  </div>
                  <span className="text-[#121413] font-semibold">AEGIS WASH &rarr;</span>
                </div>
                <p className="text-xs text-[#3F4540] pl-6">
                  Dissolves daytime pollution, sunscreen, and excess oils before sleep.
                </p>
              </button>

              <button
                type="button"
                onClick={() => onSelectProduct(profileType === 'sensitive' ? 'aegis-recover' : 'aegis-clear')}
                className="w-full text-left p-4 bg-[#EAE5D9] hover:bg-[#E2DCD0] rounded-[3px] border border-[#B8B2A4] hover:border-[#3A4A2E] space-y-1.5 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between text-[11px] font-mono-spec">
                  <div className="flex items-center gap-2">
                    <RepairIcon size={16} color="#3A4A2E" />
                    <span className="font-bold text-[#3A4A2E] uppercase">02 / TREAT &amp; REBUILD (30s)</span>
                  </div>
                  <span className="text-[#121413] font-semibold">
                    {profileType === 'sensitive' ? 'AEGIS RECOVER CREAM' : 'AEGIS CLEAR + HYDRA'} &rarr;
                  </span>
                </div>
                <p className="text-xs text-[#3F4540] pl-6">
                  {profileType === 'sensitive'
                    ? 'Dime-sized amount of overnight recovery cream to accelerate barrier recovery from daily razor passes.'
                    : 'Apply 3 drops of BHA serum to clear pores, followed by 1 pump of AEGIS HYDRA to replenish hydration.'}
                </p>
              </button>
            </div>

            <div className="p-5 bg-[#EAE5D9] rounded-[3px] border border-[#B8B2A4] space-y-3 mt-4">
              <div className="flex justify-between items-center text-xs font-mono-spec">
                <span className="font-bold text-[#121413]">{starterKit.name}</span>
                <span className="text-[#3A4A2E] font-bold tabular-nums">₹{starterKit.price.toLocaleString('en-IN')}</span>
              </div>
              <p className="text-[11px] text-[#3F4540]">{starterKit.shortDescription}</p>
              <button
                type="button"
                onClick={() => onAddToCart(starterKit)}
                className="btn-liquid-olive w-full py-2.5 bg-[#3A4A2E] hover:bg-[#2B3821] text-[#F7F5F0] text-xs font-mono-spec uppercase tracking-wider font-semibold rounded-[3px] transition-colors cursor-pointer"
              >
                Add Starter System to Bag
              </button>
            </div>
          </motion.div>
        </div>

        <RoutineBuilder
          onAddMultipleToCart={onAddMultipleToCart}
          onSelectProduct={onSelectProduct}
        />

        <div className="bg-[#181A19] text-[#F7F5F0] p-8 sm:p-12 rounded-[4px] border border-[#3E453D] flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-left">
            <h3 className="text-2xl font-serif-editorial">Want a personalized routine for your exact skin?</h3>
            <p className="text-xs text-[#D6D1C6] max-w-xl">
              Run our 60-second Skin Analyst diagnostic to get custom AM, PM, and post-gym protocols calibrated to your shaving habits and daily sun exposure.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                setCurrentView('skin-analyst');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="px-6 py-3.5 bg-[#F7F5F0] text-[#121413] hover:bg-[#EAE5D9] font-mono-spec text-xs font-semibold uppercase tracking-wider rounded-[3px] flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#3A4A2E]" />
              <span>Run 60s Skin Analyst</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
