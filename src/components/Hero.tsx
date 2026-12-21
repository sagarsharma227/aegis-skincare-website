import React, { useEffect, useRef, useState } from 'react';
import { NavView, Product } from '../types';
import { PRODUCTS } from '../data/products';
import { resolveProductImage } from '../utils/productImages';
import { AegisImage } from './AegisImage';
import { ArrowRight, Check, Minus, Plus, ShoppingBag } from 'lucide-react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform
} from 'motion/react';

interface HeroProps {
  setCurrentView: (view: NavView) => void;
  onSelectProduct?: (productId: string) => void;
  onAddToCart?: (product: Product, quantity?: number) => void;
  isCarouselPaused?: boolean;
}

const CINEMATIC_ORBIT_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const CINEMATIC_ORBIT_TRANSITION = {
  duration: 0.28,
  ease: CINEMATIC_ORBIT_EASE
};
const HERO_SHUFFLE_INTERVAL_MS = 2000;
const HERO_ENTRANCE_DURATION = 0.24;
const HERO_ENTRANCE_STAGGER = 0.035;

interface TriadBottleSlot {
  id: 'aegis-purify' | 'aegis-clear' | 'aegis-shield-matte';
  step: string;
}

const TRIAD_SLOTS: TriadBottleSlot[] = [
  {
    id: 'aegis-purify',
    step: '01 PURIFY'
  },
  {
    id: 'aegis-clear',
    step: '02 CLEAR'
  },
  {
    id: 'aegis-shield-matte',
    step: '03 SHIELD'
  }
];

interface HeroPedestalCardProps {
  slot: TriadBottleSlot;
  index: number;
  activeSpotlightIndex: number;
  isDesktop: boolean;
  canHoverPointer: boolean;
  product: Product;
  prefersReducedMotion: boolean;
  onFocusBottle: (index: number) => void;
  onSelectProduct?: (productId: string) => void;
  onHoverChange: (hovered: boolean) => void;
}

