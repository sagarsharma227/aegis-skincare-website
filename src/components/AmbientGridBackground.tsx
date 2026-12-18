import React from 'react';
import { GlobalScrollAtmosphere } from './GlobalScrollAtmosphere';

/**
 * Shared full-viewport architectural grid + continuous top-to-bottom scroll atmosphere
 * rendered cleanly behind all routes on desktop, tablet, and mobile.
 */
export const AmbientGridBackground: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Subtle architectural mineral dot matrix anchored over warm stone base */}
      <div
        className="absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, #3A4A2E 1px, transparent 0)',
          backgroundSize: '42px 42px'
        }}
      />

      {/* Continuous scroll-linked beams, topographic waves, medallions & spine rails */}
      <GlobalScrollAtmosphere />
    </div>
  );
};

export default AmbientGridBackground;
