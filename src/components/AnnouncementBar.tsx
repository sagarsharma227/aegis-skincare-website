import React, { useState, useEffect } from 'react';

const MESSAGES = [
  'FREE EXPRESS SHIPPING OVER ₹999 · 2–4 BUSINESS DAY DISPATCH · 14-DAY FORMULATION GUARANTEE',
  'FLAGSHIP PROTOCOL: AEGIS CLEAR ROUTINE · PURIFY, CLEAR & SHIELD MATTE SPF 50',
  'PHYSIOLOGICAL pH 5.0–5.5 FORMULATIONS · 100% DISCLOSED ACTIVES · ZERO FRAGRANCE'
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
      className="relative z-40 bg-[#181A19] text-[#F7F5F0] text-[10.5px] font-mono-spec py-2 px-4 text-center border-b border-[#3E453D] tracking-wider"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-center">
        <span className="font-medium truncate">{MESSAGES[index]}</span>
      </div>
    </aside>
  );
};
