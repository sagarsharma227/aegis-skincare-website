import React, { useEffect, useId, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';

export type AegisAvatarExpression = 'idle' | 'hover' | 'greeting' | 'thinking' | 'streaming' | 'happy';

interface AegisAIAvatarProps {
  size?: number;
  expression?: AegisAvatarExpression;
  className?: string;
}

export const AegisAIAvatar: React.FC<AegisAIAvatarProps> = ({
  size = 32,
  expression = 'idle',
  className = ''
}) => {
  const uid = useId().replace(/:/g, '');
  const prefersReducedMotion = useReducedMotion();
  const [isBlinking, setIsBlinking] = useState(false);

  // Subtle natural eye blink cadence in idle/hover/thinking states
  useEffect(() => {
    if (prefersReducedMotion || expression === 'greeting' || expression === 'happy') {
      setIsBlinking(false);
      return;
    }

    let blinkTimeout: ReturnType<typeof setTimeout>;
    let scheduleTimeout: ReturnType<typeof setTimeout>;

    const scheduleNextBlink = () => {
      const interval =
        expression === 'thinking'
          ? 2400 + Math.random() * 1400
          : 3200 + Math.random() * 2000;
      scheduleTimeout = setTimeout(() => {
        setIsBlinking(true);
        blinkTimeout = setTimeout(() => {
          setIsBlinking(false);
          scheduleNextBlink();
        }, 145);
      }, interval);
    };

    scheduleNextBlink();

    return () => {
      clearTimeout(scheduleTimeout);
      clearTimeout(blinkTimeout);
    };
  }, [expression, prefersReducedMotion]);

  const isJoyful = expression === 'greeting' || expression === 'happy';
  const isThinking = expression === 'thinking';
  const isStreaming = expression === 'streaming';
  const isHovered = expression === 'hover';

  const headAnimation = prefersReducedMotion
    ? {}
    : expression === 'greeting'
      ? { y: [0, -2.5, 0], rotate: [0, -4, 3, 0] }
      : expression === 'happy'
        ? { y: [0, -1.8, 0], scale: [1, 1.05, 1] }
        : expression === 'hover'
          ? { y: -1.5, rotate: -2.5, scale: 1.05 }
          : expression === 'streaming'
            ? { y: [0, -1.1, 0], rotate: [-1, 1, -1] }
            : expression === 'thinking'
              ? { rotate: [-1.5, 1.5, -1.5] }
              : { y: [0, -0.8, 0] };

  const headTransition = prefersReducedMotion
    ? { duration: 0 }
    : expression === 'greeting'
      ? { duration: 0.65, ease: 'easeOut' as const }
      : expression === 'happy'
        ? { duration: 0.5, ease: 'easeOut' as const }
        : expression === 'hover'
          ? { type: 'spring' as const, stiffness: 320, damping: 20 }
          : expression === 'streaming'
            ? { duration: 1.4, repeat: Infinity, ease: 'easeInOut' as const }
            : expression === 'thinking'
              ? { duration: 2.2, repeat: Infinity, ease: 'easeInOut' as const }
              : { duration: 3.6, repeat: Infinity, ease: 'easeInOut' as const };

  const shellGradId = `aegis-shell-grad-${uid}`;
  const ringGradId = `aegis-ring-grad-${uid}`;
  const visorGradId = `aegis-visor-grad-${uid}`;
  const eyeGradId = `aegis-eye-grad-${uid}`;

  return (
    <motion.div
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${className}`}
      style={{ width: size, height: size }}
      animate={headAnimation}
      transition={headTransition}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full overflow-visible"
      >
        <defs>
          {/* Vivid emerald-sage to clinical teal outer ring */}
          <linearGradient id={ringGradId} x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="50%" stopColor="#2DD4BF" />
            <stop offset="100%" stopColor="#38BDF8" />
          </linearGradient>

          {/* Bright frosted-mint / warm-ivory outer head shell for crisp contrast on dark & light backgrounds */}
          <radialGradient id={shellGradId} cx="38%" cy="30%" r="72%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="55%" stopColor="#EAF4EE" />
            <stop offset="100%" stopColor="#CFE3D7" />
          </radialGradient>

          {/* Deep slate-emerald visor window behind bright cyan-teal eyes */}
          <linearGradient id={visorGradId} x1="8" y1="11" x2="32" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1A2622" />
            <stop offset="100%" stopColor="#111815" />
          </linearGradient>

          {/* Illuminated cyan-teal eyes */}
          <linearGradient id={eyeGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5EEAD4" />
            <stop offset="100%" stopColor="#38BDF8" />
          </linearGradient>
        </defs>

        {/* Breathing outer radial halo */}
        {!prefersReducedMotion && (
          <motion.circle
            cx="20"
            cy="20"
            r="19.3"
            stroke={`url(#${ringGradId})`}
            strokeWidth={isHovered || isJoyful || isThinking || isStreaming ? '1.5' : '1.0'}
            initial={{ opacity: 0.38, scale: 0.99 }}
            animate={
              isThinking || isStreaming
                ? { opacity: [0.45, 0.95, 0.45], scale: [0.99, 1.07, 0.99] }
                : isHovered || isJoyful
                  ? { opacity: 0.92, scale: 1.05 }
                  : { opacity: [0.35, 0.62, 0.35], scale: [1, 1.03, 1] }
            }
            transition={
              isThinking || isStreaming
                ? { duration: isStreaming ? 0.9 : 1.5, repeat: Infinity, ease: 'easeInOut' }
                : isHovered || isJoyful
                  ? { duration: 0.25, ease: 'easeOut' }
                  : { duration: 3.6, repeat: Infinity, ease: 'easeInOut' }
            }
          />
        )}

        {/* Luminous Frosted-Mint Head Disc with Emerald-Teal Ring */}
        <circle
          cx="20"
          cy="20"
          r="17.8"
          fill={`url(#${shellGradId})`}
          stroke={`url(#${ringGradId})`}
          strokeWidth="2.1"
        />

        {/* Warm Amber Top Micro-Antenna Dot */}
        <motion.circle
          cx="20"
          cy="5.4"
          r="2.0"
          fill="#F59E0B"
          stroke="#FFFFFF"
          strokeWidth="0.9"
          style={{ transformOrigin: '20px 5.4px' }}
          animate={
            prefersReducedMotion
              ? {}
              : isThinking || isStreaming
                ? { scale: [1, 1.32, 1], opacity: [0.8, 1, 0.8] }
                : { scale: isHovered || isJoyful ? 1.15 : 1 }
          }
          transition={
            (isThinking || isStreaming) && !prefersReducedMotion
              ? { duration: 0.9, repeat: Infinity, ease: 'easeInOut' }
              : { duration: 0.25 }
          }
        />

        {/* Rounded Dark Basalt Visor Face Screen */}
        <rect
          x="7.6"
          y="11.2"
          width="24.8"
          height="17.6"
          rx="8.2"
          fill={`url(#${visorGradId})`}
          stroke="#2DD4BF"
          strokeOpacity="0.45"
          strokeWidth="0.9"
        />

        {/* Subtle Warm Coral / Amber Cheek Lights */}
        <motion.ellipse
          cx="11.2"
          cy="22.9"
          rx="1.9"
          ry="1.1"
          fill="#F59E0B"
          animate={{ opacity: isJoyful ? 0.92 : isHovered || isStreaming ? 0.78 : 0.48 }}
          transition={{ duration: 0.25 }}
        />
        <motion.ellipse
          cx="28.8"
          cy="22.9"
          rx="1.9"
          ry="1.1"
          fill="#F59E0B"
          animate={{ opacity: isJoyful ? 0.92 : isHovered || isStreaming ? 0.78 : 0.48 }}
          transition={{ duration: 0.25 }}
        />

        {/* Expressive Illuminated Eyes */}
        <motion.g
          animate={
            prefersReducedMotion
              ? {}
              : isThinking
                ? { x: [-1.1, 1.1, -1.1], y: -0.5 }
                : isHovered
                  ? { y: -0.5 }
                  : { x: 0, y: 0 }
          }
          transition={
            isThinking && !prefersReducedMotion
              ? { duration: 1.8, repeat: Infinity, ease: 'easeInOut' }
              : { duration: 0.22 }
          }
        >
          {isJoyful ? (
            <>
              <motion.path
                d="M12.2 19.2C13.0 16.5 15.8 16.5 16.6 19.2"
                stroke="#5EEAD4"
                strokeWidth="2.3"
                strokeLinecap="round"
                initial={prefersReducedMotion ? undefined : { pathLength: 0.6, opacity: 0.8 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.25 }}
              />
              <motion.path
                d="M23.4 19.2C24.2 16.5 27.0 16.5 27.8 19.2"
                stroke="#5EEAD4"
                strokeWidth="2.3"
                strokeLinecap="round"
                initial={prefersReducedMotion ? undefined : { pathLength: 0.6, opacity: 0.8 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.25 }}
              />
            </>
          ) : (
            <>
              {/* Left Illuminated Eye */}
              <motion.rect
                x="12.2"
                y="15.8"
                width="4.2"
                height="5.5"
                rx="2.1"
                fill={`url(#${eyeGradId})`}
                style={{ transformOrigin: '14.3px 18.55px' }}
                animate={{
                  scaleY: isBlinking ? 0.14 : isThinking ? 0.84 : isHovered ? 1.1 : 1,
                  scaleX: isBlinking ? 1.12 : 1
                }}
                transition={{ duration: isBlinking ? 0.08 : 0.2, ease: 'easeOut' }}
              />
              {!isBlinking && (
                <circle cx="13.6" cy="17.1" r="0.8" fill="#FFFFFF" />
              )}

              {/* Right Illuminated Eye */}
              <motion.rect
                x="23.6"
                y="15.8"
                width="4.2"
                height="5.5"
                rx="2.1"
                fill={`url(#${eyeGradId})`}
                style={{ transformOrigin: '25.7px 18.55px' }}
                animate={{
                  scaleY: isBlinking ? 0.14 : isThinking ? 0.92 : isHovered ? 1.1 : 1,
                  scaleX: isBlinking ? 1.12 : 1
                }}
                transition={{ duration: isBlinking ? 0.08 : 0.2, ease: 'easeOut' }}
              />
              {!isBlinking && (
                <circle cx="25.0" cy="17.1" r="0.8" fill="#FFFFFF" />
              )}
            </>
          )}
        </motion.g>

        {/* Illuminated Smile */}
        {isThinking ? (
          <motion.path
            d="M17.8 25.4H22.2"
            stroke="#5EEAD4"
            strokeWidth="1.9"
            strokeLinecap="round"
            animate={prefersReducedMotion ? {} : { scaleX: [0.85, 1.15, 0.85] }}
            style={{ transformOrigin: '20px 25.4px' }}
            transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
          />
        ) : isStreaming ? (
          <motion.path
            d="M16.9 24.8C18.1 26.5 21.9 26.5 23.1 24.8"
            stroke="#5EEAD4"
            strokeWidth="1.9"
            strokeLinecap="round"
            animate={prefersReducedMotion ? {} : { scaleY: [0.75, 1.25, 0.85, 1.15, 0.75] }}
            style={{ transformOrigin: '20px 25px' }}
            transition={{ duration: 0.85, repeat: Infinity, ease: 'easeInOut' }}
          />
        ) : (
          <motion.path
            d={
              isJoyful
                ? 'M16.1 24.3C17.4 26.9 22.6 26.9 23.9 24.3'
                : isHovered
                  ? 'M16.6 24.7C17.8 26.6 22.2 26.6 23.4 24.7'
                  : 'M17.1 24.9C18.2 26.3 21.8 26.3 22.9 24.9'
            }
            stroke="#5EEAD4"
            strokeWidth="1.85"
            strokeLinecap="round"
            transition={{ duration: 0.22 }}
          />
        )}
      </svg>
    </motion.div>
  );
};
