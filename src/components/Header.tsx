import React, { useState, useEffect, useRef } from 'react';
import { NavView } from '../types';
import { getViewPath } from '../utils/seoRoutes';
import { BrandLogo } from './BrandLogo';
import { Search, Heart, ShoppingBag, Menu, X, MessageSquare } from 'lucide-react';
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
  const [isAddedPopping, setIsAddedPopping] = useState(false);
  const [badgeUpdateSeq, setBadgeUpdateSeq] = useState(0);
  const prevCountRef = useRef(cartCount);
  const hasMountedRef = useRef(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      prevCountRef.current = cartCount;
      return;
    }

    if (cartCount !== prevCountRef.current) {
      setBadgeUpdateSeq((seq) => seq + 1);
      if (cartCount > prevCountRef.current) {
        setIsAddedPopping(true);
        const timer = setTimeout(() => setIsAddedPopping(false), 750);
        prevCountRef.current = cartCount;
        return () => clearTimeout(timer);
      }
      prevCountRef.current = cartCount;
    }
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
    <header className="sticky top-0 z-40 bg-[#F7F5F0]/98 backdrop-blur-xl border-b border-[#7C7567] text-[#070908]">
      {/* Locked 1-row, 3-zone warm-light clinical architectural header */}
      <div className="max-w-7xl mx-auto h-16 sm:h-[70px] px-3 sm:px-5 lg:px-6 xl:px-8 flex items-center justify-between gap-2 sm:gap-4 lg:gap-3 xl:gap-6">
        {/* Zone 1: Unified Brand Wordmark + Minimal Editorial Tagline */}
        <div className="flex items-center gap-1.5 sm:gap-3 xl:gap-3.5 min-w-0 shrink-0 self-center">
          <a
            id="header-brand-logo"
            href="/"
            onClick={(e) => handleNavClick(e, 'home')}
            className="cursor-pointer inline-flex items-center self-center select-none whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#27351D] rounded-[3px] transition-opacity duration-200 hover:opacity-85"
            aria-label="AEGIS MEN — Home"
          >
            <BrandLogo
              variant="dark"
              size={30}
              strokeWidth={1.9}
              showWordmark={true}
              compactMobile={true}
            />
          </a>
          <span
            className="inline-flex items-center gap-1.5 sm:gap-2.5 shrink-0 whitespace-nowrap font-normal text-[19px] leading-[27px]"
            aria-label="Science × Simplicity"
          >
            <span aria-hidden="true" className="h-3.5 sm:h-4.5 w-px bg-[#8A8374]" />
            <span className="inline-flex items-center gap-0.5 sm:gap-1 text-[10.5px] sm:text-[13px] font-serif-editorial italic font-normal text-[#2D332E] tracking-[0.02em] sm:tracking-[0.04em] leading-[12px] sm:leading-[14px]">
              <span>Science</span>
              <span aria-hidden="true" className="not-italic font-mono-spec text-[#3A4A2E] font-normal">×</span>
              <span>Simplicity</span>
            </span>
          </span>
        </div>

        {/* Zone 2: Concise Single-Line Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-3.5 xl:gap-6 text-[10px] xl:text-[11px] font-semibold tracking-[0.09em] xl:tracking-[0.12em]"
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
                className={`py-1.5 transition-colors relative cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#202C18] rounded-[2px] ${
                  isActive
                    ? 'text-[#070908] font-bold'
                    : 'text-[#1B201C] hover:text-[#070908]'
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

        {/* Zone 3: Search, Wishlist, Primary Bag Action & Mobile Menu */}
        <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
          <button
            id="header-search-btn"
            type="button"
            onClick={onOpenSearch}
            className="p-1.5 sm:p-2 transition-colors rounded-[3px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#202C18] cursor-pointer text-[#1B201C] hover:text-[#070908] hover:bg-[#E2DCD0]"
            aria-label="Search Formulations"
            title="Search"
          >
            <Search className="w-4 h-4" />
          </button>

          <button
            id="header-wishlist-btn"
            type="button"
            onClick={onOpenWishlist}
            className="hidden sm:inline-flex relative p-2 transition-colors rounded-[3px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#202C18] cursor-pointer text-[#1B201C] hover:text-[#070908] hover:bg-[#E2DCD0]"
            aria-label={`Saved Products (${wishlistCount} items)`}
            title="Wishlist"
          >
            <Heart className="w-4 h-4" />
            {wishlistCount > 0 && (
              <motion.span
                key={`wishlist-${wishlistCount}`}
                initial={prefersReducedMotion ? false : { scale: 0.45 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 460, damping: 18, mass: 0.7 }}
                className="absolute top-0.5 right-0.5 w-3.5 h-3.5 bg-[#3A4A2E] text-[#F7F5F0] rounded-[2px] text-[8px] font-mono-spec flex items-center justify-center font-semibold tabular-nums"
              >
                {wishlistCount}
              </motion.span>
            )}
          </button>

          <motion.button
            id="header-bag-btn"
            key={`bag-btn-spring-${badgeUpdateSeq}`}
            type="button"
            onClick={onOpenCart}
            initial={
              badgeUpdateSeq > 0 && !prefersReducedMotion ? { scale: 1.08 } : false
            }
            animate={{ scale: 1 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { type: 'spring', stiffness: 440, damping: 18, mass: 0.75 }
            }
            className="btn-liquid-olive relative flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3.5 py-1.5 sm:py-2 text-[11px] font-mono-spec tracking-wider cursor-pointer select-none whitespace-nowrap shrink-0 tabular-nums rounded-[3px] bg-[#3A4A2E] text-[#F7F5F0] border border-[#2B3821]"
            aria-label={`Shopping Bag (${cartCount} items)`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span className="hidden sm:inline font-semibold">BAG</span>
            <motion.span
              id="header-cart-badge"
              key={`cart-badge-${badgeUpdateSeq}-${cartCount}`}
              initial={
                badgeUpdateSeq > 0 && !prefersReducedMotion
                  ? { scale: 0.42, opacity: 0.65 }
                  : false
              }
              animate={{ scale: 1, opacity: 1 }}
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : { type: 'spring', stiffness: 520, damping: 16, mass: 0.65 }
              }
              className="inline-flex items-center justify-center min-w-[18px] sm:min-w-[20px] h-[17px] sm:h-[18px] px-1 sm:px-1.5 rounded-[2px] bg-[#F7F5F0] text-[#181A19] text-[10px] font-bold leading-none tabular-nums shadow-2xs will-change-transform"
            >
              {cartCount}
            </motion.span>
            <AnimatePresence>
              {isAddedPopping && (
                <motion.span
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 8, scale: 0.88 }}
                  animate={{ opacity: 1, y: -26, scale: 1 }}
                  exit={{ opacity: 0, y: -32, scale: 0.94 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 22 }}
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
            className="lg:hidden inline-flex items-center gap-1 px-2 py-1.5 rounded-[3px] border border-[#9E9788] bg-[#EAE5D9]/80 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3821] cursor-pointer text-[#0B0D0C] hover:bg-[#E2DCD0]"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            <span className="hidden min-[380px]:inline text-[10px] font-mono-spec font-semibold tracking-wider">
              {mobileMenuOpen ? 'CLOSE' : 'MENU'}
            </span>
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
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenWishlist();
                }}
                className="sm:hidden w-full text-left py-2.5 border-b border-[#9E9788] flex items-center justify-between text-[#0B0D0C] cursor-pointer whitespace-nowrap"
              >
                <span className="inline-flex items-center gap-2">
                  <Heart className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>SAVED ITEMS</span>
                </span>
                {wishlistCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-[2px] bg-[#3A4A2E] text-[#F7F5F0] text-[10px] font-bold tabular-nums">
                    {wishlistCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  window.dispatchEvent(new Event('aegis:open-chat'));
                }}
                className="w-full text-left py-2.5 flex items-center gap-2 text-[#232F1B] font-semibold cursor-pointer whitespace-nowrap"
              >
                <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                <span>AI SKINCARE GUIDE</span>
              </button>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
