import React, { useState, useEffect, useRef } from 'react';
import { NavView } from '../types';
import { AegisMonogram } from './AegisMonogram';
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

  const navLinks: { id: NavView; label: string }[] = [
    { id: 'home', label: 'HOME' },
    { id: 'shop', label: 'SHOP' },
    { id: 'routines', label: 'ROUTINES' },
    { id: 'skin-analyst', label: 'SKIN ANALYST' },
    { id: 'journal', label: 'JOURNAL' },
    { id: 'about', label: 'ABOUT' }
  ];

  const handleNavClick = (viewId: NavView) => {
    setCurrentView(viewId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F7F5F0]/94 backdrop-blur-xl border-b border-[#B8B2A4] text-[#121413]">
      {/* Locked 1-row, 3-zone warm-light clinical architectural header */}
      <div className="max-w-7xl mx-auto h-16 sm:h-[70px] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          id="header-brand-logo"
          type="button"
          onClick={() => {
            setCurrentView('home');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="cursor-pointer flex items-center group select-none whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A4A2E] rounded-[3px]"
          aria-label="AEGIS MEN Home"
        >
          <AegisMonogram size={34} strokeWidth={1.5} showWordmark={true} color="#0B0D0C" accentColor="#0B0D0C" className="text-[#0B0D0C] transition-opacity hover:opacity-85" />
        </button>

        {/* Zone 2: Concise Single-Line Navigation Links */}
        <nav className="hidden lg:flex items-center gap-5 xl:gap-6 text-[11px] font-medium tracking-[0.12em]">
          {navLinks.map((link) => {
            const isActive =
              currentView === link.id ||
              (link.id === 'skin-analyst' && currentView === 'quiz');
            return (
              <button
                key={link.label}
                id={`nav-${link.label.toLowerCase().replace(/\s+/g, '-')}`}
                type="button"
                onClick={() => handleNavClick(link.id)}
                className={`py-1.5 transition-colors relative cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A4A2E] rounded-[2px] ${
                  isActive
                    ? 'text-[#121413] font-bold'
                    : 'text-[#3F4540] hover:text-[#121413]'
                }`}
              >
                {link.label}
                {isActive && (
                  <motion.span
                    layoutId="activeNavIndicator"
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    className="absolute bottom-0 left-0 w-full h-[2px] bg-[#3A4A2E]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Search, Wishlist & Primary Bag Action */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            id="header-search-btn"
            type="button"
            onClick={onOpenSearch}
            className="p-2 transition-colors rounded-[3px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A4A2E] cursor-pointer text-[#3F4540] hover:text-[#121413] hover:bg-[#EAE5D9]"
            aria-label="Search Formulations"
            title="Search"
          >
            <Search className="w-4 h-4" />
          </button>

          <button
            id="header-wishlist-btn"
            type="button"
            onClick={onOpenWishlist}
            className="relative p-2 transition-colors rounded-[3px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A4A2E] cursor-pointer text-[#3F4540] hover:text-[#121413] hover:bg-[#EAE5D9]"
            aria-label="Saved Products"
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
            className="btn-liquid-olive relative flex items-center gap-2 px-3.5 py-2 text-[11px] font-mono-spec tracking-wider cursor-pointer select-none whitespace-nowrap shrink-0 tabular-nums rounded-[3px] bg-[#3A4A2E] text-[#F7F5F0] border border-[#3A4A2E]"
            aria-label="Shopping Bag"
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
            className="lg:hidden p-2 rounded-[3px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A4A2E] cursor-pointer text-[#121413] hover:bg-[#EAE5D9]"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, height: 0 }}
            className="lg:hidden border-t border-[#B8B2A4] bg-[#F7F5F0] text-[#121413] px-6 py-5 overflow-hidden shadow-lg"
          >
            <nav className="flex flex-col space-y-2 text-xs tracking-widest font-mono-spec">
              {navLinks.map((link) => (
                <button
                  key={link.label}
                  type="button"
                  onClick={() => {
                    handleNavClick(link.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`text-left py-2.5 border-b border-[#B8B2A4] cursor-pointer whitespace-nowrap ${
                    currentView === link.id ||
                    (link.id === 'skin-analyst' && currentView === 'quiz')
                      ? 'text-[#3A4A2E] font-bold'
                      : 'text-[#121413]'
                  }`}
                >
                  {link.label}
                </button>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
