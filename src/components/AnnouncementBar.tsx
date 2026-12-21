import React, { useState, useEffect } from 'react';

const MESSAGES = [
  'FREE SHIPPING OVER ₹999 · 14-DAY GUARANTEE',
  '3-STEP DAILY ROUTINE · WASH, TREAT & SPF 50',
  'pH 5.0–5.5 · CLEAR LABELS · FRAGRANCE-FREE'
];

export const AnnouncementBar: React.FC = () => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % MESSAGES.length);
    }, 3800);
    return () => clearInterval(timer);
  }, []);

  return (
    <aside
      aria-label="Announcement"
      className="relative z-40 bg-[#181A19] text-[#F7F5F0] text-[10px] sm:text-[10.5px] font-mono-spec py-2 px-3 sm:px-4 text-center border-b border-[#363C35] tracking-wider"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-center">
        <span className="font-medium leading-tight">{MESSAGES[index]}</span>
      </div>
    </aside>
  );
};
