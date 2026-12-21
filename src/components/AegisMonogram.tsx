import React from 'react';

interface AegisMonogramProps {
  className?: string;
  size?: number;
  strokeWidth?: number;
  showWordmark?: boolean;
  color?: string;
  accentColor?: string;
  decorative?: boolean;
}

export const AegisMonogram: React.FC<AegisMonogramProps> = ({
  className = '',
  size = 36,
  strokeWidth = 1.6,
  showWordmark = true,
  color = '#0B0D0C',
  accentColor = '#0B0D0C',
  decorative = false
}) => {
  const activeColor = color || '#0B0D0C';
  const activeAccent = accentColor || color || '#0B0D0C';

  return (
    <div
      className={`inline-flex items-center gap-3.5 select-none group ${className}`}
      aria-hidden={decorative ? 'true' : undefined}
      aria-label={decorative ? undefined : 'AEGIS MEN'}
    >
      {/* Architectural Shield + Monogram Emblem */}
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 transition-transform duration-300 ease-out group-hover:scale-[1.03]"
      >
        {/* Outer Chamfered Architectural Shield */}
        <path
          d="M10 4H38L42 8V27.5C42 34.8 34.2 40.4 24 44.5C13.8 40.4 6 34.8 6 27.5V8L10 4Z"
          stroke={activeColor}
          strokeWidth={strokeWidth}
          strokeLinejoin="miter"
          className="opacity-100"
        />

        {/* Inner Architectural Frame */}
        <path
          d="M12.2 7.5H35.8L38.5 10.2V26.8C38.5 32.3 32.1 36.8 24 40.2C15.9 36.8 9.5 32.3 9.5 26.8V10.2L12.2 7.5Z"
          stroke={activeColor}
          strokeWidth={strokeWidth * 0.72}
          className="opacity-85"
        />

        {/* Precision Geometric 'A' Apex */}
        <path
          d="M15.5 32L24 12.5L32.5 32"
          stroke={activeColor}
          strokeWidth={strokeWidth * 1.3}
          strokeLinecap="square"
          strokeLinejoin="miter"
          className="opacity-100"
        />

        {/* Interlocking Architectural Crossbar & Keystone */}
        <path
          d="M13.5 25.5H34.5"
          stroke={activeColor}
          strokeWidth={strokeWidth * 1.1}
          strokeLinecap="square"
          className="opacity-100"
        />
        <circle
          cx="24"
          cy="25.5"
          r="1.55"
          fill={activeAccent}
          className="opacity-100"
        />
      </svg>

      {/* Refined Bespoke Obsidian Wordmark */}
      {showWordmark && (
        <div className="flex flex-col leading-none text-left">
          <span
            className="font-serif-editorial text-[19px] tracking-[0.26em] font-semibold uppercase leading-none opacity-100"
            style={{ color: activeColor }}
          >
            AEGIS
          </span>
          <div className="flex items-center gap-1.5 mt-1.5 pl-[1px]">
            <span
              aria-hidden="true"
              className="h-px w-3 opacity-80"
              style={{ backgroundColor: activeColor }}
            />
            <span
              className="font-mono-spec text-[8.5px] tracking-[0.44em] font-bold uppercase leading-none opacity-100"
              style={{ color: activeColor }}
            >
              MEN
            </span>
            <span
              aria-hidden="true"
              className="h-px flex-1 min-w-[10px] opacity-80"
              style={{ backgroundColor: activeColor }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default AegisMonogram;
