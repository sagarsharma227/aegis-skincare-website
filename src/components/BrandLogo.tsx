import React from 'react';

interface BrandLogoProps {
  variant?: 'dark' | 'light';
  size?: number;
  strokeWidth?: number;
  showWordmark?: boolean;
  compactMobile?: boolean;
  className?: string;
}

/**
 * Single source of truth for the AEGIS MEN brand lockup shared identically
 * between Header.tsx (variant="dark" ink on #F7F5F0) and Footer.tsx
 * (variant="light" ink on #0B0D0C).
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'dark',
  size = 34,
  strokeWidth = 1.9,
  showWordmark = true,
  compactMobile = false,
  className = ''
}) => {
  const inkColor = variant === 'light' ? '#F7F5F0' : '#0B0D0C';

  return (
    <span
      className={`inline-flex items-center ${compactMobile ? 'gap-1.5 sm:gap-3' : 'gap-3'} select-none group opacity-100 ${className}`}
      aria-hidden="true"
    >
      {/* Architectural Chamfered Double-Lined Shield + Geometric 'A' Monogram */}
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className={`shrink-0 transition-transform duration-300 ease-out group-hover:scale-[1.03] ${
          compactMobile ? 'w-[24px] h-[24px] sm:w-[30px] sm:h-[30px]' : ''
        }`}
      >
        <path
          d="M10 4H38L42 8V27.5C42 34.8 34.2 40.4 24 44.5C13.8 40.4 6 34.8 6 27.5V8L10 4Z"
          stroke={inkColor}
          strokeWidth={strokeWidth * 1.05}
          strokeLinejoin="miter"
        />
        <path
          d="M12.2 7.5H35.8L38.5 10.2V26.8C38.5 32.3 32.1 36.8 24 40.2C15.9 36.8 9.5 32.3 9.5 26.8V10.2L12.2 7.5Z"
          stroke={inkColor}
          strokeWidth={strokeWidth * 0.85}
        />
        <path
          d="M15.5 32L24 12.5L32.5 32"
          stroke={inkColor}
          strokeWidth={strokeWidth * 1.38}
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        <path
          d="M13.5 25.5H34.5"
          stroke={inkColor}
          strokeWidth={strokeWidth * 1.18}
          strokeLinecap="square"
        />
        <circle cx="24" cy="25.5" r="1.85" fill={inkColor} />
      </svg>

      {showWordmark && (
        <span className="flex flex-col items-center justify-center leading-none text-center">
          <span
            className={`font-serif-editorial font-bold uppercase leading-none opacity-100 ${
              compactMobile
                ? 'text-[14px] sm:text-[19px] tracking-[0.18em] sm:tracking-[0.26em] mr-[-0.18em] sm:mr-[-0.26em]'
                : 'text-[19px] tracking-[0.26em] mr-[-0.26em]'
            }`}
            style={{ color: inkColor }}
          >
            AEGIS
          </span>
          <span className={`flex items-center justify-center ${compactMobile ? 'gap-1 sm:gap-1.5 mt-0.5 sm:mt-1' : 'gap-1.5 mt-1'}`}>
            <span
              aria-hidden="true"
              className={`h-[1.5px] opacity-100 ${compactMobile ? 'w-2 sm:w-3' : 'w-3'}`}
              style={{ backgroundColor: inkColor }}
            />
            <span
              className={`font-mono-spec font-bold uppercase leading-none opacity-100 ${
                compactMobile
                  ? 'text-[7px] sm:text-[8.5px] tracking-[0.28em] sm:tracking-[0.42em] mr-[-0.28em] sm:mr-[-0.42em]'
                  : 'text-[8.5px] tracking-[0.42em] mr-[-0.42em]'
              }`}
              style={{ color: inkColor }}
            >
              MEN
            </span>
            <span
              aria-hidden="true"
              className={`h-[1.5px] opacity-100 ${compactMobile ? 'w-2 sm:w-3' : 'w-3'}`}
              style={{ backgroundColor: inkColor }}
            />
          </span>
        </span>
      )}
    </span>
  );
};

export default BrandLogo;