const HeroPedestalCard: React.FC<HeroPedestalCardProps> = ({
  slot,
  index,
  activeSpotlightIndex,
  isDesktop,
  canHoverPointer,
  product,
  prefersReducedMotion,
  onFocusBottle,
  onSelectProduct,
  onHoverChange
}) => {
  const image = resolveProductImage(product.id, product.image);
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const [hoverSheenKey, setHoverSheenKey] = useState(0);

  const station = (index - activeSpotlightIndex + 3) % 3;
  const isSpotlight = station === 0;
  const horizontalSpread = isDesktop ? '110%' : '46%';
  const enableCardTilt = canHoverPointer && !prefersReducedMotion && isSpotlight;

  // Desktop-only responsive 3D pointer tilt (max +/-4deg) strictly on active center bottle
  const cardPointerX = useMotionValue(0);
  const cardPointerY = useMotionValue(0);
  const cardTiltY = useSpring(useTransform(cardPointerX, [-0.5, 0.5], [-4, 4]), {
    stiffness: 380,
    damping: 24,
    mass: 0.6
  });
  const cardTiltX = useSpring(useTransform(cardPointerY, [-0.5, 0.5], [4, -4]), {
    stiffness: 380,
    damping: 24,
    mass: 0.6
  });

  useEffect(() => {
    if (!enableCardTilt) {
      cardPointerX.set(0);
      cardPointerY.set(0);
    }
  }, [enableCardTilt, cardPointerX, cardPointerY]);

  const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!enableCardTilt) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    cardPointerX.set(nx);
    cardPointerY.set(ny);
  };

  const handleCardPointerLeave = () => {
    onHoverChange(false);
    cardPointerX.set(0);
    cardPointerY.set(0);
  };

  const targetTransform = prefersReducedMotion
    ? {
        x: station === 0 ? '0%' : station === 1 ? horizontalSpread : `-${horizontalSpread}`,
        y: station === 0 ? 0 : 16,
        scale: station === 0 ? 1 : 0.87,
        rotateY: 0,
        opacity: station === 0 ? 1 : 0.91,
        zIndex: station === 0 ? 30 : 15
      }
    : station === 0
      ? {
          x: '0%',
          y: 0,
          scale: 1,
          rotateY: 0,
          opacity: 1,
          zIndex: 30
        }
      : station === 1
        ? {
            x: horizontalSpread,
            y: isDesktop ? 22 : 16,
            scale: 0.87,
            rotateY: isDesktop ? -11 : -5,
            opacity: 0.91,
            zIndex: 18
          }
        : {
            x: `-${horizontalSpread}`,
            y: isDesktop ? 22 : 16,
            scale: 0.87,
            rotateY: isDesktop ? 11 : 5,
            opacity: 0.91,
            zIndex: 12
          };

  return (
    <motion.div
      animate={targetTransform}
      transition={prefersReducedMotion ? { duration: 0.16 } : CINEMATIC_ORBIT_TRANSITION}
      onMouseEnter={() => {
        onHoverChange(true);
        if (canHoverPointer && !prefersReducedMotion && isSpotlight) {
          setHoverSheenKey((k) => k + 1);
        }
      }}
      onMouseLeave={handleCardPointerLeave}
      onPointerMove={handleCardPointerMove}
      onPointerDown={() => onHoverChange(true)}
      className="absolute left-1/2 top-4 sm:top-6 -translate-x-1/2 w-[184px] sm:w-[228px] md:w-[248px] lg:w-[282px] flex flex-col items-center will-change-transform"
    >
      {/* Brisk, subtle 4px vertical breathing float strictly on centered focal bottle */}
      <motion.div
        animate={
          isSpotlight && !prefersReducedMotion
            ? { y: [0, -4, 0] }
            : { y: 0 }
        }
        transition={
          isSpotlight && !prefersReducedMotion
            ? { duration: 3.4, repeat: Infinity, ease: CINEMATIC_ORBIT_EASE }
            : { duration: 0.24, ease: CINEMATIC_ORBIT_EASE }
        }
        style={
          enableCardTilt
            ? { rotateX: cardTiltX, rotateY: cardTiltY, transformPerspective: 1000 }
            : undefined
        }
        className="w-full will-change-transform"
      >
        <div className="relative w-full">
          <button
            type="button"
            onPointerDown={(e) => {
              onHoverChange(true);
              pointerStartRef.current = { x: e.clientX, y: e.clientY };
            }}
            onClick={(e) => {
              const start = pointerStartRef.current;
              pointerStartRef.current = null;
              if (start) {
                const dist = Math.hypot(e.clientX - start.x, e.clientY - start.y);
                if (dist > 12) return;
              }
              if (onSelectProduct) {
                onSelectProduct(product.id);
              } else if (!isSpotlight) {
                onFocusBottle(index);
              }
            }}
            aria-label={`View details for ${product.name} (${slot.step})`}
            className={`group relative w-full [isolation:isolate] overflow-hidden rounded-t-[5px] rounded-b-[2px] border bg-[#141615] transition-[border-color,box-shadow,filter] duration-300 ease-out cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A4A2E] ${
              isSpotlight
                ? 'aspect-[4/4.65] border-[#A7B69F] brightness-100 shadow-[0_32px_68px_-16px_rgba(8,10,9,0.85)]'
                : 'aspect-[4/4.5] border-[#525B50] brightness-[0.96] hover:brightness-100 hover:border-[#8C9B86] shadow-[0_20px_44px_-20px_rgba(8,10,9,0.55)]'
            }`}
          >
            <AegisImage
              src={image}
              alt={product.name}
              priority={true}
              containerClassName="w-full h-full pointer-events-none"
              className="w-full h-full object-cover transition-transform duration-350 ease-out group-hover:scale-[1.03]"
              fallbackSrc={`/images/products/${product.id}.jpg`}
            />

            {/* Single Brisk Diagonal Specular Sheen on Active Card Focus/Hover */}
            {!prefersReducedMotion && isSpotlight && (
              <span
                key={`sheen-${activeSpotlightIndex}-${hoverSheenKey}-${slot.id}`}
                aria-hidden="true"
                className="aegis-glass-sheen-sweep pointer-events-none block absolute inset-y-0 -left-1/2 w-2/3 bg-gradient-to-r from-transparent via-white/45 to-transparent"
              />
            )}

            {/* Darker Contrast Gradient Scrim Behind Label Strip — Full Un-truncated Name + Price */}
            <span className="pointer-events-none absolute inset-x-0 bottom-0 pt-14 sm:pt-16 px-3 pb-3 sm:px-4 sm:pb-3.5 bg-gradient-to-t from-[#0B0D0C]/98 via-[#0B0D0C]/86 to-transparent flex flex-col sm:flex-row sm:items-end justify-between gap-1 sm:gap-2 text-left">
              <motion.span
                initial={prefersReducedMotion ? false : { opacity: 0.9, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.22,
                  delay: prefersReducedMotion ? 0 : index * 0.025,
                  ease: CINEMATIC_ORBIT_EASE
                }}
                className="font-serif-editorial text-[11px] sm:text-[12.5px] md:text-[13.5px] lg:text-[14.5px] text-[#F7F5F0] drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] leading-[1.18] min-w-0 flex-1 whitespace-normal break-words"
              >
                {product.name}
              </motion.span>
              <motion.span
                initial={prefersReducedMotion ? false : { opacity: 0.9, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.22,
                  delay: prefersReducedMotion ? 0 : 0.04 + index * 0.025,
                  ease: CINEMATIC_ORBIT_EASE
                }}
                className="text-[10.5px] sm:text-xs font-mono-spec text-[#F7F5F0] drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] font-semibold tabular-nums shrink-0 leading-none sm:pb-0.5"
              >
                ₹{product.price.toLocaleString('en-IN')}
              </motion.span>
            </span>
          </button>

          {/* Architectural Precision Corner Registration Brackets on Active Spotlight Bottle */}
          {isSpotlight && (
            <div aria-hidden="true" className="pointer-events-none">
              <span className="absolute -top-1.5 -left-1.5 w-3.5 h-3.5 border-t-2 border-l-2 border-[#9CAF88]/85 transition-opacity duration-300" />
              <span className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 border-t-2 border-r-2 border-[#9CAF88]/85 transition-opacity duration-300" />
              <span className="absolute -bottom-1.5 -left-1.5 w-3.5 h-3.5 border-b-2 border-l-2 border-[#9CAF88]/85 transition-opacity duration-300" />
              <span className="absolute -bottom-1.5 -right-1.5 w-3.5 h-3.5 border-b-2 border-r-2 border-[#9CAF88]/85 transition-opacity duration-300" />
            </div>
          )}
        </div>

        {/* Architectural Floating Glass-Slab Plinth */}
        <div
          aria-hidden="true"
          className={`mx-auto h-2.5 sm:h-3 w-[94%] rounded-b-[4px] border-x border-b backdrop-blur-md transition-colors duration-250 ${
            isSpotlight
              ? 'bg-gradient-to-b from-[#A7B69F]/45 to-[#1F2320]/90 border-[#A7B69F]/70'
              : 'bg-gradient-to-b from-[#3E453D]/45 to-[#181A19]/90 border-[#3E453D]'
          }`}
        />
      </motion.div>

      {/* Grounded Contact Shadow Pool */}
      <motion.div
        aria-hidden="true"
        animate={{
          scaleX: isSpotlight ? 1.08 : 0.82,
          opacity: isSpotlight ? 0.58 : 0.25
        }}
        transition={CINEMATIC_ORBIT_TRANSITION}
        className="mt-3 h-3 w-3/4 rounded-full bg-[#090B0A] blur-md"
      />
    </motion.div>
  );
};

