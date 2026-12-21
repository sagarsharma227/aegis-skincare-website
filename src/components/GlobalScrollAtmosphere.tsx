import React, { useEffect, useId } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform
} from 'motion/react';

const DEFLECT_SPRING = {
  stiffness: 120,
  damping: 24,
  mass: 0.65
};

const ZONE_CENTERS: ReadonlyArray<{ rx: number; ry: number }> = [
  { rx: 0.08, ry: 0.22 }, // Zone 1: Amber Serum Bottle
  { rx: 0.2, ry: 0.6 }, // Zone 2: Violet Ceramide Hex Molecule
  { rx: 0.45, ry: 0.16 }, // Zone 3: Botanical Emerald-Sage Leaf
  { rx: 0.64, ry: 0.78 }, // Zone 4: Terracotta Clay Cream Jar
  { rx: 0.89, ry: 0.34 } // Zone 5: Mineral Aqua-Teal Droplet
];

const INFLUENCE_RADIUS = 380;
const MAX_DEFLECTION_PX = 28;

/**
 * Full-page skincare & botanical-science kinetic background (z-0, pointer-events-none).
 *
 * Smoothness & Interactive Deflection Architecture:
 * - Viewport is divided into 5 dedicated horizontal lanes (Zone 1 Left -> Zone 5 Right)
 *   so shapes never pile up in the center, while adjacent edges share subtle overlap.
 * - Motion uses orthogonal GPU CSS Lissajous drift layers (aegis-drift-x + aegis-drift-y)
 *   for 60fps continuous horizontal/vertical movement without corner stalls.
 * - Real-time pointer/touch deflection gently pushes nearby floating shapes away from
 *   the cursor via MotionValues + Springs with zero React re-renders.
 */
