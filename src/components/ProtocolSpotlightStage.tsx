import React, { useRef, useState } from 'react';
import { Product } from '../types';
import { PRODUCTS } from '../data/products';
import { resolveProductImage } from '../utils/productImages';
import { AegisImage } from './AegisImage';
import { ArrowRight, Check, ShoppingBag } from 'lucide-react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform
} from 'motion/react';

interface ProtocolSpotlightStageProps {
  stepKey: 'purify' | 'clear' | 'shield';
  onSelectProduct: (productId: string) => void;
  onAddToCart: (product: Product, quantity?: number) => void;
}

interface StepStageConfig {
  id: string;
  productId: string;
  stepIndex: number;
  stepCode: string;
  headline: string;
  tagline: string;
  clinicalSummary: string;
  callouts: { label: string; spec: string }[];
  align: 'left' | 'right';
}

const STAGE_CONFIGS: Record<'purify' | 'clear' | 'shield', StepStageConfig> = {
  purify: {
    id: 'protocol-stage-01-purify',
    productId: 'aegis-purify',
    stepIndex: 0,
    stepCode: 'STEP 01 · PURIFY',
    headline: 'Dissolve Sebum Without Stripping The Acid Mantle.',
    tagline: 'Salicylic + pH-Balanced Gel Architecture',
    clinicalSummary:
      'High-alkaline face washes spike barrier pH and trigger rebound oiliness. AEGIS PURIFY operates at pH 5.0 with 1.5% BHA and 1.0% Zinc PCA to decongest pores cleanly before active treatment.',
    callouts: [
      { label: '1.5% SALICYLIC ACID', spec: 'Penetrates oil-filled pores' },
      { label: '1.0% ZINC PCA', spec: 'Balances surface sebum flux' },
      { label: 'pH 5.0 BUFFERED', spec: 'Preserves lipid barrier integrity' }
    ],
    align: 'left'
  },
  clear: {
    id: 'protocol-stage-02-clear',
    productId: 'aegis-clear',
    stepIndex: 1,
    stepCode: 'STEP 02 · CLEAR',
    headline: 'Target Congestion, Enlarged Pores & Midday Shine.',
    tagline: '10% Niacinamide + 2% BHA + Zinc Co-Factor',
    clinicalSummary:
      'Engineered as a weightless water-gel serum that dries completely matte in 20 seconds—regulating sebocyte output across the T-zone while calming razor bumps without dryness.',
    callouts: [
      { label: '10.0% NIACINAMIDE', spec: 'Refines pore architecture' },
      { label: '2.0% LIPOPHILIC BHA', spec: 'Clears blackheads & plugs' },
      { label: 'CENTELLA + HA', spec: 'Soothes post-shave redness' }
    ],
    align: 'right'
  },
  shield: {
    id: 'protocol-stage-03-shield',
    productId: 'aegis-shield-matte',
    stepIndex: 2,
    stepCode: 'STEP 03 · SHIELD MATTE',
    headline: 'Lock In Results With Invisible Matte UV Defense.',
    tagline: 'Broad-Spectrum SPF 50 PA++++ · Oil-Control Polymer Matrix · Zero White Cast',
    clinicalSummary:
      'Every acne-clearing and pore-refining protocol relies on daily UV defense to prevent post-blemish dark marks. AEGIS SHIELD MATTE SPF 50 combines transparent broad-spectrum filters with an Oil-Control Polymer Matrix for an Invisible Matte Finish and Zero White Cast.',
    callouts: [
      { label: 'BROAD-SPECTRUM SPF 50 PA++++', spec: 'Zero white cast across beards & stubble' },
      { label: 'OIL-CONTROL POLYMER MATRIX', spec: 'Invisible Matte Finish for 8+ hours' },
      { label: '1.0% ZINC PCA + ECTOIN', spec: 'Balances sebum & defends against heat shock' }
    ],
    align: 'left'
  }
};

const STEPS_BAR = [
  { key: 'purify', label: '01 PURIFY', targetId: 'protocol-stage-01-purify' },
  { key: 'clear', label: '02 CLEAR', targetId: 'protocol-stage-02-clear' },
  { key: 'shield', label: '03 SHIELD MATTE', targetId: 'protocol-stage-03-shield' }
];

