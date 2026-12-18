import React from 'react';
import { NavView } from '../types';
import { BrandLogo } from './BrandLogo';
import { ShieldCheck, Droplets, Truck } from 'lucide-react';

interface FooterProps {
  setCurrentView: (view: NavView) => void;
  onOpenTrustPolicy?: (tab: 'privacy' | 'terms' | 'shipping' | 'returns' | 'contact') => void;
}

export const Footer: React.FC<FooterProps> = ({ setCurrentView, onOpenTrustPolicy }) => {
  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    view: NavView,
    hash?: string
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    setCurrentView(view);
    if (hash) {
      window.setTimeout(() => {
        if (window.location.hash !== `#${hash}`) {
          window.history.replaceState(null, '', `/skin-analysis#${hash}`);
          window.dispatchEvent(new HashChangeEvent('hashchange'));
        }
      }, 20);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <footer className="relative z-10 bg-[#0B0D0C] text-[#F7F5F0] pt-20 pb-24 sm:pb-20 border-t border-[#525F76]/50 text-left">
      <div className="max-w-7xl mx-auto px-6 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-12 mb-16">
          <div className="md:col-span-2 space-y-4">
            <a
              id="footer-brand-logo"
              href="/"
              onClick={(e) => handleLinkClick(e, 'home')}
              aria-label="AEGIS MEN"
              className="cursor-pointer inline-flex items-center select-none whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9CAF88] rounded-[3px] transition-opacity duration-200 hover:opacity-85"
            >
              <BrandLogo
                variant="light"
                size={34}
                strokeWidth={1.9}
                showWordmark={true}
              />
            </a>
            <p className="text-xs font-sans text-[#EAE5D9] max-w-sm leading-relaxed font-normal">
              Physiological precision dermatology engineered specifically for male dermal architecture. Formulated at epidermal pH 5.0–5.5 with zero synthetic fragrance.
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[10px] font-mono-spec text-[#9CAF88] font-semibold pt-1">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#9CAF88]" />
                <span>100% INCI Disclosure</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Droplets className="w-3.5 h-3.5 text-[#9CAF88]" />
                <span>Fragrance-Free</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-[#9CAF88]" />
                <span>Free Shipping ₹999+</span>
              </span>
            </div>
          </div>

          <nav aria-label="Footer Shop Navigation" className="space-y-4">
            <h3 className="font-mono-spec text-xs tracking-widest text-[#9CAF88] uppercase font-bold">
              SHOP
            </h3>
            <ul className="space-y-3 font-sans text-xs text-[#EAE5D9]">
              <li>
                <a
                  href="/shop"
                  onClick={(e) => handleLinkClick(e, 'shop')}
                  className="hover:text-[#F7F5F0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9CAF88] rounded-[2px] transition-colors cursor-pointer"
                >
                  All Products
                </a>
              </li>
              <li>
                <a
                  href="/shop"
                  onClick={(e) => handleLinkClick(e, 'shop')}
                  className="hover:text-[#F7F5F0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9CAF88] rounded-[2px] transition-colors cursor-pointer"
                >
                  Bestsellers
                </a>
              </li>
              <li>
                <a
                  href="/shop"
                  onClick={(e) => handleLinkClick(e, 'shop')}
                  className="hover:text-[#F7F5F0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9CAF88] rounded-[2px] transition-colors cursor-pointer"
                >
                  3-Step Bundles &amp; Kits
                </a>
              </li>
            </ul>
          </nav>

          <nav aria-label="Footer Explore Navigation" className="space-y-4">
            <h3 className="font-mono-spec text-xs tracking-widest text-[#9CAF88] uppercase font-bold">
              EXPLORE
            </h3>
            <ul className="space-y-3 font-sans text-xs text-[#EAE5D9]">
              <li>
                <a
                  href="/skin-analysis"
                  onClick={(e) => handleLinkClick(e, 'skin-analysis', 'diagnostic')}
                  className="hover:text-[#F7F5F0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9CAF88] rounded-[2px] transition-colors cursor-pointer"
                >
                  Skin Analysis
                </a>
              </li>
              <li>
                <a
                  href="/skin-analysis#ingredient-checker"
                  onClick={(e) => handleLinkClick(e, 'skin-analysis', 'ingredient-checker')}
                  className="hover:text-[#F7F5F0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9CAF88] rounded-[2px] transition-colors cursor-pointer"
                >
                  At-Home Ingredient Checker
                </a>
              </li>
              <li>
                <a
                  href="/journal"
                  onClick={(e) => handleLinkClick(e, 'journal')}
                  className="hover:text-[#F7F5F0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9CAF88] rounded-[2px] transition-colors cursor-pointer"
                >
                  Everyday Skin Journal
                </a>
              </li>
            </ul>
          </nav>

          <nav aria-label="Footer Support and Policies" className="space-y-4">
            <h3 className="font-mono-spec text-xs tracking-widest text-[#9CAF88] uppercase font-bold">
              SUPPORT
            </h3>
            <ul className="space-y-3 font-sans text-xs text-[#EAE5D9]">
              <li>
                <a
                  href="/#aegis-home-faq"
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                    e.preventDefault();
                    setCurrentView('home');
                    setTimeout(() => {
                      document.getElementById('aegis-home-faq')?.scrollIntoView({ behavior: 'smooth' });
                    }, 120);
                  }}
                  className="hover:text-[#F7F5F0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9CAF88] rounded-[2px] transition-colors cursor-pointer"
                >
                  Clinical FAQ
                </a>
              </li>
              <li>
                <a
                  href="/about"
                  onClick={(e) => handleLinkClick(e, 'about')}
                  className="hover:text-[#F7F5F0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9CAF88] rounded-[2px] transition-colors cursor-pointer"
                >
                  About AEGIS
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => (onOpenTrustPolicy ? onOpenTrustPolicy('shipping') : undefined)}
                  className="hover:text-[#F7F5F0] transition-colors cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9CAF88] rounded-[2px]"
                >
                  Shipping (Free ₹999+ · 2–4 Days)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => (onOpenTrustPolicy ? onOpenTrustPolicy('returns') : undefined)}
                  className="hover:text-[#F7F5F0] transition-colors cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9CAF88] rounded-[2px]"
                >
                  Returns (14-Day Guarantee)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => (onOpenTrustPolicy ? onOpenTrustPolicy('contact') : undefined)}
                  className="hover:text-[#F7F5F0] transition-colors cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9CAF88] rounded-[2px]"
                >
                  Care: +91 11 4089 7210 · clinic@aegismen.in
                </button>
              </li>
            </ul>
          </nav>
        </div>

        <div className="pt-8 border-t border-[#525F76]/50 flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] font-mono-spec text-[#EAE5D9] uppercase tracking-widest">
          <p>
            &copy; 2026 AEGIS DERMAL FORMULATIONS PVT. LTD. (NEW DELHI). ALL RIGHTS RESERVED.
          </p>
          <div className="flex gap-6">
            <button
              type="button"
              onClick={() => (onOpenTrustPolicy ? onOpenTrustPolicy('privacy') : undefined)}
              className="hover:text-[#F7F5F0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9CAF88] rounded-[2px] transition-colors cursor-pointer uppercase"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => (onOpenTrustPolicy ? onOpenTrustPolicy('terms') : undefined)}
              className="hover:text-[#F7F5F0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9CAF88] rounded-[2px] transition-colors cursor-pointer uppercase"
            >
              Terms of Formulation
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
