import React, { useEffect, useId, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';

export type AegisAvatarExpression =
  | 'idle'
  | 'hover'
  | 'greeting'
  | 'thinking'
  | 'streaming'
  | 'happy';

interface AegisAIAvatarProps {
  size?: number;
  expression?: AegisAvatarExpression;
  className?: string;
}

/**
 * Cute Botanical Skincare Droplet Companion (non-robotic organic character).
 * Warm ivory rounded face, twin sage crown leaves, expressive dark eyes,
 * and rosy cheeks designed to fit the AEGIS MEN editorial aesthetic.
 */
export const AegisAIAvatar: React.FC<AegisAIAvatarProps> = ({
  size = 32,
  expression = 'idle',
  className = ''
}) => {
  const uid = useId().replace(/:/g, '');
  const prefersReducedMotion = useReducedMotion();
  const [isBlinking, setIsBlinking] = useState(false);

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
          : 3100 + Math.random() * 1800;
      scheduleTimeout = setTimeout(() => {
        setIsBlinking(true);
        blinkTimeout = setTimeout(() => {
          setIsBlinking(false);
          scheduleNextBlink();
        }, 140);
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
      ? { y: [0, -2.5, 0], rotate: [0, -5, 4, 0] }
      : expression === 'happy'
        ? { y: [0, -2, 0], scale: [1, 1.06, 1] }
        : expression === 'hover'
          ? { y: -1.5, rotate: -3, scale: 1.05 }
          : expression === 'streaming'
            ? { y: [0, -1.2, 0], rotate: [-1.5, 1.5, -1.5] }
            : expression === 'thinking'
              ? { rotate: [-2, 2, -2] }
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
            ? { duration: 1.35, repeat: Infinity, ease: 'easeInOut' as const }
            : expression === 'thinking'
              ? { duration: 2.1, repeat: Infinity, ease: 'easeInOut' as const }
              : { duration: 3.4, repeat: Infinity, ease: 'easeInOut' as const };

  const faceGradId = `aegis-cute-face-${uid}`;
  const ringGradId = `aegis-cute-ring-${uid}`;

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
          {/* Warm botanical sage-olive outer ring */}
          <linearGradient id={ringGradId} x1="4" y1="6" x2="36" y2="36" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#9CAF88" />
            <stop offset="55%" stopColor="#6D845D" />
            <stop offset="100%" stopColor="#3A4A2E" />
          </linearGradient>

          {/* Soft creamy ivory face shell */}
          <radialGradient id={faceGradId} cx="40%" cy="32%" r="72%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="65%" stopColor="#F7F5F0" />
            <stop offset="100%" stopColor="#EAE5D9" />
          </radialGradient>
        </defs>

        {/* Gentle warm aura */}
        {!prefersReducedMotion && (
          <motion.circle
            cx="20"
            cy="21.5"
            r="17.8"
            stroke={`url(#${ringGradId})`}
            strokeWidth={isHovered || isJoyful || isThinking || isStreaming ? '1.35' : '0.85'}
            initial={{ opacity: 0.3, scale: 0.98 }}
            animate={
              isThinking || isStreaming
                ? { opacity: [0.35, 0.78, 0.35], scale: [0.99, 1.07, 0.99] }
                : isHovered || isJoyful
                  ? { opacity: 0.8, scale: 1.05 }
                  : { opacity: [0.22, 0.45, 0.22], scale: [1, 1.03, 1] }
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

        {/* Cute Twin Botanical Sprout Leaves at Crown */}
        <motion.g
          style={{ transformOrigin: '20px 8px' }}
          animate={
            prefersReducedMotion
              ? {}
              : isJoyful || isStreaming
                ? { rotate: [-4, 5, -3, 0] }
                : isHovered
                  ? { rotate: -6, scale: 1.06 }
                  : { rotate: 0 }
          }
          transition={{ duration: 0.5, ease: 'easeOut' }}
        >
          {/* Left baby sage leaf */}
          <path
            d="M19.8 8.2C18.5 4.3 14.5 2.4 11.4 3.8C12.3 7.0 15.8 8.8 19.8 8.2Z"
            fill="#8C9B86"
            stroke="#3A4A2E"
            strokeWidth="1.05"
            strokeLinejoin="round"
          />
          {/* Right taller leaf */}
          <path
            d="M20.1 8.2C21.2 3.5 25.7 1.3 29.0 2.9C27.8 6.6 24.2 8.7 20.1 8.2Z"
            fill="#5C714B"
            stroke="#3A4A2E"
            strokeWidth="1.05"
            strokeLinejoin="round"
          />
        </motion.g>

        {/* Plump Rounded Droplet / Pebble Character Body */}
        <path
          d="M20 7.2C28.8 7.2 35.8 13.7 35.8 22.3C35.8 30.8 29.0 36.8 20 36.8C11.0 36.8 4.2 30.8 4.2 22.3C4.2 13.7 11.2 7.2 20 7.2Z"
          fill={`url(#${faceGradId})`}
          stroke={`url(#${ringGradId})`}
          strokeWidth="2.0"
        />

        {/* Subtle Glossy Forehead Highlight */}
        <ellipse
          cx="14.2"
          cy="12.7"
          rx="3.1"
          ry="1.35"
          transform="rotate(-24 14.2 12.7)"
          fill="#FFFFFF"
          opacity="0.85"
        />

        {/* Warm Rosy Cheeks */}
        <motion.ellipse
          cx="10.8"
          cy="24.6"
          rx="2.6"
          ry="1.5"
          fill="#ECA19B"
          animate={{ opacity: isJoyful ? 0.88 : isHovered || isStreaming ? 0.72 : 0.56 }}
          transition={{ duration: 0.22 }}
        />
        <motion.ellipse
          cx="29.2"
          cy="24.6"
          rx="2.6"
          ry="1.5"
          fill="#ECA19B"
          animate={{ opacity: isJoyful ? 0.88 : isHovered || isStreaming ? 0.72 : 0.56 }}
          transition={{ duration: 0.22 }}
        />

        {/* Cute Expressive Eyes */}
        <motion.g
          animate={
            prefersReducedMotion
              ? {}
              : isThinking
                ? { x: [-1.1, 1.1, -1.1], y: -0.6 }
                : isHovered
                  ? { y: -0.4 }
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
                d="M11.8 21.4C12.7 18.6 15.6 18.6 16.5 21.4"
                stroke="#181A19"
                strokeWidth="2.1"
                strokeLinecap="round"
                initial={prefersReducedMotion ? undefined : { pathLength: 0.6, opacity: 0.8 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.25 }}
              />
              <motion.path
                d="M23.5 21.4C24.4 18.6 27.3 18.6 28.2 21.4"
                stroke="#181A19"
                strokeWidth="2.1"
                strokeLinecap="round"
                initial={prefersReducedMotion ? undefined : { pathLength: 0.6, opacity: 0.8 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.25 }}
              />
            </>
          ) : (
            <>
              {/* Left glossy espresso eye */}
              <motion.circle
                cx="14.2"
                cy="20.8"
                r="2.45"
                fill="#181A19"
                style={{ transformOrigin: '14.2px 20.8px' }}
                animate={{
                  scaleY: isBlinking ? 0.14 : isThinking ? 0.88 : isHovered ? 1.1 : 1,
                  scaleX: isBlinking ? 1.12 : 1
                }}
                transition={{ duration: isBlinking ? 0.08 : 0.18, ease: 'easeOut' }}
              />
              {!isBlinking && (
                <>
                  <circle cx="13.4" cy="19.9" r="0.88" fill="#FFFFFF" />
                  <circle cx="15.0" cy="21.5" r="0.42" fill="#FFFFFF" opacity="0.85" />
                </>
              )}

              {/* Right glossy espresso eye */}
              <motion.circle
                cx="25.8"
                cy="20.8"
                r="2.45"
                fill="#181A19"
                style={{ transformOrigin: '25.8px 20.8px' }}
                animate={{
                  scaleY: isBlinking ? 0.14 : isThinking ? 0.94 : isHovered ? 1.1 : 1,
                  scaleX: isBlinking ? 1.12 : 1
                }}
                transition={{ duration: isBlinking ? 0.08 : 0.18, ease: 'easeOut' }}
              />
              {!isBlinking && (
                <>
                  <circle cx="25.0" cy="19.9" r="0.88" fill="#FFFFFF" />
                  <circle cx="26.6" cy="21.5" r="0.42" fill="#FFFFFF" opacity="0.85" />
                </>
              )}
            </>
          )}
        </motion.g>

        {/* Warm Friendly Mouth */}
        {isThinking ? (
          <motion.circle
            cx="20"
            cy="26.5"
            r="1.45"
            stroke="#181A19"
            strokeWidth="1.6"
            fill="#FCEBE9"
            animate={prefersReducedMotion ? {} : { scale: [0.9, 1.15, 0.9] }}
            style={{ transformOrigin: '20px 26.5px' }}
            transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
          />
        ) : isStreaming ? (
          <motion.path
            d="M17.2 25.5C18.3 27.9 21.7 27.9 22.8 25.5Z"
            fill="#E07A74"
            stroke="#181A19"
            strokeWidth="1.45"
            strokeLinejoin="round"
            animate={prefersReducedMotion ? {} : { scaleY: [0.65, 1.15, 0.75, 1.1, 0.65] }}
            style={{ transformOrigin: '20px 25.8px' }}
            transition={{ duration: 0.78, repeat: Infinity, ease: 'easeInOut' }}
          />
        ) : (
          <motion.path
            d={
              isJoyful
                ? 'M16.4 25.1C17.7 27.8 22.3 27.8 23.6 25.1'
                : isHovered
                  ? 'M16.9 25.4C18.0 27.4 22.0 27.4 23.1 25.4'
                  : 'M17.3 25.6C18.4 27.1 21.6 27.1 22.7 25.6'
            }
            stroke="#181A19"
            strokeWidth="1.75"
            strokeLinecap="round"
            transition={{ duration: 0.2 }}
          />
        )}
      </svg>
    </motion.div>
  );
};