export const ProtocolSpotlightStage: React.FC<ProtocolSpotlightStageProps> = ({
  stepKey,
  onSelectProduct,
  onAddToCart
}) => {
  const stageRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = !!useReducedMotion();
  const [added, setAdded] = useState(false);

  const cfg = STAGE_CONFIGS[stepKey];
  const product = PRODUCTS.find((p) => p.id === cfg.productId) || PRODUCTS[0];
  const image = resolveProductImage(product.id, product.image);

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start end', 'end start']
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 26,
    mass: 0.3
  });

  const isRightMedia = cfg.align === 'left';

  const bottleY = useTransform(smoothProgress, [0, 0.5, 1], [48, 0, -48]);
  const bottleRotateY = useTransform(
    smoothProgress,
    [0, 0.5, 1],
    isRightMedia ? [-16, 0, 16] : [16, 0, -16]
  );
  const bottleRotateX = useTransform(smoothProgress, [0, 0.5, 1], [6, 0, -6]);
  const bottleScale = useTransform(smoothProgress, [0, 0.5, 1], [0.94, 1.03, 0.96]);
  const bgHaloY = useTransform(smoothProgress, [0, 1], [-36, 36]);
  const calloutOffset = useTransform(smoothProgress, [0, 0.5, 1], [22, 0, -22]);

  const handleQuickAdd = () => {
    onAddToCart(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  };

  return (
    <section
      ref={stageRef}
      id={cfg.id}
      aria-label={`${cfg.stepCode} Protocol Spotlight`}
      className="relative bg-transparent text-[#121413] py-16 lg:py-24 border-b border-[#9E9788] overflow-hidden text-left"
    >

      {/* Synchronized Botanical Radial Aura Behind Bottle */}
      <motion.div
        aria-hidden="true"
        style={prefersReducedMotion ? undefined : { y: bgHaloY }}
        className={`pointer-events-none absolute top-1/2 -translate-y-1/2 w-[380px] h-[380px] rounded-full blur-[90px] opacity-65 ${
          isRightMedia ? 'right-[8%]' : 'left-[8%]'
        }`}
      >
        <div
          className="w-full h-full rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(58, 74, 46, 0.35) 0%, rgba(234, 229, 217, 0) 70%)'
          }}
        />
      </motion.div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Step-by-Step Protocol Progression Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#9E9788]">
          <div className="flex items-center gap-3 sm:gap-5 text-[10.5px] font-mono-spec uppercase tracking-[0.18em]">
            {STEPS_BAR.map((item, idx) => {
              const isCurrent = idx === cfg.stepIndex;
              return (
                <React.Fragment key={item.key}>
                  <button
                    type="button"
                    onClick={() => {
                      document
                        .getElementById(item.targetId)
                        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }}
                    className={`transition-colors cursor-pointer whitespace-nowrap ${
                      isCurrent
                        ? 'text-[#3A4A2E] font-bold underline underline-offset-4 decoration-[#3A4A2E]'
                        : 'text-[#2D332E] hover:text-[#121413]'
                    }`}
                  >
                    {item.label}
                  </button>
                  {idx < STEPS_BAR.length - 1 && (
                    <span aria-hidden="true" className="text-[#3A4A2E]/60">
                      &rarr;
                    </span>
                  )}
                </React.Fragment>
              );
            })}
          </div>

          <span className="text-[10.5px] font-mono-spec text-[#2D332E] uppercase tracking-wider tabular-nums font-medium">
            AEGIS CLEAR ROUTINE · STAGE 0{cfg.stepIndex + 1} / 03
          </span>
        </div>

        {/* Asymmetric 2-Column 3D Bottle Stage + Spec */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div
            className={`lg:col-span-6 space-y-6 ${
              isRightMedia ? 'lg:order-1' : 'lg:order-2'
            }`}
          >
            <div className="space-y-3">
              <p className="text-[11px] font-mono-spec uppercase tracking-[0.22em] text-[#3A4A2E] font-semibold">
                {cfg.stepCode} · {product.name}
              </p>
              <h2 className="font-serif-editorial text-3xl sm:text-4xl lg:text-[2.65rem] text-[#121413] font-normal leading-[1.1] tracking-tight text-balance">
                {cfg.headline}
              </h2>
              <p className="text-xs font-mono-spec uppercase tracking-wider text-[#2D332E] font-medium">
                {cfg.tagline}
              </p>
            </div>

            <p className="text-sm sm:text-[15px] text-[#2D332E] leading-relaxed max-w-xl">
              {cfg.clinicalSummary}
            </p>

            {/* Active Ingredient Callout Lines */}
            <div className="space-y-3 pt-1">
              {cfg.callouts.map((c) => (
                <div
                  key={c.label}
                  className="flex items-center gap-3 pb-2.5 border-b border-[#9E9788]"
                >
                  <span className="w-6 h-px bg-[#3A4A2E] shrink-0" aria-hidden="true" />
                  <span className="text-[11px] font-mono-spec font-semibold text-[#121413] tracking-wider whitespace-nowrap">
                    {c.label}
                  </span>
                  <span className="text-xs text-[#2D332E] truncate">{c.spec}</span>
                </div>
              ))}
            </div>

            {/* Dual Functional Controls */}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleQuickAdd}
                className="btn-liquid-olive px-5 py-3 rounded-[3px] bg-[#3A4A2E] hover:bg-[#2B3821] text-[#F7F5F0] text-xs font-mono-spec uppercase tracking-[0.14em] font-semibold transition-colors inline-flex items-center gap-2 cursor-pointer tabular-nums whitespace-nowrap"
              >
                {added ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Added {product.name.replace('AEGIS ', '')}</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>
                      Add {product.name.replace('AEGIS ', '')} — ₹
                      {product.price.toLocaleString('en-IN')}
                    </span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onSelectProduct(product.id)}
                className="px-4 py-3 rounded-[3px] border border-[#9E9788] bg-[#F7F5F0] hover:border-[#121413] text-[#121413] text-xs font-mono-spec uppercase tracking-[0.14em] font-semibold transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <span>Formula Breakdown</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* 3D Floating Bottle + Architectural Callout Line Column */}
          <div
            className={`lg:col-span-6 [perspective:1200px] ${
              isRightMedia ? 'lg:order-2' : 'lg:order-1'
            }`}
          >
            <div className="relative max-w-md mx-auto">
              <motion.div
                style={prefersReducedMotion ? undefined : { y: calloutOffset }}
                className="mb-3 flex items-center gap-2.5 text-[10px] font-mono-spec text-[#3A4A2E] uppercase tracking-[0.18em] font-semibold"
              >
                <span>{product.phLevel || 'pH Balanced'}</span>
                <span className="h-px flex-1 bg-[#9E9788]" />
                <span className="text-[#2D332E] tabular-nums">{product.volume}</span>
              </motion.div>

              <motion.button
                type="button"
                onClick={() => onSelectProduct(product.id)}
                aria-label={`View clinical details for ${product.name}`}
                style={
                  prefersReducedMotion
                    ? undefined
                    : {
                        y: bottleY,
                        rotateY: bottleRotateY,
                        rotateX: bottleRotateX,
                        scale: bottleScale
                      }
                }
                className="kinetic-card-trace group relative block w-full [isolation:isolate] aspect-[4/3.6] rounded-[4px] overflow-hidden border border-[#9E9788] hover:border-[#3A4A2E] bg-[#181A19] shadow-[0_28px_60px_-24px_rgba(18,20,19,0.34)] cursor-pointer text-left"
              >
                <AegisImage
                  src={image}
                  alt={product.name}
                  containerClassName="w-full h-full pointer-events-none"
                  className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.05]"
                  fallbackSrc={`/${product.id}.jpg`}
                />

                {!prefersReducedMotion && (
                  <motion.span
                    aria-hidden="true"
                    initial={{ x: '-130%' }}
                    whileInView={{ x: ['-130%', '220%'] }}
                    viewport={{ once: false, amount: 0.35 }}
                    transition={{ duration: 1.6, ease: 'easeInOut' }}
                    className="pointer-events-none block absolute inset-y-0 -left-1/3 w-1/2 skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/30 to-transparent"
                  />
                )}

                <span className="pointer-events-none absolute inset-x-0 bottom-0 pt-10 p-4 bg-gradient-to-t from-[#0B0D0C]/95 via-[#0B0D0C]/75 to-transparent flex items-end justify-between text-[#F7F5F0] drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
                  <span className="block">
                    <span className="block font-serif-editorial text-lg leading-tight">
                      {product.name}
                    </span>
                    <span className="block text-[10px] font-mono-spec text-[#D6D1C6] uppercase tracking-wider">
                      {product.formulaSpec.split('+').slice(0, 2).join('+')}
                    </span>
                  </span>
                  <span className="text-xs font-mono-spec font-semibold tabular-nums">
                    ₹{product.price.toLocaleString('en-IN')}
                  </span>
                </span>
              </motion.button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
