import React, { useState, useRef } from 'react';
import { Product, NavView } from '../types';
import { PRODUCTS } from '../data/products';
import { useImageStore } from '../hooks/useImageStore';
import { AegisImage } from './AegisImage';
import {
  Sparkles,
  ArrowRight,
  Sun,
  Moon,
  Check,
  ShieldCheck,
  Clock,
  Star,
  CheckCircle2,
  ShoppingBag,
} from 'lucide-react';
import { motion, AnimatePresence, useScroll, useTransform, useReducedMotion } from 'motion/react';

interface StarterSystemHeroProps {
  onAddToCart: (product: Product, quantity?: number) => void;
  setCurrentView: (view: NavView) => void;
}

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const SPRING_SYNC = { type: 'spring' as const, stiffness: 380, damping: 30 };

interface SystemStepItem {
  step: string;
  role: string;
  product: Product;
  volume: string;
  time: string;
  highlight: string;
  benefit: string;
  finish: string;
}

// Subcomponent for each of the 3 individual system steps
const SynchronizedStepCard: React.FC<{
  item: SystemStepItem;
  index: number;
  isActive: boolean;
  prefersReducedMotion: boolean;
  onSelect: () => void;
  onAddToCart: (product: Product, quantity?: number) => void;
}> = ({ item, index, isActive, prefersReducedMotion, onSelect, onAddToCart }) => {
  const { image } = useImageStore(item.product.id, item.product.image);

  return (
    <motion.div
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect();
        }
      }}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{
        duration: prefersReducedMotion ? 0 : 0.55,
        delay: prefersReducedMotion ? 0 : 0.12 + index * 0.1,
        ease: EDITORIAL_EASE,
      }}
      whileHover={prefersReducedMotion ? undefined : { y: -2 }}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
      className={`relative bg-[#1E211F] border rounded-[3px] p-3.5 flex flex-col justify-between text-left transition-colors duration-300 group/card select-none cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C9B86] ${
        isActive
          ? 'border-[#8C9B86] bg-[#242924]'
          : 'border-[#3E453D] hover:border-[#8C9B86]/60'
      }`}
    >
      {isActive && (
        <motion.div
          layoutId="starterStepCardActiveBar"
          transition={prefersReducedMotion ? { duration: 0 } : SPRING_SYNC}
          className="absolute inset-x-0 top-0 h-[2px] bg-[#8C9B86] rounded-t-[3px] pointer-events-none"
        />
      )}

      <div>
        <div
          className={`aspect-square bg-[#161817] rounded-[3px] overflow-hidden relative mb-3 border transition-colors duration-300 ${
            isActive ? 'border-[#8C9B86]/50' : 'border-[#3E453D]/80 group-hover/card:border-[#8C9B86]/40'
          }`}
        >
          <AegisImage
            src={image}
            alt={item.product.name}
            containerClassName="w-full h-full"
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover/card:scale-105"
            fallbackSrc={`/${item.product.id}.jpg`}
          />
          <div
            className={`absolute top-2 left-2 px-2 py-0.5 text-[9px] font-mono-spec font-semibold tracking-wider rounded-[2px] z-20 border transition-colors ${
              isActive
                ? 'bg-[#526442] text-[#ECEAE4] border-[#8C9B86]'
                : 'bg-[#1A1C1B]/90 text-[#ECEAE4] border-[#3E453D]'
            }`}
          >
            STEP {item.step}
          </div>
        </div>

        <div className="space-y-1.5 mb-3">
          <div className="flex items-center justify-between text-[10px] font-mono-spec font-semibold tracking-wider">
            <span className={isActive ? 'text-[#8C9B86]' : 'text-[#8C9B86]/80'}>
              {item.role}
            </span>
            <span className="text-[#D3C9B8]/80 tabular-nums">{item.time}</span>
          </div>
          <h4 className="text-xs sm:text-sm font-serif-editorial text-[#ECEAE4] font-normal leading-tight group-hover/card:text-[#8C9B86] transition-colors">
            {item.product.name}
          </h4>
          <p className="text-[10px] font-mono-spec text-[#8C9B86]/90 line-clamp-1">
            {item.highlight}
          </p>
          <p className="text-[10.5px] text-[#D3C9B8]/85 line-clamp-2 leading-relaxed">
            {item.benefit}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onAddToCart(item.product, 1);
        }}
        className="w-full mt-2 py-1.5 px-2 bg-[#222523] hover:bg-[#526442] text-[#ECEAE4] border border-[#3E453D] hover:border-[#8C9B86] text-[10px] font-mono-spec uppercase font-semibold tracking-wider rounded-[3px] transition-colors flex items-center justify-center gap-1.5 cursor-pointer tabular-nums"
      >
        <ShoppingBag className="w-3 h-3" />
        <span>Add · ₹{item.product.price.toLocaleString('en-IN')}</span>
      </button>
    </motion.div>
  );
};

