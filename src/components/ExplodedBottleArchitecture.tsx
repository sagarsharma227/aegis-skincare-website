import React, { useState, useRef, useEffect } from 'react';
import { Product } from '../types';
import { PRODUCTS } from '../data/products';
import { Check, Layers, RotateCcw, ShoppingBag, ShieldCheck } from 'lucide-react';
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion
} from 'motion/react';

interface ExplodedBottleArchitectureProps {
  onAddToCart?: (product: Product, quantity?: number) => void;
}

interface BottleLayerSpec {
  id: string;
  index: string;
  componentName: string;
  telemetryBadge: string;
  materialSpec: string;
  clinicalRole: string;
  align: 'left' | 'right';
}

const BOTTLE_LAYERS: BottleLayerSpec[] = [
  {
    id: 'cap',
    index: '01',
    componentName: 'Outer Anodized Matte Cap',
    telemetryBadge: 'AIRLESS OXIDATION SHIELD',
    materialSpec: 'Anodized Slate Polymer · Hermetic Lip Seal',
    clinicalRole:
      'Blocks UV transmittance and ambient oxygen ingress so sensitive botanicals remain bio-potent through the final pump.',
    align: 'left'
  },
  {
    id: 'collar',
    index: '02',
    componentName: 'Precision Airless Pump Collar',
    telemetryBadge: '3:1:1 CERAMIDE LIPID MATRIX',
    materialSpec: 'Titanium-Tone Actuator · 0.25 ml Check Valve',
    clinicalRole:
      'Calibrated micro-dosing vacuum actuator dispenses exact 0.25 ml emulsion volumes with zero air backflow or contamination.',
    align: 'right'
  },
  {
    id: 'core',
    index: '03',
    componentName: 'Inner Barrier-Emulsion Core Chamber',
    telemetryBadge: '1.0% MADECASSOSIDE + PANTHENOL',
    materialSpec: 'Frosted Sage Polypropylene Piston Reservoir',
    clinicalRole:
      'Houses suspended cooling water-gel actives (1.0% Madecassoside, 2.5%–3.0% Panthenol, Bisabolol) insulated from external heat.',
    align: 'left'
  },
  {
    id: 'vessel',
    index: '04',
    componentName: 'Dark Basalt Glass Vessel',
    telemetryBadge: 'ZERO-ALCOHOL COOLING BASE',
    materialSpec: 'Heavy-Walled UV-Filtered Basalt Glass · 50 ml',
    clinicalRole:
      'Thermal-mass basalt glass reservoir maintains the pH 5.4 cooling gel at skin-calming equilibrium with zero alcohol astringents.',
    align: 'right'
  }
];

const EDITORIAL_EASE = [0.16, 1, 0.3, 1] as const;