export const GlobalScrollAtmosphere: React.FC = () => {
  const uid = useId().replace(/:/g, '');
  const prefersReducedMotion = !!useReducedMotion();
  const { scrollYProgress } = useScroll();

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.45
  });

  // Subtle vertical scroll parallax on inner wrappers only (never collides with CSS X/Y drift)
  const parallaxUpSlow = useTransform(smoothProgress, [0, 1], [0, -70]);
  const parallaxDownSlow = useTransform(smoothProgress, [0, 1], [-24, 52]);
  const parallaxUpMid = useTransform(smoothProgress, [0, 1], [16, -90]);

  // Real-time cursor / touch deflection MotionValues + Springs (unconditional Hooks)
  const z1RawX = useMotionValue(0);
  const z1RawY = useMotionValue(0);
  const z2RawX = useMotionValue(0);
  const z2RawY = useMotionValue(0);
  const z3RawX = useMotionValue(0);
  const z3RawY = useMotionValue(0);
  const z4RawX = useMotionValue(0);
  const z4RawY = useMotionValue(0);
  const z5RawX = useMotionValue(0);
  const z5RawY = useMotionValue(0);

  const z1X = useSpring(z1RawX, DEFLECT_SPRING);
  const z1Y = useSpring(z1RawY, DEFLECT_SPRING);
  const z2X = useSpring(z2RawX, DEFLECT_SPRING);
  const z2Y = useSpring(z2RawY, DEFLECT_SPRING);
  const z3X = useSpring(z3RawX, DEFLECT_SPRING);
  const z3Y = useSpring(z3RawY, DEFLECT_SPRING);
  const z4X = useSpring(z4RawX, DEFLECT_SPRING);
  const z4Y = useSpring(z4RawY, DEFLECT_SPRING);
  const z5X = useSpring(z5RawX, DEFLECT_SPRING);
  const z5Y = useSpring(z5RawY, DEFLECT_SPRING);

  useEffect(() => {
    if (prefersReducedMotion || typeof window === 'undefined') return;

    const rawPairs = [
      [z1RawX, z1RawY],
      [z2RawX, z2RawY],
      [z3RawX, z3RawY],
      [z4RawX, z4RawY],
      [z5RawX, z5RawY]
    ] as const;

    let rafId = 0;
    let latestX = 0;
    let latestY = 0;
    let hasPointer = false;

    const applyDeflection = () => {
      rafId = 0;
      if (!hasPointer) {
        for (const [rxVal, ryVal] of rawPairs) {
          rxVal.set(0);
          ryVal.set(0);
        }
        return;
      }

      const vw = window.innerWidth || 1280;
      const vh = window.innerHeight || 800;

      for (let i = 0; i < ZONE_CENTERS.length; i++) {
        const center = ZONE_CENTERS[i];
        const cx = vw * center.rx;
        const cy = vh * center.ry;
        const dx = cx - latestX;
        const dy = cy - latestY;
        const dist = Math.hypot(dx, dy);

        if (dist < INFLUENCE_RADIUS && dist > 0.5) {
          const factor = Math.pow(1 - dist / INFLUENCE_RADIUS, 1.3);
          const magnitude = MAX_DEFLECTION_PX * factor;
          rawPairs[i][0].set((dx / dist) * magnitude);
          rawPairs[i][1].set((dy / dist) * magnitude);
        } else {
          rawPairs[i][0].set(0);
          rawPairs[i][1].set(0);
        }
      }
    };

    const scheduleFrame = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(applyDeflection);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      latestX = e.clientX;
      latestY = e.clientY;
      hasPointer = true;
      scheduleFrame();
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 0) return;
      latestX = e.touches[0].clientX;
      latestY = e.touches[0].clientY;
      hasPointer = true;
      scheduleFrame();
    };

    const handleReset = () => {
      hasPointer = false;
      scheduleFrame();
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('pointerleave', handleReset, { passive: true });
    window.addEventListener('touchend', handleReset, { passive: true });
    window.addEventListener('touchcancel', handleReset, { passive: true });
    window.addEventListener('blur', handleReset);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('pointerleave', handleReset);
      window.removeEventListener('touchend', handleReset);
      window.removeEventListener('touchcancel', handleReset);
      window.removeEventListener('blur', handleReset);
    };
  }, [
    prefersReducedMotion,
    z1RawX,
    z1RawY,
    z2RawX,
    z2RawY,
    z3RawX,
    z3RawY,
    z4RawX,
    z4RawY,
    z5RawX,
    z5RawY
  ]);

  if (prefersReducedMotion) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <svg
          viewBox="0 0 360 440"
          fill="none"
          className="fixed top-[8%] left-[1%] w-[240px] h-[300px] opacity-75"
        >
          <path
            d="M155 44h50v38l22 18v34l34 38c10 12 15 26 15 42v144c0 22-18 40-40 40H124c-22 0-40-18-40-40V214c0-16 5-30 15-42l34-38v-34l22-18V44z"
            fill="rgba(200, 138, 46, 0.1)"
            stroke="rgba(184, 118, 22, 0.36)"
            strokeWidth="2.2"
          />
        </svg>
        <svg
          viewBox="0 0 360 420"
          fill="none"
          className="fixed bottom-[8%] right-[1%] w-[240px] h-[290px] opacity-75"
        >
          <path
            d="M180 28C110 128 64 196 64 268c0 66 52 120 116 120s116-54 116-120C296 196 250 128 180 28z"
            fill="rgba(42, 123, 136, 0.11)"
            stroke="rgba(42, 123, 136, 0.36)"
            strokeWidth="2.2"
          />
        </svg>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* ZONE 1 (Far-Left Lane): Amber-Gold Serum Dropper Bottle */}
      <motion.div
        style={{ x: z1X, y: z1Y }}
        className="fixed top-[6%] sm:top-[10%] lg:top-[6%] left-[0.5%] sm:left-[4%] lg:left-[0.5%] w-[150px] h-[195px] sm:w-[120px] sm:h-[154px] md:w-[156px] md:h-[200px] lg:w-[255px] lg:h-[325px] will-change-transform"
      >
        <motion.div style={{ y: parallaxUpSlow }} className="w-full h-full will-change-transform">
          <div
            className="w-full h-full aegis-drift-x"
            style={
              {
                '--drift-x-min': '-1vw',
                '--drift-x-max': '3.5vw',
                '--dur-x': '11.8s'
              } as React.CSSProperties
            }
          >
            <div
              className="w-full h-full aegis-drift-y"
              style={
                {
                  '--drift-y-min': '-2vh',
                  '--drift-y-max': '12vh',
                  '--drift-rot-a': '-9deg',
                  '--drift-rot-b': '9deg',
                  '--dur-y': '9s'
                } as React.CSSProperties
              }
            >
              <svg viewBox="0 0 360 460" fill="none" className="w-full h-full">
                <defs>
                  <linearGradient id={`serumAmber-${uid}`} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="rgba(224, 166, 75, 0.24)" />
                    <stop offset="100%" stopColor="rgba(184, 118, 22, 0.06)" />
                  </linearGradient>
                </defs>
                <path
                  d="M158 26c0-10 8-18 18-18h8c10 0 18 8 18 18v34h-44V26z"
                  fill="rgba(184, 118, 22, 0.14)"
                  stroke="rgba(184, 118, 22, 0.45)"
                  strokeWidth="2.3"
                />
                <rect
                  x="146"
                  y="60"
                  width="68"
                  height="32"
                  rx="6"
                  fill="rgba(224, 166, 75, 0.12)"
                  stroke="rgba(184, 118, 22, 0.45)"
                  strokeWidth="2.1"
                />
                <path
                  d="M148 92l-46 56c-12 14-18 32-18 50v176c0 28 22 50 50 50h92c28 0 50-22 50-50V198c0-18-6-36-18-50l-46-56H148z"
                  fill={`url(#serumAmber-${uid})`}
                  stroke="rgba(184, 118, 22, 0.44)"
                  strokeWidth="2.4"
                />
                <rect
                  x="108"
                  y="188"
                  width="144"
                  height="168"
                  rx="14"
                  stroke="rgba(184, 118, 22, 0.34)"
                  strokeWidth="1.7"
                  strokeDasharray="6 6"
                />
                <path
                  d="M180 220c-22 30-34 50-34 70a34 34 0 0 0 68 0c0-20-12-40-34-70z"
                  fill="rgba(224, 166, 75, 0.22)"
                  stroke="rgba(184, 118, 22, 0.5)"
                  strokeWidth="2"
                />
              </svg>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* ZONE 2 (Left-Center Lane): Violet Ceramide / Niacinamide Hex Molecule */}
      <motion.div
        style={{ x: z2X, y: z2Y }}
        className="fixed top-[48%] sm:top-[44%] lg:top-[48%] left-[17%] sm:left-[16%] md:left-[18%] lg:left-[17%] w-[165px] h-[165px] sm:w-[126px] sm:h-[126px] md:w-[162px] md:h-[162px] lg:w-[265px] lg:h-[265px] will-change-transform"
      >
        <motion.div style={{ y: parallaxDownSlow }} className="w-full h-full will-change-transform">
          <div
            className="w-full h-full aegis-drift-x"
            style={
              {
                '--drift-x-min': '-3vw',
                '--drift-x-max': '4.5vw',
                '--dur-x': '13s',
                '--delay-x': '-4s'
              } as React.CSSProperties
            }
          >
            <div
              className="w-full h-full aegis-drift-spin"
              style={
                {
                  '--drift-y-min': '-10vh',
                  '--drift-y-max': '8vh',
                  '--dur-y': '19s'
                } as React.CSSProperties
              }
            >
              <svg viewBox="0 0 420 420" fill="none" className="w-full h-full">
                <polygon
                  points="210,56 300,108 300,212 210,264 120,212 120,108"
                  fill="rgba(122, 92, 168, 0.1)"
                  stroke="rgba(110, 82, 158, 0.4)"
                  strokeWidth="2.3"
                />
                <polygon
                  points="210,84 276,122 276,198 210,236 144,198 144,122"
                  stroke="rgba(110, 82, 158, 0.32)"
                  strokeWidth="1.7"
                  strokeDasharray="6 6"
                />
                <polygon
                  points="300,212 372,254 372,336 300,378 228,336 228,254"
                  fill="rgba(122, 92, 168, 0.08)"
                  stroke="rgba(110, 82, 158, 0.36)"
                  strokeWidth="2"
                />
                <path
                  d="M120 212l-54 32M210 56V16M300 108l52-30"
                  stroke="rgba(110, 82, 158, 0.38)"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* ZONE 3 (Upper-Center Lane): Botanical Emerald-Sage Centella Leaf */}
      <motion.div
        style={{ x: z3X, y: z3Y }}
        className="fixed top-[4%] sm:top-[9%] lg:top-[4%] left-[27%] sm:left-[39%] md:left-[38%] lg:left-[38%] w-[140px] h-[170px] sm:w-[120px] sm:h-[146px] md:w-[154px] md:h-[186px] lg:w-[255px] lg:h-[310px] will-change-transform"
      >
        <motion.div style={{ y: parallaxUpMid }} className="w-full h-full will-change-transform">
          <div
            className="w-full h-full aegis-drift-x"
            style={
              {
                '--drift-x-min': '-2.5vw',
                '--drift-x-max': '2vw',
                '--dur-x': '14.5s',
                '--delay-x': '-7s'
              } as React.CSSProperties
            }
          >
            <div
              className="w-full h-full aegis-drift-y"
              style={
                {
                  '--drift-y-min': '-2vh',
                  '--drift-y-max': '6vh',
                  '--drift-rot-a': '-10deg',
                  '--drift-rot-b': '10deg',
                  '--dur-y': '10.5s',
                  '--delay-y': '-3s'
                } as React.CSSProperties
              }
            >
              <svg viewBox="0 0 400 460" fill="none" className="w-full h-full">
                <defs>
                  <linearGradient id={`botanicalSage-${uid}`} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="rgba(76, 152, 88, 0.2)" />
                    <stop offset="100%" stopColor="rgba(58, 112, 68, 0.05)" />
                  </linearGradient>
                </defs>
                <path
                  d="M200 28C294 92 346 184 334 282c-10 74-64 128-134 148-70-20-124-74-134-148C54 184 106 92 200 28z"
                  fill={`url(#botanicalSage-${uid})`}
                  stroke="rgba(58, 128, 72, 0.42)"
                  strokeWidth="2.4"
                />
                <path
                  d="M200 58v372M200 156l66-46M200 226l84-54M200 298l72-46M200 156l-66-46M200 226l-84-54M200 298l-72-46"
                  stroke="rgba(58, 128, 72, 0.36)"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* ZONE 4 (Lower-Right-Center Lane): Terracotta Clay-Rose Cream Jar & Swirl */}
      <motion.div
        style={{ x: z4X, y: z4Y }}
        className="fixed bottom-[5%] sm:bottom-auto sm:top-[46%] lg:top-auto lg:bottom-[10%] left-[49%] sm:left-[47%] md:left-[48%] lg:left-[47%] w-[155px] h-[165px] sm:w-[128px] sm:h-[136px] md:w-[166px] md:h-[176px] lg:w-[265px] lg:h-[280px] will-change-transform"
      >
        <motion.div style={{ y: parallaxDownSlow }} className="w-full h-full will-change-transform">
          <div
            className="w-full h-full aegis-drift-x"
            style={
              {
                '--drift-x-min': '-3vw',
                '--drift-x-max': '2.5vw',
                '--dur-x': '13.8s',
                '--delay-x': '-9s'
              } as React.CSSProperties
            }
          >
            <div
              className="w-full h-full aegis-drift-y"
              style={
                {
                  '--drift-y-min': '-9vh',
                  '--drift-y-max': '2vh',
                  '--drift-rot-a': '8deg',
                  '--drift-rot-b': '-9deg',
                  '--dur-y': '11s',
                  '--delay-y': '-5s'
                } as React.CSSProperties
              }
            >
              <svg viewBox="0 0 420 420" fill="none" className="w-full h-full">
                <defs>
                  <linearGradient id={`clayCream-${uid}`} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="rgba(202, 106, 84, 0.2)" />
                    <stop offset="100%" stopColor="rgba(176, 84, 64, 0.05)" />
                  </linearGradient>
                </defs>
                <rect
                  x="92"
                  y="88"
                  width="236"
                  height="46"
                  rx="14"
                  fill="rgba(202, 106, 84, 0.14)"
                  stroke="rgba(186, 88, 66, 0.44)"
                  strokeWidth="2.3"
                />
                <path
                  d="M76 146h268v132c0 40-32 72-72 72H148c-40 0-72-32-72-72V146z"
                  fill={`url(#clayCream-${uid})`}
                  stroke="rgba(186, 88, 66, 0.42)"
                  strokeWidth="2.4"
                />
                <path
                  d="M108 228c36-26 68 24 102 0s68-26 102 0"
                  stroke="rgba(186, 88, 66, 0.48)"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <path
                  d="M118 268c32-18 62 18 92 0s60-18 92 0"
                  stroke="rgba(186, 88, 66, 0.34)"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* ZONE 5 (Right Lane, clear of Zone 3 Leaf & Zone 4 Jar): Mineral Aqua-Teal Hyaluronic Droplet */}
      <motion.div
        style={{ x: z5X, y: z5Y }}
        className="fixed top-[40%] sm:top-[18%] lg:top-[16%] right-[0.5%] sm:right-[4%] lg:right-[3.5%] xl:right-[5%] w-[140px] h-[170px] sm:w-[118px] sm:h-[144px] md:w-[150px] md:h-[184px] lg:w-[250px] lg:h-[305px] will-change-transform"
      >
        <motion.div style={{ y: parallaxUpSlow }} className="w-full h-full will-change-transform">
          <div
            className="w-full h-full aegis-drift-x"
            style={
              {
                '--drift-x-min': '1vw',
                '--drift-x-max': '-2.5vw',
                '--dur-x': '12.5s',
                '--delay-x': '-2s'
              } as React.CSSProperties
            }
          >
            <div
              className="w-full h-full aegis-drift-y"
              style={
                {
                  '--drift-y-min': '-2vh',
                  '--drift-y-max': '8vh',
                  '--drift-rot-a': '9deg',
                  '--drift-rot-b': '-9deg',
                  '--dur-y': '9.8s',
                  '--delay-y': '-6s'
                } as React.CSSProperties
              }
            >
              <svg viewBox="0 0 360 440" fill="none" className="w-full h-full">
                <defs>
                  <linearGradient id={`aquaDrop-${uid}`} x1="0" y1="0" x2="0.9" y2="1">
                    <stop offset="0%" stopColor="rgba(56, 152, 168, 0.22)" />
                    <stop offset="100%" stopColor="rgba(42, 123, 136, 0.05)" />
                  </linearGradient>
                </defs>
                <path
                  d="M180 24C104 134 54 206 54 282c0 70 56 128 126 128s126-58 126-128C306 206 256 134 180 24z"
                  fill={`url(#aquaDrop-${uid})`}
                  stroke="rgba(42, 123, 136, 0.44)"
                  strokeWidth="2.4"
                />
                <path
                  d="M180 96C130 170 96 220 96 276c0 46 38 84 84 84s84-38 84-84c0-56-34-106-84-180z"
                  stroke="rgba(42, 123, 136, 0.34)"
                  strokeWidth="1.7"
                  strokeDasharray="7 6"
                />
                <path
                  d="M114 252c-2 40 16 74 44 88"
                  stroke="rgba(42, 123, 136, 0.52)"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};