export const StarterSystemHero: React.FC<StarterSystemHeroProps> = ({
  onAddToCart,
  setCurrentView
}) => {
  const prefersReducedMotion = !!useReducedMotion();
  const starterBundle = PRODUCTS.find((p) => p.id === 'aegis-starter-bundle') || PRODUCTS[0];
  const washProduct = PRODUCTS.find((p) => p.id === 'aegis-wash') || PRODUCTS[0];
  const hydraProduct = PRODUCTS.find((p) => p.id === 'aegis-hydra') || PRODUCTS[1];
  const shieldProduct = PRODUCTS.find((p) => p.id === 'aegis-shield-matte') || PRODUCTS[2];

  const systemItems: SystemStepItem[] = [
    {
      step: '01',
      role: 'CLEANSE',
      product: washProduct,
      volume: '150 ml',
      time: '30s',
      highlight: '15% Apple Amino Acids + 0.5% BHA',
      benefit: 'Preserves pH 5.5 barrier without post-wash tightness',
      finish: 'Clean, supple, non-stripping'
    },
    {
      step: '02',
      role: 'REPAIR',
      product: hydraProduct,
      volume: '50 ml',
      time: '30s',
      highlight: '2% Hyaluronic + 3% Niacinamide',
      benefit: 'Weightless oil-free hydration with mid-day oil balance',
      finish: 'Instant cooling burst, zero residue'
    },
    {
      step: '03',
      role: 'DEFEND',
      product: shieldProduct,
      volume: '50 ml',
      time: '30s',
      highlight: 'SPF 50+ PA++++ + 1% Ectoin',
      benefit: '100% invisible photoprotection even in thick beard stubble',
      finish: 'Natural matte, zero white cast'
    }
  ];

  const amProtocolSteps = [
    {
      index: 0,
      title: '01 / CLEANSE (30s) · AEGIS WASH',
      spec: 'pH 5.5',
      description:
        'Lather 1 pump with warm water to dissolve overnight oil without drying the skin.',
    },
    {
      index: 1,
      title: '02 / REPAIR (30s) · AEGIS HYDRA',
      spec: 'Oil-Free Gel',
      description:
        'Smooth 2 pumps over damp face and neck to bind hydration and soothe razor friction.',
    },
    {
      index: 2,
      title: '03 / DEFEND (30s) · AEGIS SHIELD MATTE SPF 50',
      spec: 'SPF 50 PA++++',
      description:
        'Apply evenly. Invisible Matte Finish, Zero White Cast, and Oil-Control Polymer Matrix.',
    },
  ];

  const pmProtocolSteps = [
    {
      index: 0,
      title: '01 / PURIFY & UNCLOG (30s) · AEGIS WASH',
      spec: 'Deep Grime Removal',
      description:
        'Cleanses urban particulate matter, sweat, and pollution accumulated through the day.',
    },
    {
      index: 1,
      title: '02 / REPAIR OVERNIGHT (30s) · AEGIS HYDRA',
      spec: '3% Niacinamide',
      description:
        'Double layer before sleep to restore the intercellular lipid matrix and calm irritation.',
    },
  ];

  const sectionRef = useRef<HTMLElement>(null);
  const [activeRoutine, setActiveRoutine] = useState<'am' | 'pm'>('am');
  const [activeStep, setActiveStep] = useState<number>(0);
  const [isAdded, setIsAdded] = useState(false);

  // Subtle GPU-composited parallax for Starter System suite showcase
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start']
  });
  const bannerParallaxY = useTransform(scrollYProgress, [0, 1], [-14, 14]);
  const gridScrollY = useTransform(scrollYProgress, [0, 1], [-18, 18]);

  const { image: storedBundleImg } = useImageStore(
    starterBundle.id,
    starterBundle.image
  );
  const bundleImg = storedBundleImg || '/aegis-starter-bundle.jpg';

  const handleAddBundle = () => {
    onAddToCart(starterBundle, 1);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2000);
  };

  const handleRoutineToggle = (mode: 'am' | 'pm') => {
    setActiveRoutine(mode);
    if (mode === 'pm' && activeStep === 2) {
      setActiveStep(1);
    }
  };

  return (
    <section
      ref={sectionRef}
      id="hero-starter-system-section"
      className="relative py-20 lg:py-28 bg-[#1A1C1B] border-b border-[#3E453D] overflow-hidden text-left"
    >
      {/* Subtle 40px architectural micro-grid matching Hero & Clinical sections */}
      <motion.div
        aria-hidden="true"
        style={prefersReducedMotion ? undefined : { y: gridScrollY }}
        className="absolute -inset-12 opacity-[0.04] pointer-events-none"
      >
        <div
          className="w-full h-full"
          style={{
            backgroundImage:
              'linear-gradient(to right, #ECEAE4 1px, transparent 1px), linear-gradient(to bottom, #ECEAE4 1px, transparent 1px)',
            backgroundSize: '40px 40px'
          }}
        />
      </motion.div>

      {/* Soft botanical olive atmospheric radial depth */}
      <div
        aria-hidden="true"
        className="absolute -top-40 right-0 w-[560px] h-[560px] rounded-full bg-[#526442]/12 blur-[140px] pointer-events-none"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14 lg:space-y-16">
        {/* =============================================================== */}
        {/* SECTION HEADER: Scroll-Triggered Stagger + Progressive Line Draw */}
        {/* =============================================================== */}
        <div className="space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="space-y-4 max-w-3xl">
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.6, ease: EDITORIAL_EASE }}
                className="inline-flex items-center gap-2.5 px-3 py-1.5 bg-[#222523] border border-[#3E453D] rounded-[3px] text-[#8C9B86] text-[10px] font-mono-spec tracking-[0.2em] uppercase font-semibold"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#8C9B86]" />
                <span>THE ESSENTIALS · THE STARTER SYSTEM</span>
              </motion.div>

              <motion.h2
                initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.65,
                  delay: prefersReducedMotion ? 0 : 0.08,
                  ease: EDITORIAL_EASE
                }}
                className="text-3xl sm:text-5xl lg:text-6xl font-serif-editorial font-normal text-[#ECEAE4] leading-[1.08] tracking-tight"
              >
                The Starter <span className="italic text-[#8C9B86]">System.</span>
              </motion.h2>

              <motion.p
                initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.65,
                  delay: prefersReducedMotion ? 0 : 0.16,
                  ease: EDITORIAL_EASE
                }}
                className="text-sm sm:text-base text-[#D3C9B8] leading-relaxed max-w-2xl"
              >
                Three synergistic formulations. Under 3 minutes daily. Zero confusion. Engineered as
                the definitive hero kit for men’s skin — balancing sebum, accelerating post-shave
                barrier recovery, and delivering 100% transparent SPF 50 photoprotection.
              </motion.p>
            </div>

            {/* Quick Credibility Specs */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.6,
                delay: prefersReducedMotion ? 0 : 0.22,
                ease: EDITORIAL_EASE
              }}
              className="flex flex-wrap lg:flex-col items-start lg:items-end gap-3 text-[11px] font-mono-spec"
            >
              <div className="flex items-center gap-2 px-3 py-1.5 bg-[#222523] border border-[#3E453D] rounded-[3px] text-[#ECEAE4] tabular-nums">
                <div className="flex text-[#8C9B86]">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3 h-3 fill-current" />
                  ))}
                </div>
                <span className="font-semibold">5.0 / 5.0</span>
                <span className="text-[#D3C9B8]/75">(528 reviews)</span>
              </div>
              <div className="flex items-center gap-2 text-[#8C9B86] font-semibold uppercase tracking-wider tabular-nums">
                <span className="w-1.5 h-1.5 rounded-[1px] bg-[#8C9B86]" />
                <span>IN STOCK · 60-DAY SUPPLY · SAVE ₹298</span>
              </div>
            </motion.div>
          </div>

          {/* Progressive Hairline Divider Draw */}
          <div className="relative h-px w-full bg-[#3E453D]/40 overflow-hidden">
            <motion.div
              initial={prefersReducedMotion ? false : { scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.9, ease: EDITORIAL_EASE }}
              className="w-full h-full bg-[#8C9B86]/70 origin-left"
            />
          </div>
        </div>

        {/* =============================================================== */}
        {/* MAIN ARCHITECTURAL GRID                                         */}
        {/* =============================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Column: Unified 3-Piece Clinical Suite Showcase (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.65, ease: EDITORIAL_EASE }}
              className="relative bg-[#222523] border border-[#3E453D] rounded-[4px] p-5 sm:p-8 overflow-hidden"
            >
              {/* Top Banner Header */}
              <div className="flex items-center justify-between pb-4 border-b border-[#3E453D] text-[11px] font-mono-spec">
                <div className="flex items-center gap-2 text-[#8C9B86] font-semibold uppercase tracking-wider">
                  <ShieldCheck className="w-4 h-4 text-[#8C9B86]" />
                  <span>UNIFIED 3-PIECE CLINICAL SUITE</span>
                </div>
                <span className="text-[#D3C9B8]/80 tracking-wider uppercase font-semibold tabular-nums">
                  60–75 DAY SUPPLY
                </span>
              </div>

              {/* Central Visual Showcase */}
              <div className="space-y-6 pt-5">
                {/* Primary Showcase Banner */}
                <div className="relative aspect-16/9 sm:aspect-21/9 bg-[#161817] rounded-[3px] overflow-hidden border border-[#3E453D] group/bundle hover:border-[#8C9B86]/60 transition-colors">
                  <motion.div
                    style={prefersReducedMotion ? undefined : { y: bannerParallaxY }}
                    className="w-full h-full"
                  >
                    <AegisImage
                      src={bundleImg}
                      alt="The Starter System"
                      priority={true}
                      containerClassName="w-full h-full"
                      className="scale-105 object-cover transition-transform duration-700 ease-out group-hover/bundle:scale-110"
                      fallbackSrc="/aegis-starter-bundle.jpg"
                    >
                      {/* Bottom Info Bar */}
                      <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-[#1A1C1B]/95 via-[#1A1C1B]/60 to-transparent pointer-events-none flex items-end justify-between z-20">
                        <div>
                          <span className="text-[10px] font-mono-spec font-semibold tracking-[0.16em] text-[#8C9B86] uppercase block">
                            THE HERO KIT
                          </span>
                          <span className="text-sm sm:text-base font-serif-editorial text-[#ECEAE4]">
                            {starterBundle.name}
                          </span>
                        </div>
                        <span className="text-[10px] font-mono-spec text-[#D3C9B8] hidden sm:inline uppercase tabular-nums">
                          Complete 3-Step Protocol · ₹1,699 (Save ₹298)
                        </span>
                      </div>
                    </AegisImage>
                  </motion.div>
                </div>

                {/* Synergistic 3 Formulations Lineup with Progressive Sequence Draw */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-[11px] font-mono-spec text-[#D3C9B8]/80 uppercase">
                    <span className="font-semibold text-[#ECEAE4]">
                      The 3 Synergistic Formulations
                    </span>
                    <span className="text-[#8C9B86] tabular-nums">
                      Step {String(activeStep + 1).padStart(2, '0')} / 03 Selected
                    </span>
                  </div>

                  {/* Progressive Step Connector Track */}
                  <div className="relative h-px w-full bg-[#3E453D] overflow-hidden">
                    <motion.div
                      initial={false}
                      animate={{ scaleX: (activeStep + 1) / systemItems.length }}
                      transition={prefersReducedMotion ? { duration: 0 } : SPRING_SYNC}
                      className="h-full w-full bg-[#8C9B86] origin-left"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-3.5 pt-1">
                    {systemItems.map((item, idx) => (
                      <SynchronizedStepCard
                        key={item.step}
                        item={item}
                        index={idx}
                        isActive={activeStep === idx}
                        prefersReducedMotion={prefersReducedMotion}
                        onSelect={() => setActiveStep(idx)}
                        onAddToCart={onAddToCart}
                      />
                    ))}
                  </div>
                </div>

                {/* Architectural Trio Highlight Strip */}
                <div className="p-4 bg-[#1A1C1B] rounded-[3px] border border-[#3E453D] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
                  <div className="space-y-0.5">
                    <strong className="text-[#ECEAE4] font-mono-spec text-[11px] uppercase tracking-wider block">
                      THE COMPLETE 3-STEP TRIAD
                    </strong>
                    <p className="text-[#D3C9B8]/85 text-[11.5px]">
                      WASH (150ml) + REPAIR (50ml) + SHIELD SPF 50 (50ml). Full-size clinical
                      formulas.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentView('routines');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="text-xs font-mono-spec text-[#8C9B86] hover:text-[#ECEAE4] font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
                  >
                    <span>Explore Daily Routines</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>

            {/* 4 Clinical Pillars Micro-Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
              {[
                { metric: '+94%', label: 'Moisture Retention' },
                { metric: '100%', label: 'Zero Cast in Stubble' },
                { metric: 'pH 5.5', label: 'Acid Mantle Matched' },
                { metric: '< 3 Min', label: 'Daily Time Needed' },
              ].map((pillar, idx) => (
                <motion.div
                  key={pillar.label}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.5,
                    delay: prefersReducedMotion ? 0 : 0.08 * idx,
                    ease: EDITORIAL_EASE,
                  }}
                  className="p-3.5 bg-[#222523] border border-[#3E453D] rounded-[3px] space-y-1.5"
                >
                  <span className="text-[18px] sm:text-[22px] font-mono-spec font-semibold text-[#ECEAE4] block leading-none tabular-nums">
                    {pillar.metric}
                  </span>
                  <span className="text-[10px] font-mono-spec text-[#8C9B86] uppercase tracking-wider block">
                    {pillar.label}
                  </span>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Right Column: Interactive AM/PM Protocol Timeline + Direct Purchase (5 cols) */}
          <div className="lg:col-span-5 space-y-6 text-left">
            {/* AM / PM Interactive Protocol Preview */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.65,
                delay: prefersReducedMotion ? 0 : 0.1,
                ease: EDITORIAL_EASE,
              }}
              className="bg-[#222523] border border-[#3E453D] rounded-[4px] p-6 sm:p-7 space-y-6"
            >
              <div className="flex items-center justify-between pb-3.5 border-b border-[#3E453D] gap-3">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#8C9B86]" />
                  <h3 className="font-serif-editorial text-lg text-[#ECEAE4]">
                    How The System Operates
                  </h3>
                </div>

                {/* Day / Night Toggle */}
                <div className="flex items-center gap-1 bg-[#1A1C1B] border border-[#3E453D] p-1 rounded-[3px]">
                  <button
                    id="hero-routine-am-btn"
                    type="button"
                    onClick={() => handleRoutineToggle('am')}
                    className={`px-2.5 py-1 text-[10px] font-mono-spec uppercase rounded-[2px] transition-colors flex items-center gap-1.5 cursor-pointer tabular-nums ${
                      activeRoutine === 'am'
                        ? 'bg-[#526442] text-[#ECEAE4] font-semibold'
                        : 'text-[#D3C9B8]/75 hover:text-[#ECEAE4]'
                    }`}
                  >
                    <Sun className="w-3 h-3" />
                    <span>AM (90s)</span>
                  </button>
                  <button
                    id="hero-routine-pm-btn"
                    type="button"
                    onClick={() => handleRoutineToggle('pm')}
                    className={`px-2.5 py-1 text-[10px] font-mono-spec uppercase rounded-[2px] transition-colors flex items-center gap-1.5 cursor-pointer tabular-nums ${
                      activeRoutine === 'pm'
                        ? 'bg-[#526442] text-[#ECEAE4] font-semibold'
                        : 'text-[#D3C9B8]/75 hover:text-[#ECEAE4]'
                    }`}
                  >
                    <Moon className="w-3 h-3" />
                    <span>PM (60s)</span>
                  </button>
                </div>
              </div>

              {/* Synchronized Routine Steps List */}
              <AnimatePresence mode="wait">
                {activeRoutine === 'am' ? (
                  <motion.div
                    key="am-flow"
                    initial={prefersReducedMotion ? false : { opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, x: -10 }}
                    transition={{ duration: prefersReducedMotion ? 0 : 0.28, ease: EDITORIAL_EASE }}
                    className="space-y-3 text-xs"
                  >
                    {amProtocolSteps.map((step, idx) => {
                      const isCurrent = activeStep === step.index;
                      return (
                        <motion.button
                          key={step.title}
                          type="button"
                          onClick={() => setActiveStep(step.index)}
                          initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: prefersReducedMotion ? 0 : 0.3,
                            delay: prefersReducedMotion ? 0 : idx * 0.06,
                            ease: EDITORIAL_EASE,
                          }}
                          className={`w-full text-left p-3.5 rounded-[3px] border transition-colors space-y-1 cursor-pointer ${
                            isCurrent
                              ? 'bg-[#282C27] border-[#8C9B86]'
                              : 'bg-[#1A1C1B] border-[#3E453D] hover:border-[#8C9B86]/50'
                          }`}
                        >
                          <div className="flex items-center justify-between text-[10px] font-mono-spec gap-2">
                            <strong className="text-[#ECEAE4] uppercase font-semibold tracking-wider">
                              {step.title}
                            </strong>
                            <span className="text-[#8C9B86] shrink-0">{step.spec}</span>
                          </div>
                          <p className="text-[#D3C9B8]/85 leading-relaxed">{step.description}</p>
                        </motion.button>
                      );
                    })}
                  </motion.div>
                ) : (
                  <motion.div
                    key="pm-flow"
                    initial={prefersReducedMotion ? false : { opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, x: -10 }}
                    transition={{ duration: prefersReducedMotion ? 0 : 0.28, ease: EDITORIAL_EASE }}
                    className="space-y-3 text-xs"
                  >
                    {pmProtocolSteps.map((step, idx) => {
                      const isCurrent = activeStep === step.index;
                      return (
                        <motion.button
                          key={step.title}
                          type="button"
                          onClick={() => setActiveStep(step.index)}
                          initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: prefersReducedMotion ? 0 : 0.3,
                            delay: prefersReducedMotion ? 0 : idx * 0.06,
                            ease: EDITORIAL_EASE,
                          }}
                          className={`w-full text-left p-3.5 rounded-[3px] border transition-colors space-y-1 cursor-pointer ${
                            isCurrent
                              ? 'bg-[#282C27] border-[#8C9B86]'
                              : 'bg-[#1A1C1B] border-[#3E453D] hover:border-[#8C9B86]/50'
                          }`}
                        >
                          <div className="flex items-center justify-between text-[10px] font-mono-spec gap-2">
                            <strong className="text-[#ECEAE4] uppercase font-semibold tracking-wider">
                              {step.title}
                            </strong>
                            <span className="text-[#8C9B86] shrink-0">{step.spec}</span>
                          </div>
                          <p className="text-[#D3C9B8]/85 leading-relaxed">{step.description}</p>
                        </motion.button>
                      );
                    })}

                    <div className="p-3 bg-[#1A1C1B]/70 rounded-[3px] border border-dashed border-[#3E453D] text-center py-2.5 text-[#8C9B86]/80 text-[11px] font-mono-spec">
                      <span>(SPF not required at night)</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Direct Value & Bundle Purchasing Engine */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.65,
                delay: prefersReducedMotion ? 0 : 0.18,
                ease: EDITORIAL_EASE,
              }}
              className="bg-[#222523] border border-[#3E453D] rounded-[4px] p-6 sm:p-7 space-y-6"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono-spec uppercase tracking-wider text-[#8C9B86] font-semibold">
                    SYSTEM FORMULATION SAVINGS
                  </span>
                  <span className="text-[11px] font-mono-spec text-[#8C9B86] font-semibold tabular-nums">
                    14% SAVINGS BUNDLED
                  </span>
                </div>

                <div className="space-y-2 text-xs font-mono-spec border-y border-[#3E453D] py-3.5 tabular-nums">
                  <div className="flex justify-between text-[#D3C9B8]/85">
                    <span>01. AEGIS WASH (150ml)</span>
                    <span>₹499</span>
                  </div>
                  <div className="flex justify-between text-[#D3C9B8]/85">
                    <span>02. AEGIS HYDRA (50ml)</span>
                    <span>₹699</span>
                  </div>
                  <div className="flex justify-between text-[#D3C9B8]/85">
                    <span>03. AEGIS SHIELD MATTE SPF 50 (50ml)</span>
                    <span>₹799</span>
                  </div>
                  <div className="flex justify-between text-[#8C9B86] font-semibold pt-1.5 border-t border-[#3E453D]">
                    <span>Routine Synergy Discount</span>
                    <span>- ₹298</span>
                  </div>
                </div>

                <div className="flex items-baseline justify-between pt-1 tabular-nums">
                  <div>
                    <span className="text-2xl sm:text-3xl font-serif-editorial text-[#ECEAE4] font-normal">
                      ₹1,699
                    </span>
                    <span className="text-[10px] font-mono-spec text-[#D3C9B8]/75 block mt-0.5">
                      ALL TAXES INCLUDED · FREE EXPRESS DELIVERY
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs line-through text-[#D3C9B8]/60 font-mono-spec mr-2">
                      ₹1,997
                    </span>
                    <span className="px-2 py-0.5 bg-[#526442] text-[#ECEAE4] border border-[#8C9B86]/50 text-[10px] font-mono-spec font-semibold rounded-[2px]">
                      SAVE ₹298
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3 pt-1">
                <motion.button
                  id="hero-starter-system-buy-btn"
                  type="button"
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                  onClick={handleAddBundle}
                  className={`w-full py-4 rounded-[3px] font-mono-spec text-xs uppercase tracking-[0.16em] font-semibold transition-colors border flex items-center justify-center gap-2.5 cursor-pointer tabular-nums ${
                    isAdded
                      ? 'bg-[#282C27] text-[#ECEAE4] border-[#8C9B86]'
                      : 'bg-[#526442] hover:bg-[#5E734B] text-[#ECEAE4] border-[#8C9B86]/40'
                  }`}
                >
                  {isAdded ? (
                    <>
                      <Check className="w-4 h-4 text-[#8C9B86]" />
                      <span>ADDED SYSTEM TO BAG</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" />
                      <span>ADD THE COMPLETE STARTER SYSTEM · ₹1,699</span>
                    </>
                  )}
                </motion.button>

                <button
                  id="hero-starter-system-dossier-btn"
                  type="button"
                  onClick={() => {
                    setCurrentView('shop');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="w-full py-2.5 rounded-[3px] bg-transparent hover:bg-[#1A1C1B] text-[#ECEAE4] border border-[#3E453D] hover:border-[#8C9B86] font-mono-spec text-[11px] uppercase tracking-wider font-semibold transition-colors text-center block cursor-pointer"
                >
                  EXPLORE ALL FORMULATIONS &rarr;
                </button>
              </div>

              {/* Trust Badges */}
              <div className="grid grid-cols-2 gap-2 text-[10px] font-mono-spec text-[#D3C9B8]/80 pt-3 border-t border-[#3E453D]">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3 h-3 text-[#8C9B86] shrink-0" />
                  <span>Dermatologist Approved</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3 h-3 text-[#8C9B86] shrink-0" />
                  <span>Fragrance &amp; Alcohol Free</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3 h-3 text-[#8C9B86] shrink-0" />
                  <span>60-Day Money-Back Guarantee</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3 h-3 text-[#8C9B86] shrink-0" />
                  <span>Free Pan-India Shipping</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};