export const ExplodedBottleArchitecture: React.FC<ExplodedBottleArchitectureProps> = ({
  onAddToCart
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = !!useReducedMotion();
  const [mode, setMode] = useState<'auto' | 'assembled' | 'exploded'>('auto');
  const [activeLayer, setActiveLayer] = useState<number>(2);
  const [isVisualExploded, setIsVisualExploded] = useState<boolean>(true);
  const [isAdded, setIsAdded] = useState<boolean>(false);

  const aegisAfter = PRODUCTS.find((p) => p.id === 'aegis-after') || PRODUCTS[0];

  // Scroll scrubbing drives separation naturally when in auto mode
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'center center']
  });

  const targetProgress = useMotionValue(prefersReducedMotion ? 1 : 0);

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    if (mode === 'auto' && !prefersReducedMotion) {
      const clamped = Math.max(0, Math.min(1, (latest - 0.18) / 0.62));
      targetProgress.set(clamped);
    }
  });

  useEffect(() => {
    if (mode === 'assembled') {
      targetProgress.set(0);
    } else if (mode === 'exploded') {
      targetProgress.set(1);
    }
  }, [mode, targetProgress]);

  // Tactile spring physics (stiffness: 120, damping: 20)
  const explodeSpring = useSpring(targetProgress, {
    stiffness: 120,
    damping: 20,
    mass: 0.9
  });

  useMotionValueEvent(explodeSpring, 'change', (latest) => {
    setIsVisualExploded(latest >= 0.48);
  });

  // 4 Vertical Layer Axes (GPU transform only)
  const capY = useTransform(explodeSpring, [0, 1], [0, -86]);
  const collarY = useTransform(explodeSpring, [0, 1], [0, -30]);
  const coreY = useTransform(explodeSpring, [0, 1], [0, 26]);
  const vesselY = useTransform(explodeSpring, [0, 1], [0, 82]);

  // Concentric Orbital Calibration Rings & Vector Leader Lines
  const ringScale = useTransform(explodeSpring, [0, 1], [0.84, 1.06]);
  const ringOpacity = useTransform(explodeSpring, [0, 1], [0.22, 0.72]);
  const calloutOpacity = useTransform(explodeSpring, [0.15, 0.58], [0, 1]);
  const leaderScaleX = useTransform(explodeSpring, [0.18, 0.65], [0, 1]);

  const handleToggleMode = (next: 'assembled' | 'exploded') => {
    setMode(next);
  };

  const handleAddAegisAfter = () => {
    if (!onAddToCart) return;
    onAddToCart(aegisAfter, 1);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2000);
  };

  const selectedSpec = BOTTLE_LAYERS[activeLayer];

  return (
    <section
      ref={sectionRef}
      id="aegis-exploded-architecture"
      className="relative py-20 lg:py-28 bg-[#1A1C1B] border-b border-[#3E453D] overflow-hidden text-left"
    >
      {/* 40px Subtle Clinical Micro-Grid (1px lines at 4% opacity) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(to right, #ECEAE4 1px, transparent 1px), linear-gradient(to bottom, #ECEAE4 1px, transparent 1px)',
          backgroundSize: '40px 40px'
        }}
      />

      {/* Soft Botanical Sage-Charcoal ambient radial glow */}
      <div
        aria-hidden="true"
        className="absolute top-1/2 left-1/3 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] rounded-full bg-[#222B24]/70 blur-[130px] pointer-events-none"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Section Editorial Header & Tactile Assembled / Exploded Switch */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.65, ease: EDITORIAL_EASE }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#3E453D]"
        >
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-[10px] font-mono-spec tracking-[0.22em] uppercase text-[#8C9B86] font-semibold">
              <Layers className="w-3.5 h-3.5 text-[#8C9B86]" />
              <span>PRECISION FORMULATION ENGINEERING · AEGIS AFTER</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-serif-editorial font-normal text-[#ECEAE4] leading-[1.08] tracking-tight text-balance">
              Exploded Vessel <span className="italic text-[#8C9B86]">Architecture.</span>
            </h2>
            <p className="text-sm sm:text-base text-[#D3C9B8] leading-relaxed">
              Four hermetically isolated layers engineered to preserve volatile botanicals and
              deliver cooling post-shave lipid recovery at physiological pH 5.4.
            </p>
          </div>

          {/* Interactive Mode Toggle: Assembled vs Exploded Architecture */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div
              role="group"
              aria-label="Bottle Architecture Mode"
              className="inline-flex items-center gap-1 p-1 bg-[#222523] border border-[#3E453D] rounded-[3px]"
            >
              <button
                id="exploded-view-assembled-btn"
                type="button"
                onClick={() => handleToggleMode('assembled')}
                className={`px-3.5 py-2 text-[11px] font-mono-spec uppercase tracking-wider rounded-[2px] transition-colors cursor-pointer whitespace-nowrap ${
                  !isVisualExploded
                    ? 'bg-[#526442] text-[#ECEAE4] font-semibold'
                    : 'text-[#D3C9B8] hover:text-[#ECEAE4]'
                }`}
              >
                Assembled
              </button>
              <button
                id="exploded-view-exploded-btn"
                type="button"
                onClick={() => handleToggleMode('exploded')}
                className={`px-3.5 py-2 text-[11px] font-mono-spec uppercase tracking-wider rounded-[2px] transition-colors cursor-pointer whitespace-nowrap ${
                  isVisualExploded
                    ? 'bg-[#526442] text-[#ECEAE4] font-semibold'
                    : 'text-[#D3C9B8] hover:text-[#ECEAE4]'
                }`}
              >
                Exploded Architecture
              </button>
            </div>

            {mode !== 'auto' && (
              <button
                type="button"
                onClick={() => setMode('auto')}
                className="px-3 py-2 text-[10px] font-mono-spec uppercase tracking-wider text-[#8C9B86] hover:text-[#ECEAE4] bg-[#222523] border border-[#3E453D] rounded-[3px] flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
                title="Re-enable scroll-linked deconstruction"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Scroll Sync</span>
              </button>
            )}
          </div>
        </motion.div>

        {/* Main Architectural Deconstruction Stage + Telemetry Spec Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Stage: Exploded Vertical Bottle CAD Assembly + Orbital Calibration Rings (7 cols) */}
          <div className="lg:col-span-7 relative bg-[#222523] border border-[#3E453D] rounded-[4px] min-h-[500px] sm:min-h-[560px] flex items-center justify-center p-6 sm:p-10 overflow-hidden">
            {/* Subtle corner telemetry metadata */}
            <div className="absolute top-4 left-4 right-4 flex items-center justify-between text-[10px] font-mono-spec text-[#8C9B86] tracking-wider uppercase z-20 pointer-events-none">
              <span>AXIS: Z-01 // 50 ML VESSEL</span>
              <span className="tabular-nums">
                {isVisualExploded ? 'STATE: DECONSTRUCTED' : 'STATE: SEALED'}
              </span>
            </div>

            {/* Concentric Orbital Calibration Rings (surrounding central axis) */}
            <motion.div
              aria-hidden="true"
              style={
                prefersReducedMotion
                  ? undefined
                  : { scale: ringScale, opacity: ringOpacity }
              }
              className="absolute inset-0 flex items-center justify-center pointer-events-none"
            >
              <motion.svg
                viewBox="0 0 420 420"
                className="w-[320px] sm:w-[410px] h-[320px] sm:h-[410px]"
                animate={prefersReducedMotion ? {} : { rotate: 360 }}
                transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
              >
                <circle
                  cx="210"
                  cy="210"
                  r="196"
                  fill="none"
                  stroke="#8C9B86"
                  strokeOpacity="0.24"
                  strokeWidth="1"
                  strokeDasharray="4 6"
                />
                <circle
                  cx="210"
                  cy="210"
                  r="150"
                  fill="none"
                  stroke="#3E453D"
                  strokeOpacity="0.85"
                  strokeWidth="1"
                />
                <circle
                  cx="210"
                  cy="210"
                  r="102"
                  fill="none"
                  stroke="#8C9B86"
                  strokeOpacity="0.3"
                  strokeWidth="1"
                  strokeDasharray="2 5"
                />
              </motion.svg>
            </motion.div>

            {/* Central Vertical Axis Calibration Line */}
            <div
              aria-hidden="true"
              className="absolute inset-y-12 left-1/2 -translate-x-1/2 w-px border-l border-dashed border-[#8C9B86]/35 pointer-events-none"
            />

            {/* Exploded 4-Layer Architectural Bottle Assembly */}
            <div className="relative z-10 flex flex-col items-center justify-center w-full max-w-[540px] py-8">
              {/* LAYER 01: Outer Anodized / Matte Cap */}
              <motion.div
                style={prefersReducedMotion ? undefined : { y: capY }}
                onClick={() => setActiveLayer(0)}
                className="relative flex items-center justify-center cursor-pointer group z-40"
              >
                <div
                  className={`w-20 sm:w-24 h-12 sm:h-14 rounded-t-[4px] rounded-b-[2px] border transition-colors relative overflow-hidden ${
                    activeLayer === 0
                      ? 'bg-[#222B24] border-[#8C9B86] shadow-[0_0_20px_rgba(140,155,134,0.28)]'
                      : 'bg-[#1A1C1B] border-[#3E453D] group-hover:border-[#8C9B86]/70'
                  }`}
                >
                  <div className="inset-x-0 top-0 h-px bg-[#8C9B86]/50 absolute" />
                  <div className="absolute inset-x-2 bottom-2 h-px bg-[#3E453D]" />
                  <span className="absolute inset-0 flex items-center justify-center text-[8px] font-mono-spec text-[#8C9B86] tracking-[0.2em]">
                    01 · CAP
                  </span>
                </div>

                {/* Left Vector Leader + Badge */}
                <motion.div
                  style={
                    prefersReducedMotion
                      ? undefined
                      : { opacity: calloutOpacity }
                  }
                  className="hidden md:flex items-center flex-row-reverse absolute right-full mr-2"
                >
                  <motion.div
                    style={prefersReducedMotion ? undefined : { scaleX: leaderScaleX }}
                    className="w-12 h-px bg-[#8C9B86] origin-right relative"
                  >
                    <span className="absolute left-0 -top-[2px] w-1.5 h-1.5 rounded-full bg-[#8C9B86]" />
                  </motion.div>
                  <div
                    className={`px-2.5 py-1 rounded-[3px] border text-[9.5px] font-mono-spec tracking-wider whitespace-nowrap transition-colors ${
                      activeLayer === 0
                        ? 'bg-[#526442] border-[#8C9B86] text-[#ECEAE4]'
                        : 'bg-[#1A1C1B]/90 border-[#3E453D] text-[#ECEAE4]'
                    }`}
                  >
                    AIRLESS OXIDATION SHIELD
                  </div>
                </motion.div>
              </motion.div>

              {/* LAYER 02: Precision Airless Pump Collar */}
              <motion.div
                style={prefersReducedMotion ? undefined : { y: collarY }}
                onClick={() => setActiveLayer(1)}
                className="relative flex items-center justify-center cursor-pointer group z-30 -mt-px"
              >
                <div
                  className={`w-24 sm:w-28 h-10 sm:h-11 rounded-[2px] border transition-colors relative flex flex-col items-center justify-center ${
                    activeLayer === 1
                      ? 'bg-[#222B24] border-[#8C9B86] shadow-[0_0_20px_rgba(140,155,134,0.28)]'
                      : 'bg-[#282C27] border-[#3E453D] group-hover:border-[#8C9B86]/70'
                  }`}
                >
                  {/* Nozzle spout */}
                  <div className="w-6 h-2 bg-[#526442] border border-[#8C9B86]/60 rounded-[1px] mb-1" />
                  <span className="text-[8px] font-mono-spec text-[#ECEAE4]/85 tracking-[0.16em]">
                    02 · PUMP COLLAR
                  </span>
                </div>

                {/* Right Vector Leader + Badge */}
                <motion.div
                  style={
                    prefersReducedMotion
                      ? undefined
                      : { opacity: calloutOpacity }
                  }
                  className="hidden md:flex items-center absolute left-full ml-2"
                >
                  <motion.div
                    style={prefersReducedMotion ? undefined : { scaleX: leaderScaleX }}
                    className="w-12 h-px bg-[#8C9B86] origin-left relative"
                  >
                    <span className="absolute right-0 -top-[2px] w-1.5 h-1.5 rounded-full bg-[#8C9B86]" />
                  </motion.div>
                  <div
                    className={`px-2.5 py-1 rounded-[3px] border text-[9.5px] font-mono-spec tracking-wider whitespace-nowrap transition-colors ${
                      activeLayer === 1
                        ? 'bg-[#526442] border-[#8C9B86] text-[#ECEAE4]'
                        : 'bg-[#1A1C1B]/90 border-[#3E453D] text-[#ECEAE4]'
                    }`}
                  >
                    3:1:1 CERAMIDE LIPID MATRIX
                  </div>
                </motion.div>
              </motion.div>

              {/* LAYER 03: Inner Barrier-Emulsion Core Chamber */}
              <motion.div
                style={prefersReducedMotion ? undefined : { y: coreY }}
                onClick={() => setActiveLayer(2)}
                className="relative flex items-center justify-center cursor-pointer group z-20 -mt-px"
              >
                <div
                  className={`w-24 sm:w-28 h-24 sm:h-28 rounded-[3px] border transition-colors relative overflow-hidden flex flex-col items-center justify-center ${
                    activeLayer === 2
                      ? 'border-[#8C9B86] shadow-[0_0_24px_rgba(140,155,134,0.3)]'
                      : 'border-[#526442]/80 group-hover:border-[#8C9B86]'
                  }`}
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(82, 100, 66, 0.34) 0%, rgba(34, 43, 36, 0.85) 100%)'
                  }}
                >
                  {/* Suspended gel emulsion spheres */}
                  <div className="w-12 h-12 rounded-full border border-[#8C9B86]/45 bg-[#8C9B86]/15 flex items-center justify-center">
                    <div className="w-5 h-5 rounded-full bg-[#8C9B86]/40 blur-[1px]" />
                  </div>
                  <span className="text-[8px] font-mono-spec text-[#ECEAE4] tracking-[0.14em] mt-2">
                    03 · GEL CORE
                  </span>
                </div>

                {/* Left Vector Leader + Badge */}
                <motion.div
                  style={
                    prefersReducedMotion
                      ? undefined
                      : { opacity: calloutOpacity }
                  }
                  className="hidden md:flex items-center flex-row-reverse absolute right-full mr-2"
                >
                  <motion.div
                    style={prefersReducedMotion ? undefined : { scaleX: leaderScaleX }}
                    className="w-12 h-px bg-[#8C9B86] origin-right relative"
                  >
                    <span className="absolute left-0 -top-[2px] w-1.5 h-1.5 rounded-full bg-[#8C9B86]" />
                  </motion.div>
                  <div
                    className={`px-2.5 py-1 rounded-[3px] border text-[9.5px] font-mono-spec tracking-wider whitespace-nowrap transition-colors ${
                      activeLayer === 2
                        ? 'bg-[#526442] border-[#8C9B86] text-[#ECEAE4]'
                        : 'bg-[#1A1C1B]/90 border-[#3E453D] text-[#ECEAE4]'
                    }`}
                  >
                    1.0% MADECASSOSIDE + PANTHENOL
                  </div>
                </motion.div>
              </motion.div>

              {/* LAYER 04: Dark Basalt Glass Vessel */}
              <motion.div
                style={prefersReducedMotion ? undefined : { y: vesselY }}
                onClick={() => setActiveLayer(3)}
                className="relative flex items-center justify-center cursor-pointer group z-10 -mt-1"
              >
                <div
                  className={`w-28 sm:w-32 h-24 sm:h-28 rounded-t-[2px] rounded-b-[4px] border transition-colors relative overflow-hidden flex flex-col items-center justify-between py-3 ${
                    activeLayer === 3
                      ? 'bg-[#222B24] border-[#8C9B86] shadow-[0_0_24px_rgba(140,155,134,0.28)]'
                      : 'bg-[#161817] border-[#3E453D] group-hover:border-[#8C9B86]/70'
                  }`}
                >
                  <div className="text-center space-y-0.5">
                    <span className="block font-serif-editorial text-[11px] tracking-[0.16em] text-[#ECEAE4]">
                      AEGIS
                    </span>
                    <span className="block font-mono-spec text-[8px] tracking-[0.2em] text-[#8C9B86]">
                      AFTER · 50 ML
                    </span>
                  </div>
                  <div className="w-full px-3">
                    <div className="h-px w-full bg-[#3E453D]" />
                    <span className="block text-center text-[7.5px] font-mono-spec text-[#D3C9B8] pt-1.5 tracking-widest">
                      04 · BASALT VESSEL
                    </span>
                  </div>
                </div>

                {/* Right Vector Leader + Badge */}
                <motion.div
                  style={
                    prefersReducedMotion
                      ? undefined
                      : { opacity: calloutOpacity }
                  }
                  className="hidden md:flex items-center absolute left-full ml-2"
                >
                  <motion.div
                    style={prefersReducedMotion ? undefined : { scaleX: leaderScaleX }}
                    className="w-12 h-px bg-[#8C9B86] origin-left relative"
                  >
                    <span className="absolute right-0 -top-[2px] w-1.5 h-1.5 rounded-full bg-[#8C9B86]" />
                  </motion.div>
                  <div
                    className={`px-2.5 py-1 rounded-[3px] border text-[9.5px] font-mono-spec tracking-wider whitespace-nowrap transition-colors ${
                      activeLayer === 3
                        ? 'bg-[#526442] border-[#8C9B86] text-[#ECEAE4]'
                        : 'bg-[#1A1C1B]/90 border-[#3E453D] text-[#ECEAE4]'
                    }`}
                  >
                    ZERO-ALCOHOL COOLING BASE
                  </div>
                </motion.div>
              </motion.div>
            </div>

            {/* Mobile compact layer badges */}
            <div className="md:hidden absolute bottom-3 inset-x-4 flex flex-wrap justify-center gap-1.5 z-20">
              {BOTTLE_LAYERS.map((layer, idx) => (
                <button
                  key={layer.id}
                  type="button"
                  onClick={() => setActiveLayer(idx)}
                  className={`px-2 py-1 rounded-[2px] border text-[9px] font-mono-spec uppercase tracking-wider cursor-pointer ${
                    activeLayer === idx
                      ? 'bg-[#526442] border-[#8C9B86] text-[#ECEAE4]'
                      : 'bg-[#1A1C1B]/90 border-[#3E453D] text-[#D3C9B8]'
                  }`}
                >
                  {layer.index} · {layer.telemetryBadge}
                </button>
              ))}
            </div>
          </div>

          {/* Right Column: Interactive Layer Dossier & Action Panel (5 cols) */}
          <div className="lg:col-span-5 space-y-5">
            {/* Interactive Layer Selector Stack */}
            <div className="bg-[#222523] border border-[#3E453D] rounded-[4px] p-5 sm:p-6 space-y-3">
              <div className="flex items-center justify-between pb-3 border-b border-[#3E453D] text-[10px] font-mono-spec text-[#8C9B86] uppercase tracking-[0.2em]">
                <span>STRUCTURAL COMPONENT INDEX</span>
                <span className="tabular-nums">04 LAYERS</span>
              </div>

              <div className="space-y-2.5">
                {BOTTLE_LAYERS.map((layer, idx) => {
                  const isSelected = activeLayer === idx;
                  return (
                    <button
                      key={layer.id}
                      type="button"
                      onClick={() => {
                        setActiveLayer(idx);
                        setMode('exploded');
                      }}
                      className={`w-full text-left p-3.5 rounded-[3px] border transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#222B24] border-[#8C9B86]'
                          : 'bg-[#1A1C1B] border-[#3E453D] hover:border-[#8C9B86]/50'
                      }`}
                    >
                      <span className="flex items-center justify-between gap-2 text-[10px] font-mono-spec uppercase tracking-wider">
                        <span className="text-[#A7B69F] font-semibold tabular-nums">
                          {layer.index} / {layer.telemetryBadge}
                        </span>
                      </span>
                      <span className="block text-sm font-serif-editorial text-[#ECEAE4] mt-1">
                        {layer.componentName}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Layer Clinical Specification Readout */}
            <div className="bg-[#222523] border border-[#3E453D] rounded-[4px] p-5 sm:p-6 space-y-4">
              <div className="space-y-1">
                <span className="text-[10px] font-mono-spec uppercase tracking-[0.2em] text-[#A7B69F] block">
                  SELECTED LAYER // {selectedSpec.index}
                </span>
                <h3 className="text-xl font-serif-editorial text-[#ECEAE4]">
                  {selectedSpec.componentName}
                </h3>
                <p className="text-[11px] font-mono-spec text-[#D3C9B8]">
                  {selectedSpec.materialSpec}
                </p>
              </div>

              <p className="text-xs sm:text-sm text-[#D3C9B8] leading-relaxed">
                {selectedSpec.clinicalRole}
              </p>

              <div className="pt-3 border-t border-[#3E453D] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-[10.5px] font-mono-spec text-[#8C9B86]">
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>pH 5.4 · ALCOHOL-FREE</span>
                </div>

                {onAddToCart && (
                  <motion.button
                    type="button"
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                    onClick={handleAddAegisAfter}
                    className={`px-4 py-2.5 rounded-[3px] font-mono-spec text-[11px] uppercase tracking-wider font-semibold transition-colors border flex items-center justify-center gap-2 cursor-pointer tabular-nums whitespace-nowrap ${
                      isAdded
                        ? 'bg-[#222B24] text-[#ECEAE4] border-[#8C9B86]'
                        : 'bg-[#526442] hover:bg-[#5E734B] text-[#ECEAE4] border-[#8C9B86]/45'
                    }`}
                  >
                    {isAdded ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#8C9B86]" />
                        <span>Added to Bag</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>Add AEGIS AFTER · ₹{aegisAfter.price.toLocaleString('en-IN')}</span>
                      </>
                    )}
                  </motion.button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
