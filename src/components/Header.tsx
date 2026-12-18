import React, { useState, useEffect, useRef } from 'react';
import { NavView } from '../types';
import { getViewPath } from '../utils/seoRoutes';
import { BrandLogo } from './BrandLogo';
import { Search, Heart, ShoppingBag, Menu, X } from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';

interface HeaderProps {
  currentView: NavView;
  setCurrentView: (view: NavView) => void;
  cartCount: number;
  wishlistCount: number;
  onOpenCart: () => void;
  onOpenWishlist: () => void;
  onOpenSearch: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  setCurrentView,
  cartCount,
  wishlistCount,
  onOpenCart,
  onOpenWishlist,
  onOpenSearch
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isPopping, setIsPopping] = useState(false);
  const prevCountRef = useRef(cartCount);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (cartCount > prevCountRef.current) {
      setIsPopping(true);
      const timer = setTimeout(() => setIsPopping(false), 700);
      prevCountRef.current = cartCount;
      return () => clearTimeout(timer);
    }
    prevCountRef.current = cartCount;
  }, [cartCount]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const navLinks: { id: NavView; label: string; href: string }[] = [
    { id: 'home', label: 'HOME', href: getViewPath('home') },
    { id: 'shop', label: 'SHOP', href: getViewPath('shop') },
    { id: 'skin-analysis', label: 'SKIN ANALYSIS', href: getViewPath('skin-analysis') },
    { id: 'journal', label: 'JOURNAL', href: getViewPath('journal') },
    { id: 'about', label: 'ABOUT', href: getViewPath('about') }
  ];

  const isSkinAnalysisActive =
    currentView === 'skin-analysis' ||
    currentView === 'skin-analyst' ||
    currentView === 'routines' ||
    currentView === 'quiz';

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, viewId: NavView) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    setCurrentView(viewId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F7F5F0]/96 backdrop-blur-xl border-b border-[#9E9788] text-[#0B0D0C]">
      {/* Locked 1-row, 3-zone warm-light clinical architectural header */}
      <div className="max-w-7xl mx-auto h-16 sm:h-[72px] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Unified Brand Wordmark Centered Vertically */}
        <a
          id="header-brand-logo"
          href="/"
          onClick={(e) => handleNavClick(e, 'home')}
          className="cursor-pointer inline-flex items-center self-center select-none whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9CAF88] rounded-[3px] transition-opacity duration-200 hover:opacity-85"
          aria-label="AEGIS MEN"
        >
          <BrandLogo
            variant="dark"
            size={34}
            strokeWidth={1.9}
            showWordmark={true}
          />
        </a>

        {/* Zone 2: Concise Single-Line Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-6 xl:gap-8 text-[11px] font-medium tracking-[0.12em]"
        >
          {navLinks.map((link) => {
            const isActive =
              currentView === link.id ||
              (link.id === 'skin-analysis' && isSkinAnalysisActive);
            return (
              <a
                key={link.label}
                id={`nav-${link.label.toLowerCase().replace(/\s+/g, '-')}`}
                href={link.href}
                onClick={(e) => handleNavClick(e, link.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`py-1.5 transition-colors relative cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3821] rounded-[2px] ${
                  isActive
                    ? 'text-[#0B0D0C] font-bold'
                    : 'text-[#232724] hover:text-[#0B0D0C]'
                }`}
              >
                {link.label}
                {isActive && (
                  <motion.span
                    layoutId="activeNavIndicator"
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    className="absolute bottom-0 left-0 w-full h-[2px] bg-[#2B3821]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Search, Wishlist & Primary Bag Action */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            id="header-search-btn"
            type="button"
            onClick={onOpenSearch}
            className="p-2 transition-colors rounded-[3px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3821] cursor-pointer text-[#232724] hover:text-[#0B0D0C] hover:bg-[#EAE5D9]"
            aria-label="Search Formulations"
            title="Search"
          >
            <Search className="w-4 h-4" />
          </button>

          <button
            id="header-wishlist-btn"
            type="button"
            onClick={onOpenWishlist}
            className="relative p-2 transition-colors rounded-[3px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3821] cursor-pointer text-[#232724] hover:text-[#0B0D0C] hover:bg-[#EAE5D9]"
            aria-label={`Saved Products (${wishlistCount} items)`}
            title="Wishlist"
          >
            <Heart className="w-4 h-4" />
            {wishlistCount > 0 && (
              <motion.span
                initial={prefersReducedMotion ? false : { scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute top-0.5 right-0.5 w-3.5 h-3.5 bg-[#3A4A2E] text-[#F7F5F0] rounded-[2px] text-[8px] font-mono-spec flex items-center justify-center font-semibold tabular-nums"
              >
                {wishlistCount}
              </motion.span>
            )}
          </button>

          <motion.button
            id="header-bag-btn"
            type="button"
            onClick={onOpenCart}
            animate={
              isPopping && !prefersReducedMotion
                ? { scale: [1, 1.08, 0.98, 1] }
                : { scale: 1 }
            }
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="btn-liquid-olive relative flex items-center gap-2 px-3.5 py-2 text-[11px] font-mono-spec tracking-wider cursor-pointer select-none whitespace-nowrap shrink-0 tabular-nums rounded-[3px] bg-[#3A4A2E] text-[#F7F5F0] border border-[#2B3821]"
            aria-label={`Shopping Bag (${cartCount} items)`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span className="font-semibold">BAG ({cartCount})</span>
            <AnimatePresence>
              {isPopping && (
                <motion.span
                  initial={{ opacity: 0, y: 8, scale: 0.9 }}
                  animate={{ opacity: 1, y: -26, scale: 1 }}
                  exit={{ opacity: 0, y: -32 }}
                  transition={{ duration: 0.28 }}
                  className="absolute -top-1 right-2 bg-[#181A19] text-[#F7F5F0] border border-[#3A4A2E] text-[9px] font-mono-spec px-1.5 py-0.5 rounded-[3px] shadow-md pointer-events-none whitespace-nowrap"
                >
                  + Added
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>

          {/* Mobile Menu Toggle */}
          <button
            id="header-mobile-toggle"
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3821] cursor-pointer text-[#0B0D0C] hover:bg-[#EAE5D9]"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            id="mobile-nav-drawer"
            initial={prefersReducedMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, height: 0 }}
            className="lg:hidden border-t border-[#9E9788] bg-[#F7F5F0] text-[#0B0D0C] px-6 py-5 overflow-hidden shadow-lg"
          >
            <nav aria-label="Mobile Navigation" className="flex flex-col space-y-2 text-xs tracking-widest font-mono-spec">
              {navLinks.map((link) => {
                const isActive =
                  currentView === link.id ||
                  (link.id === 'skin-analysis' && isSkinAnalysisActive);
                return (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={(e) => {
                      handleNavClick(e, link.id);
                      setMobileMenuOpen(false);
                    }}
                    aria-current={isActive ? 'page' : undefined}
                    className={`text-left py-2.5 border-b border-[#9E9788] cursor-pointer whitespace-nowrap block ${
                      isActive ? 'text-[#2B3821] font-bold' : 'text-[#0B0D0C]'
                    }`}
                  >
                    {link.label}
                  </a>
                );
              })}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