export const Hero: React.FC<HeroProps> = ({
  setCurrentView,
  onSelectProduct,
  onAddToCart,
  isCarouselPaused = false
}) => {
  const heroRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = !!useReducedMotion();
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  const [activeSpotlightIndex, setActiveSpotlightIndex] = useState(1);
  const [manualResetNonce, setManualResetNonce] = useState(0);
  const [isStageHovered, setIsStageHovered] = useState(false);
  const [isStageFocused, setIsStageFocused] = useState(false);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );
  const [canHoverPointer, setCanHoverPointer] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(hover: hover) and (pointer: fine)').matches
      : false
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const widthMq = window.matchMedia('(min-width: 768px)');
    const pointerMq = window.matchMedia('(hover: hover) and (pointer: fine)');

    const update = () => {
      setIsDesktop(widthMq.matches);
      setCanHoverPointer(pointerMq.matches);
    };

    update();
    widthMq.addEventListener('change', update);
    pointerMq.addEventListener('change', update);
    return () => {
      widthMq.removeEventListener('change', update);
      pointerMq.removeEventListener('change', update);
    };
  }, []);

  // Auto-advance carousel with clean pause-on-hover, pause-on-focus, pause-while-modal-open, and timer reset on manual selection
  useEffect(() => {
    if (
      prefersReducedMotion ||
      isStageHovered ||
      isStageFocused ||
      isCarouselPaused
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveSpotlightIndex((prev) => (prev + 1) % TRIAD_SLOTS.length);
    }, HERO_SHUFFLE_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [
    prefersReducedMotion,
    isStageHovered,
    isStageFocused,
    isCarouselPaused,
    activeSpotlightIndex,
    manualResetNonce
  ]);

  const handleManualSelectIndex = (idx: number) => {
    setActiveSpotlightIndex(idx);
    setManualResetNonce((n) => n + 1);
  };

  const clearRoutineProduct =
    PRODUCTS.find((p) => p.id === 'aegis-clear-routine') || PRODUCTS[0];
  const purifyProduct = PRODUCTS.find((p) => p.id === 'aegis-purify') || PRODUCTS[0];
  const clearSerumProduct = PRODUCTS.find((p) => p.id === 'aegis-clear') || PRODUCTS[0];
  const shieldMatteProduct =
    PRODUCTS.find((p) => p.id === 'aegis-shield-matte') || PRODUCTS[0];

  const triadProducts: Record<TriadBottleSlot['id'], Product> = {
    'aegis-purify': purifyProduct,
    'aegis-clear': clearSerumProduct,
    'aegis-shield-matte': shieldMatteProduct
  };

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start']
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 280,
    damping: 26,
    mass: 0.24
  });

  const washY = useTransform(smoothProgress, [0, 1], [0, -48]);
  const ringScale = useTransform(smoothProgress, [0, 1], [0.94, 1.32]);
  const ringRotate = useTransform(smoothProgress, [0, 1], [0, 56]);
  const stageY = useTransform(smoothProgress, [0, 1], [0, -28]);

  const handleAddClearRoutine = () => {
    if (!onAddToCart) return;
    onAddToCart(clearRoutineProduct, quantity);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1600);
  };

  const handleExploreFormulations = () => {
    const target = document.getElementById('aegis-home-formulations');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    } else {
      setCurrentView('shop');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <section
      ref={heroRef}
      id="aegis-hero"
      aria-label="AEGIS CLEAR ROUTINE Flagship Hero Showcase"
      className="relative bg-transparent text-[#070908] border-b border-[#7C7567] pt-12 sm:pt-14 lg:pt-18 pb-16 sm:pb-20 lg:pb-22 overflow-hidden select-none"
    >
      {/* Subtle Radial Olive Depth Aura Behind Hero Copy */}
      <motion.div
        aria-hidden="true"
        style={prefersReducedMotion ? undefined : { y: washY }}
        className="absolute inset-0 z-0 pointer-events-none"
      >
        <div
          className="w-full h-full"
          style={{
            background:
              'radial-gradient(ellipse 80% 62% at 50% 68%, rgba(58, 74, 46, 0.14) 0%, rgba(122, 139, 116, 0.06) 46%, rgba(234, 229, 217, 0) 78%)'
          }}
        />
      </motion.div>

      {/* FOREGROUND HERO COPY (Fast Snappy Mount + Zero Blank Flash) + 3-PRODUCT PEDESTAL STAGE */}
      <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 lg:space-y-14">
        <div className="max-w-3xl mx-auto text-center space-y-4 sm:space-y-5 opacity-100">
          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0.9, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.2, ease: CINEMATIC_ORBIT_EASE }}
            className="text-[10.5px] sm:text-[11px] font-mono-spec uppercase tracking-[0.22em] text-[#36462A] font-bold"
          >
            THE HERO KIT · 3-STEP CLARIFYING PROTOCOL · SAVE ₹78
          </motion.p>

          <motion.h1
            data-hero-immediate="true"
            initial={prefersReducedMotion ? false : { opacity: 0.9, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0 : HERO_ENTRANCE_DURATION,
              ease: CINEMATIC_ORBIT_EASE
            }}
            className="font-serif-editorial text-4xl sm:text-5xl lg:text-[4rem] text-[#070908] font-normal leading-[1.05] tracking-tight text-balance opacity-100 will-change-transform"
          >
            AEGIS CLEAR ROUTINE
          </motion.h1>

          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0.9, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0 : HERO_ENTRANCE_DURATION,
              delay: prefersReducedMotion ? 0 : HERO_ENTRANCE_STAGGER,
              ease: CINEMATIC_ORBIT_EASE
            }}
            className="text-sm sm:text-base text-[#191E1A] max-w-xl mx-auto leading-relaxed font-medium opacity-100 will-change-transform"
          >
            Purify pores, balance oil, and lock down matte SPF 50 all day.
          </motion.p>

          {/* Primary Purchase Control + Secondary Formulations Link */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0.82, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0 : HERO_ENTRANCE_DURATION,
              delay: prefersReducedMotion ? 0 : HERO_ENTRANCE_STAGGER * 2,
              ease: CINEMATIC_ORBIT_EASE
            }}
            className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3.5 sm:gap-4 opacity-100 will-change-transform"
          >
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <div className="inline-flex items-center rounded-[3px] bg-[#F7F5F0] border border-[#8E8879] p-0.5 shadow-2xs">
                <button
                  id="hero-qty-decrease"
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  aria-label="Decrease routine quantity"
                  className="w-11 h-11 rounded-[2px] flex items-center justify-center text-[#0B0D0C] hover:bg-[#E2DCD0] disabled:opacity-40 transition-colors cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-9 text-center text-xs font-mono-spec font-bold text-[#0B0D0C] tabular-nums">
                  {quantity}
                </span>
                <button
                  id="hero-qty-increase"
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  disabled={quantity >= 10}
                  aria-label="Increase routine quantity"
                  className="w-11 h-11 rounded-[2px] flex items-center justify-center text-[#0B0D0C] hover:bg-[#E2DCD0] disabled:opacity-40 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <motion.button
                id="hero-add-clear-routine-btn"
                type="button"
                onClick={handleAddClearRoutine}
                initial={prefersReducedMotion ? false : { opacity: 0.84, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.32,
                  delay: prefersReducedMotion ? 0 : HERO_ENTRANCE_STAGGER * 2.5,
                  ease: CINEMATIC_ORBIT_EASE
                }}
                className="btn-liquid-olive px-6 py-3 rounded-[3px] text-[#F7F5F0] font-mono-spec text-xs uppercase tracking-[0.12em] font-semibold transition-colors shadow-sm flex items-center gap-2.5 cursor-pointer tabular-nums whitespace-nowrap bg-[#3A4A2E] hover:bg-[#2B3821] opacity-100"
              >
                {justAdded ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Added Clear Routine to Bag</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    <span>
                      Add Hero 3-Step Kit — ₹
                      {(clearRoutineProduct.price * quantity).toLocaleString('en-IN')}
                    </span>
                  </>
                )}
              </motion.button>
            </div>

            <motion.button
              id="hero-explore-formulations-btn"
              type="button"
              onClick={handleExploreFormulations}
              initial={prefersReducedMotion ? false : { opacity: 0.84, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.32,
                delay: prefersReducedMotion ? 0 : HERO_ENTRANCE_STAGGER * 3,
                ease: CINEMATIC_ORBIT_EASE
              }}
              className="px-4 py-3 text-xs font-mono-spec uppercase tracking-[0.14em] font-bold text-[#0B0D0C] hover:text-[#2B3821] inline-flex items-center gap-1.5 underline underline-offset-4 decoration-[#0B0D0C]/70 hover:decoration-[#2B3821] transition-colors cursor-pointer whitespace-nowrap opacity-100"
            >
              <span>Explore Formulations</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </motion.button>
          </motion.div>
        </div>

        {/* 3-BOTTLE INTERACTIVE 3D GLASS-SLAB PEDESTAL SHOWCASE */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0.86, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: prefersReducedMotion ? 0 : HERO_ENTRANCE_DURATION,
            delay: prefersReducedMotion ? 0 : HERO_ENTRANCE_STAGGER * 3.5,
            ease: CINEMATIC_ORBIT_EASE
          }}
          style={prefersReducedMotion ? undefined : { y: stageY }}
          onMouseEnter={() => setIsStageHovered(true)}
          onMouseLeave={() => setIsStageHovered(false)}
          onFocusCapture={() => setIsStageFocused(true)}
          onBlurCapture={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
              setIsStageFocused(false);
            }
          }}
          className="relative rounded-[4px] border border-[#3E453D] bg-[#181A19] px-4 sm:px-8 pt-6 sm:pt-7 pb-6 sm:pb-7 shadow-[0_32px_72px_-24px_rgba(18,20,19,0.52)] overflow-hidden will-change-transform"
        >
          {/* Deep Forest-Olive Radial Illumination & Subtle Architectural Grid */}
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(ellipse 68% 66% at 50% 52%, rgba(58, 74, 46, 0.72) 0%, rgba(32, 35, 33, 0.92) 55%, #181A19 100%)'
            }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-[0.09] pointer-events-none"
            style={{
              backgroundImage:
                'linear-gradient(to right, #F7F5F0 1px, transparent 1px), linear-gradient(to bottom, #F7F5F0 1px, transparent 1px)',
              backgroundSize: '40px 40px'
            }}
          />

          {/* Clean Compact Stage Top Label */}
          <div className="relative z-20 flex items-center justify-between gap-3 pb-4 border-b border-[#3E453D] text-[10px] font-mono-spec uppercase tracking-[0.2em]">
            <span className="text-[#9CAF88] font-semibold">THE HERO KIT · CLEAR ROUTINE</span>
          </div>

          {/* Precision Corner Stage Brackets */}
          <span aria-hidden="true" className="pointer-events-none absolute top-2.5 left-2.5 w-3 h-3 border-t border-l border-[#9CAF88]/55 z-20" />
          <span aria-hidden="true" className="pointer-events-none absolute top-2.5 right-2.5 w-3 h-3 border-t border-r border-[#9CAF88]/55 z-20" />
          <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 left-2.5 w-3 h-3 border-b border-l border-[#9CAF88]/55 z-20" />
          <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 right-2.5 w-3 h-3 border-b border-r border-[#9CAF88]/55 z-20" />

          {/* Scroll-Linked + Ambient Concentric Architectural Drafting Rings Behind Floating Pedestals */}
          <motion.div
            aria-hidden="true"
            style={
              prefersReducedMotion
                ? undefined
                : { scale: ringScale, rotate: ringRotate }
            }
            className="pointer-events-none absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] sm:w-[520px] sm:h-[520px] lg:w-[660px] lg:h-[660px] flex items-center justify-center z-0 will-change-transform"
          >
            <div className="w-full h-full rounded-full border border-[#8C9B86]/32" />
            <motion.div
              animate={prefersReducedMotion ? undefined : { rotate: [0, 360] }}
              transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
              className="absolute w-[74%] h-[74%] rounded-full border border-dashed border-[#8C9B86]/42 will-change-transform"
            />
            <motion.div
              animate={prefersReducedMotion ? undefined : { scale: [1, 1.045, 1], opacity: [0.55, 0.85, 0.55] }}
              transition={{ duration: 6.5, repeat: Infinity, ease: CINEMATIC_ORBIT_EASE }}
              className="absolute w-[48%] h-[48%] rounded-full border border-[#F7F5F0]/22 bg-[#3A4A2E]/24 will-change-transform"
            />
          </motion.div>

          {/* Subtle High-Tech Ambient Optical Scan Sweep Across Hero Stage */}
          {!prefersReducedMotion && (
            <>
              <motion.div
                aria-hidden="true"
                initial={{ y: '-20%', opacity: 0 }}
                animate={{ y: ['0%', '100%'], opacity: [0, 0.35, 0] }}
                transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
                className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-transparent via-[#9CAF88]/10 to-transparent z-0 will-change-transform"
              />
              <div
                aria-hidden="true"
                className="aegis-optical-sweep pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-[#9CAF88]/12 to-transparent z-0"
              />
            </>
          )}

          {/* Horizontal Glass Shelf Horizon Line Behind Bottles */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-8 bottom-[132px] sm:bottom-[140px] h-px bg-gradient-to-r from-transparent via-[#9CAF88]/45 to-transparent z-0 overflow-hidden"
          >
            {!prefersReducedMotion && (
              <motion.span
                aria-hidden="true"
                initial={{ x: '-100%', opacity: 0.25 }}
                animate={{ x: '200%', opacity: [0.15, 0.85, 0.15] }}
                transition={{
                  duration: 6.5,
                  repeat: Infinity,
                  ease: CINEMATIC_ORBIT_EASE
                }}
                className="block h-full w-1/3 bg-gradient-to-r from-transparent via-[#F7F5F0]/80 to-transparent will-change-transform"
              />
            )}
          </div>

          {/* Interactive 3-Product Floating Pedestal Stage */}
          <div className="relative z-10 max-w-5xl mx-auto h-[290px] sm:h-[345px] md:h-[375px] lg:h-[415px] [perspective:1400px]">
            {TRIAD_SLOTS.map((slot, index) => (
              <HeroPedestalCard
                key={slot.id}
                slot={slot}
                index={index}
                activeSpotlightIndex={activeSpotlightIndex}
                isDesktop={isDesktop}
                canHoverPointer={canHoverPointer}
                product={triadProducts[slot.id]}
                prefersReducedMotion={prefersReducedMotion}
                onFocusBottle={handleManualSelectIndex}
                onSelectProduct={onSelectProduct}
                onHoverChange={setIsStageHovered}
              />
            ))}
          </div>

          {/* Bottom-Left Step Selector Only */}
          <div className="relative z-20 mt-4 pt-4 border-t border-[#3E453D] flex items-center justify-start">
            <div className="flex flex-wrap items-center gap-5 sm:gap-7 text-[10px] font-mono-spec uppercase tracking-[0.16em]">
              {TRIAD_SLOTS.map((slot, idx) => {
                const isCurrent = idx === activeSpotlightIndex;
                return (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => handleManualSelectIndex(idx)}
                    className={`relative pb-2 transition-colors cursor-pointer ${
                      isCurrent
                        ? 'text-[#F7F5F0] font-bold'
                        : 'text-[#EAE5D9] hover:text-[#F7F5F0]'
                    }`}
                  >
                    <span>{slot.step}</span>
                    {isCurrent && (
                      <motion.span
                        layoutId="heroActiveStepBar"
                        transition={
                          prefersReducedMotion
                            ? { duration: 0.1 }
                            : { duration: 0.36, ease: CINEMATIC_ORBIT_EASE }
                        }
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-[#9CAF88]"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
