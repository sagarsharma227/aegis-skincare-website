import React from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity
} from 'motion/react';

/**
 * Full-Page Continuous Top-to-Bottom Ambient Background Motion Layer (z-0, pointer-events-none)
 * Visible architectural scroll rails, drifting diagonal light beams, rotating geometric mineral
 * medallions, mineral/sage orbs, and parallax topographic waves synchronized with scroll progress.
 */
export const GlobalScrollAtmosphere: React.FC = () => {
  const prefersReducedMotion = !!useReducedMotion();
  const { scrollY, scrollYProgress } = useScroll();
  const scrollVelocity = useVelocity(scrollY);

  const smoothVelocity = useSpring(scrollVelocity, {
    stiffness: 180,
    damping: 26,
    mass: 0.35
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 26,
    mass: 0.35
  });

  // Architectural Grid & Light Beams
  const gridY = useTransform(smoothProgress, [0, 1], [0, -240]);
  const gridX = useTransform(smoothProgress, [0, 1], [0, 72]);
  const beamOneY = useTransform(smoothProgress, [0, 1], [-120, 420]);
  const beamTwoY = useTransform(smoothProgress, [0, 1], [280, -340]);

  // Parallax Topographic Waves
  const waveTopY = useTransform(smoothProgress, [0, 1], [-30, -280]);
  const waveBottomY = useTransform(smoothProgress, [0, 1], [90, -210]);
  const waveMidX = useTransform(smoothProgress, [0, 1], [-48, 56]);

  // Mineral & Botanical Orbs
  const orbOliveY = useTransform(smoothProgress, [0, 1], [-20, -320]);
  const orbSageY = useTransform(smoothProgress, [0, 1], [160, -260]);
  const orbClayY = useTransform(smoothProgress, [0, 1], [320, -290]);

  // Left/Right Rotating Geometric Medallions & Scroll Rail Indicators
  const medallionRotateCW = useTransform(smoothProgress, [0, 1], [0, 260]);
  const medallionRotateCCW = useTransform(smoothProgress, [0, 1], [0, -220]);
  const railDotTop = useTransform(smoothProgress, [0, 1], ['6%', '92%']);
  const railTicksY = useTransform(smoothProgress, [0, 1], [0, -180]);

  // Scroll-Velocity Reactive Dynamic Accents
  const velocityScale = useTransform(smoothVelocity, [-1800, 0, 1800], [1.08, 1, 1.08]);
  const velocityShift = useTransform(smoothVelocity, [-1800, 0, 1800], [-28, 0, 28]);

  if (prefersReducedMotion) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <div
          className="w-full h-full opacity-[0.07]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #121413 1px, transparent 1px), linear-gradient(to bottom, #121413 1px, transparent 1px)',
            backgroundSize: '44px 44px'
          }}
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* 1. Crisp Scroll-Driven Architectural Grid Lines */}
      <motion.div
        style={{ y: gridY, x: gridX }}
        className="absolute -inset-56 opacity-[0.15] sm:opacity-[0.11] will-change-transform"
      >
        <div
          className="w-full h-full"
          style={{
            backgroundImage:
              'linear-gradient(to right, #3A4A2E 1px, transparent 1px), linear-gradient(to bottom, #3A4A2E 1px, transparent 1px)',
            backgroundSize: '42px 42px'
          }}
        />
      </motion.div>

      {/* 2. Drifting Diagonal Specular Light Beams Across Warm Stone */}
      <motion.div
        style={{ y: beamOneY }}
        animate={{ x: ['-8%', '10%', '-8%'] }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-32 left-[8%] w-[420px] sm:w-[680px] h-[160vh] -rotate-[22deg] opacity-[0.22] will-change-transform"
      >
        <div
          className="w-full h-full"
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, rgba(247, 245, 240, 0.72) 48%, rgba(122, 139, 116, 0.18) 72%, transparent 100%)'
          }}
        />
      </motion.div>

      <motion.div
        style={{ y: beamTwoY }}
        animate={{ x: ['8%', '-10%', '8%'] }}
        transition={{ duration: 17, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-[10%] right-[4%] w-[320px] sm:w-[540px] h-[140vh] rotate-[18deg] opacity-[0.2] will-change-transform"
      >
        <div
          className="w-full h-full"
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, rgba(58, 74, 46, 0.18) 45%, rgba(247, 245, 240, 0.65) 70%, transparent 100%)'
          }}
        />
      </motion.div>

      {/* 3. Rich Floating Botanical & Mineral Gradient Orbs */}
      <motion.div
        style={{ y: orbOliveY }}
        animate={{
          x: [0, 44, -20, 0],
          scale: [1, 1.12, 0.94, 1]
        }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-24 -left-24 w-[460px] h-[460px] rounded-full opacity-[0.26] blur-[68px] will-change-transform"
      >
        <div
          className="w-full h-full rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(58, 74, 46, 0.62) 0%, rgba(122, 139, 116, 0.34) 50%, rgba(234, 229, 217, 0) 75%)'
          }}
        />
      </motion.div>

      <motion.div
        style={{ y: orbSageY }}
        animate={{
          x: [0, -48, 26, 0],
          scale: [1, 0.92, 1.1, 1]
        }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-[28%] -right-28 w-[540px] h-[540px] rounded-full opacity-[0.27] blur-[76px] will-change-transform"
      >
        <div
          className="w-full h-full rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(82, 100, 66, 0.56) 0%, rgba(139, 113, 94, 0.24) 52%, rgba(234, 229, 217, 0) 76%)'
          }}
        />
      </motion.div>

      <motion.div
        style={{ y: orbClayY }}
        animate={{
          x: [0, 34, -28, 0],
          scale: [1, 1.09, 0.95, 1]
        }}
        transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-[60%] left-[8%] w-[480px] h-[480px] rounded-full opacity-[0.22] blur-[78px] will-change-transform"
      >
        <div
          className="w-full h-full rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(139, 113, 94, 0.52) 0%, rgba(58, 74, 46, 0.24) 52%, rgba(234, 229, 217, 0) 76%)'
          }}
        />
      </motion.div>

      {/* 4. Topographic Architectural Parallax Depth Waves */}
      <motion.div
        style={{ y: waveTopY, x: waveMidX }}
        className="absolute top-[18%] -inset-x-20 opacity-[0.22] will-change-transform"
      >
        <svg
          viewBox="0 0 1440 320"
          fill="none"
          preserveAspectRatio="none"
          className="w-full h-[240px] sm:h-[300px]"
        >
          <path
            d="M0,192 C240,120 480,264 720,192 C960,120 1200,248 1440,172 L1440,320 L0,320 Z"
            fill="#3A4A2E"
            fillOpacity="0.16"
          />
          <path
            d="M0,210 C280,140 520,278 760,205 C1000,132 1220,248 1440,190"
            stroke="#3A4A2E"
            strokeWidth="1.5"
            strokeOpacity="0.58"
          />
        </svg>
      </motion.div>

      <motion.div
        style={{ y: waveBottomY }}
        animate={{ x: [-24, 24, -24] }}
        transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-[56%] -inset-x-20 opacity-[0.22] will-change-transform"
      >
        <svg
          viewBox="0 0 1440 320"
          fill="none"
          preserveAspectRatio="none"
          className="w-full h-[260px] sm:h-[320px]"
        >
          <path
            d="M0,140 C300,224 560,92 840,172 C1080,240 1280,124 1440,164 L1440,320 L0,320 Z"
            fill="#7A8B74"
            fillOpacity="0.18"
          />
          <path
            d="M0,148 C300,232 560,100 840,180 C1080,248 1280,132 1440,172"
            stroke="#8B715E"
            strokeWidth="1.4"
            strokeOpacity="0.54"
          />
        </svg>
      </motion.div>

      {/* 5. Continuous Rotating Botanical Geometric Medallions (Visible on mobile, tablet & desktop) */}
      <motion.div
        style={{
          rotate: medallionRotateCW,
          scale: velocityScale,
          y: velocityShift
        }}
        className="flex items-center justify-center fixed top-[20%] -left-14 sm:-left-20 lg:-left-16 w-32 sm:w-48 lg:w-56 h-32 sm:h-48 lg:h-56 rounded-full border border-dashed border-[#3A4A2E]/30 opacity-70 sm:opacity-85 pointer-events-none will-change-transform"
      >
        <div className="w-[72%] h-[72%] rounded-full border border-[#8B715E]/35" />
        <div className="absolute w-2.5 h-2.5 rounded-full bg-[#3A4A2E]/55 top-0 left-1/2 -translate-x-1/2 -translate-y-1/2" />
      </motion.div>

      <motion.div
        style={{
          rotate: medallionRotateCCW,
          scale: velocityScale,
          y: velocityShift
        }}
        className="flex items-center justify-center fixed bottom-[16%] -right-14 sm:-right-20 lg:-right-16 w-36 sm:w-52 lg:w-64 h-36 sm:h-52 lg:h-64 rounded-full border border-dashed border-[#3A4A2E]/30 opacity-70 sm:opacity-85 pointer-events-none will-change-transform"
      >
        <div className="w-[68%] h-[68%] rounded-full border border-[#3A4A2E]/35" />
        <div className="absolute w-3 h-3 rounded-full bg-[#526442]/55 bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2" />
      </motion.div>

      {/* 6. Visible Left & Right Continuous Architectural Scroll Spine Rails (Mobile, Tablet & Desktop) */}
      <div className="fixed top-16 sm:top-20 bottom-8 sm:bottom-12 left-1.5 sm:left-4 lg:left-7 w-[1.5px] bg-[#3A4A2E]/25 pointer-events-none z-0">
        <motion.div
          style={{ top: railDotTop }}
          className="absolute -left-[3.5px] w-[8.5px] h-[8.5px] rounded-full bg-[#3A4A2E] ring-3 ring-[#3A4A2E]/20"
        />
        <motion.div
          style={{ y: railTicksY }}
          className="absolute inset-x-0 -top-20 -bottom-20 flex flex-col justify-between items-start py-4 opacity-50"
        >
          {[0, 1, 2, 3, 4, 5, 6, 7].map((tick) => (
            <span key={tick} className="block w-2 sm:w-2.5 h-px bg-[#3A4A2E]/45" />
          ))}
        </motion.div>
      </div>

      <div className="fixed top-16 sm:top-20 bottom-8 sm:bottom-12 right-1.5 sm:right-4 lg:right-7 w-[1.5px] bg-[#3A4A2E]/25 pointer-events-none z-0">
        <motion.div
          style={{ top: railDotTop }}
          className="absolute -right-[3.5px] w-[8.5px] h-[8.5px] rounded-full bg-[#8B715E] ring-3 ring-[#8B715E]/20"
        />
      </div>
    </div>
  );
};
