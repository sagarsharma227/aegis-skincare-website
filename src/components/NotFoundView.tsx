import React from 'react';
import { NavView } from '../types';
import { ArrowRight, Home, ShoppingBag, Sparkles } from 'lucide-react';

interface NotFoundViewProps {
  setCurrentView: (view: NavView) => void;
}

export const NotFoundView: React.FC<NotFoundViewProps> = ({ setCurrentView }) => {
  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, view: NavView) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section
      id="aegis-not-found"
      aria-labelledby="not-found-heading"
      className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 text-center"
    >
      <div className="bg-[#F7F5F0] border border-[#9E9788] rounded-[4px] p-8 sm:p-14 space-y-6">
        <span className="inline-block font-mono-spec text-[11px] uppercase tracking-[0.22em] text-[#2B3821] font-bold">
          ERROR 404 · PAGE NOT FOUND
        </span>

        <h1
          id="not-found-heading"
          className="font-serif-editorial text-4xl sm:text-5xl text-[#0B0D0C] leading-[1.08] tracking-tight"
        >
          This page doesn&apos;t exist.
        </h1>

        <p className="text-sm sm:text-base text-[#2D332E] max-w-lg mx-auto leading-relaxed">
          The link you followed may have moved or been mistyped. Head back to the home page, browse products, or try the guided Skin Analysis.
        </p>

        <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
          <a
            href="/"
            onClick={(e) => handleNav(e, 'home')}
            className="w-full sm:w-auto px-5 py-3 bg-[#3A4A2E] hover:bg-[#2B3821] text-[#F7F5F0] rounded-[3px] font-mono-spec text-xs uppercase font-semibold tracking-[0.12em] inline-flex items-center justify-center gap-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A4A2E]"
          >
            <Home className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Home</span>
          </a>

          <a
            href="/shop"
            onClick={(e) => handleNav(e, 'shop')}
            className="w-full sm:w-auto px-5 py-3 bg-[#EAE5D9] hover:bg-[#E2DCD0] text-[#0B0D0C] border border-[#9E9788] hover:border-[#3A4A2E] rounded-[3px] font-mono-spec text-xs uppercase font-semibold tracking-[0.12em] inline-flex items-center justify-center gap-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A4A2E]"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-[#3A4A2E]" aria-hidden="true" />
            <span>Browse Shop</span>
          </a>

          <a
            href="/skin-analysis"
            onClick={(e) => handleNav(e, 'skin-analysis')}
            className="w-full sm:w-auto px-5 py-3 text-[#2B3821] hover:text-[#0B0D0C] font-mono-spec text-xs uppercase font-semibold tracking-[0.12em] inline-flex items-center justify-center gap-1.5 underline underline-offset-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A4A2E]"
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Skin Analysis</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
};
