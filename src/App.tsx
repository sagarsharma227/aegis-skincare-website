import React, { useState, useEffect } from 'react';
import { NavView, Product, CartItem, PurchaseType, DeliveryFrequency } from './types';
import { PRODUCTS } from './data/products';
import { AnnouncementBar } from './components/AnnouncementBar';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { GlobalScrollAtmosphere } from './components/GlobalScrollAtmosphere';
import { ProtocolSpotlightStage } from './components/ProtocolSpotlightStage';
import { BrandPhilosophy } from './components/BrandPhilosophy';
import { ClinicalComparison } from './components/ClinicalComparison';
import { CustomerReviews } from './components/CustomerReviews';
import { FrequentlyAskedQuestions } from './components/FrequentlyAskedQuestions';
import { NewsletterSection } from './components/NewsletterSection';
import { ProductDetailModal } from './components/ProductDetailModal';
import { SkinAnalystView } from './components/SkinAnalystView';
import { ShopView } from './components/ShopView';
import { RoutinesView } from './components/RoutinesView';
import { IngredientsView } from './components/IngredientsView';
import { JournalView } from './components/JournalView';
import { AboutView } from './components/AboutView';
import { CartDrawer } from './components/CartDrawer';
import { WishlistDrawer } from './components/WishlistDrawer';
import { SearchModal } from './components/SearchModal';
import { CheckoutModal } from './components/CheckoutModal';
import { TrustPolicyModal, TrustPolicyTab } from './components/TrustPolicyModal';
import { Footer } from './components/Footer';
import { Toast } from './components/Toast';
import { AegisAIChatbot } from './components/AegisAIChatbot';
import { useAssetPreload } from './hooks/useAssetPreload';
import { useEditorialHeadingReveal } from './hooks/useEditorialHeadingReveal';
import { ChevronUp } from 'lucide-react';
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from 'motion/react';

export function App() {
  useAssetPreload();

  useEffect(() => {
    document.documentElement.classList.remove('dark');
  }, []);

  const { scrollYProgress } = useScroll();
  const [showScrollTop, setShowScrollTop] = useState(false);

  useMotionValueEvent(scrollYProgress, 'change', (latest: number) => {
    setShowScrollTop(latest > 0.12);
  });

  // Sync memory images to server safely (runs once on load)
  useEffect(() => {
    const syncImages = async () => {
      try {
        const images: { id: string; dataUrl: string }[] = [];

        const scanStorage = (storage: Storage) => {
          try {
            for (let i = 0; i < storage.length; i++) {
              const key = storage.key(i);
              if (!key) continue;
              const dataUrl = storage.getItem(key);
              if (dataUrl && (dataUrl.startsWith('data:image') || dataUrl.startsWith('http'))) {
                let id = '';
                if (key.startsWith('custom_image_')) {
                  id = key
                    .replace('custom_image_', '')
                    .replace(/^aegis_/, 'aegis-')
                    .replace(/_/g, '-');
                } else if (
                  key.startsWith('aegis_') ||
                  key.startsWith('aegis-') ||
                  key.startsWith('art-')
                ) {
                  id = key.replace(/_/g, '-');
                }
                if (id && !images.some((img) => img.id === id)) {
                  images.push({ id, dataUrl });
                }
              }
            }
          } catch {}
        };

        scanStorage(localStorage);
        scanStorage(sessionStorage);

        if (images.length > 0) {
          await fetch('/api/sync-images', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ images })
          }).catch(() => null);
        }
      } catch {}
    };

    syncImages();
  }, []);

  const [currentView, setCurrentView] = useState<NavView>('home');
  const [journalInitialArticleId, setJournalInitialArticleId] = useState<string | null>(null);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);

  useEditorialHeadingReveal(currentView);

  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('aegis_recently_viewed');
      if (saved) {
        const parsed = (JSON.parse(saved) as string[]).map((id) =>
          id === 'aegis-shield' ? 'aegis-shield-matte' : id
        );
        return Array.from(new Set(parsed)).filter((id) => PRODUCTS.some((p) => p.id === id));
      }
      return ['aegis-purify', 'aegis-clear', 'aegis-shield-matte'];
    } catch {
      return ['aegis-purify', 'aegis-clear', 'aegis-shield-matte'];
    }
  });

  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('aegis_cart');
      if (saved) {
        const parsed = JSON.parse(saved) as CartItem[];
        const shieldMatte = PRODUCTS.find((p) => p.id === 'aegis-shield-matte');
        return parsed
          .map((item) => {
            if (item.product?.id === 'aegis-shield' && shieldMatte) {
              return { ...item, product: shieldMatte };
            }
            const freshProduct = PRODUCTS.find((p) => p.id === item.product?.id);
            return freshProduct ? { ...item, product: freshProduct } : null;
          })
          .filter((item): item is CartItem => Boolean(item));
      }
      return [];
    } catch {
      return [];
    }
  });

  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('aegis_wishlist');
      if (saved) {
        const parsed = (JSON.parse(saved) as string[]).map((id) =>
          id === 'aegis-shield' ? 'aegis-shield-matte' : id
        );
        return Array.from(new Set(parsed)).filter((id) => PRODUCTS.some((p) => p.id === id));
      }
      return [];
    } catch {
      return [];
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isTrustPolicyOpen, setIsTrustPolicyOpen] = useState(false);
  const [trustPolicyTab, setTrustPolicyTab] = useState<TrustPolicyTab>('privacy');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const handleOpenTrustPolicy = (tab: TrustPolicyTab = 'privacy') => {
    setTrustPolicyTab(tab);
    setIsTrustPolicyOpen(true);
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((current) => (current === msg ? null : current));
    }, 3200);
  };

  const handleSelectProduct = (productId: string) => {
    setSelectedProductId(productId);
    setRecentlyViewedIds((prev) => {
      const filtered = prev.filter((id) => id !== productId);
      const updated = [productId, ...filtered].slice(0, 6);
      try {
        localStorage.setItem('aegis_recently_viewed', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  useEffect(() => {
    try {
      localStorage.setItem('aegis_cart', JSON.stringify(cartItems));
    } catch {}
  }, [cartItems]);

  useEffect(() => {
    try {
      localStorage.setItem('aegis_wishlist', JSON.stringify(wishlistIds));
    } catch {}
  }, [wishlistIds]);

  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash.replace('#', '');
      if (hash === 'sagar') {
        setCurrentView('about');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      if (hash === 'quiz') {
        setCurrentView('skin-analyst');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      if (hash === 'tracker') {
        setCurrentView('home');
        window.history.replaceState(null, '', '#home');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const validViews: NavView[] = [
        'home',
        'shop',
        'skin-analyst',
        'routines',
        'ingredients',
        'journal',
        'about'
      ];
      if (validViews.includes(hash as NavView)) {
        setCurrentView(hash as NavView);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };
    handleHash();
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  const changeView = (view: NavView) => {
    if (view === 'skin-analyst' || view === 'quiz') {
      setCurrentView('skin-analyst');
      window.location.hash = 'skin-analyst';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setCurrentView(view);
    window.location.hash = view;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openJournalArticle = (articleId: string) => {
    setJournalInitialArticleId(articleId);
    setCurrentView('journal');
    window.location.hash = 'journal';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddToCart = (
    product: Product,
    quantity = 1,
    purchaseType: PurchaseType = 'one-time',
    deliveryFrequency: DeliveryFrequency = 30
  ) => {
    setCartItems((prev) => {
      const existing = prev.find(
        (item) =>
          item.product.id === product.id &&
          (item.purchaseType || 'one-time') === purchaseType
      );
      if (existing) {
        return prev.map((item) =>
          item === existing
            ? {
                ...item,
                quantity: item.quantity + quantity,
                deliveryFrequency:
                  purchaseType === 'subscription' ? deliveryFrequency : undefined
              }
            : item
        );
      }
      return [
        ...prev,
        {
          product,
          quantity,
          purchaseType,
          deliveryFrequency: purchaseType === 'subscription' ? deliveryFrequency : undefined
        }
      ];
    });
    const planLabel =
      purchaseType === 'subscription'
        ? ` (Subscribe & Save · Every ${deliveryFrequency} Days)`
        : '';
    showToast(`Added ${product.name}${planLabel} to bag.`);
  };

  const handleAddMultipleToCart = (products: Product[]) => {
    setCartItems((prev) => {
      const next = [...prev];
      for (const product of products) {
        const existing = next.find(
          (item) =>
            item.product.id === product.id &&
            (item.purchaseType || 'one-time') === 'one-time'
        );
        if (existing) {
          existing.quantity += 1;
        } else {
          next.push({ product, quantity: 1, purchaseType: 'one-time' });
        }
      }
      return next;
    });
    showToast(`Added ${products.length} routine formulas to your bag.`);
    setIsCartOpen(true);
  };

  const handleUpdateQuantity = (
    productId: string,
    delta: number,
    purchaseType: PurchaseType = 'one-time'
  ) => {
    setCartItems((prev) =>
      prev
        .map((item) => {
          if (
            item.product.id === productId &&
            (item.purchaseType || 'one-time') === purchaseType
          ) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const handleRemoveItem = (
    productId: string,
    purchaseType: PurchaseType = 'one-time'
  ) => {
    setCartItems((prev) =>
      prev.filter(
        (item) =>
          !(
            item.product.id === productId &&
            (item.purchaseType || 'one-time') === purchaseType
          )
      )
    );
  };

  const handleUpdateCartSubscription = (
    productId: string,
    currentPurchaseType: PurchaseType,
    nextPurchaseType: PurchaseType,
    nextFrequency: DeliveryFrequency = 30
  ) => {
    setCartItems((prev) => {
      const sourceIndex = prev.findIndex(
        (item) =>
          item.product.id === productId &&
          (item.purchaseType || 'one-time') === currentPurchaseType
      );
      if (sourceIndex === -1) return prev;
      const sourceItem = prev[sourceIndex];

      if (currentPurchaseType !== nextPurchaseType) {
        const targetIndex = prev.findIndex(
          (item, idx) =>
            idx !== sourceIndex &&
            item.product.id === productId &&
            (item.purchaseType || 'one-time') === nextPurchaseType
        );
        if (targetIndex !== -1) {
          return prev
            .map((item, idx) => {
              if (idx === targetIndex) {
                return {
                  ...item,
                  quantity: item.quantity + sourceItem.quantity,
                  purchaseType: nextPurchaseType,
                  deliveryFrequency:
                    nextPurchaseType === 'subscription' ? nextFrequency : undefined
                };
              }
              return item;
            })
            .filter((_, idx) => idx !== sourceIndex);
        }
      }

      return prev.map((item, idx) =>
        idx === sourceIndex
          ? {
              ...item,
              purchaseType: nextPurchaseType,
              deliveryFrequency:
                nextPurchaseType === 'subscription' ? nextFrequency : undefined
            }
          : item
      );
    });
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const handleToggleWishlist = (productId: string) => {
    setWishlistIds((prev) => {
      if (prev.includes(productId)) {
        showToast('Removed formula from saved items.');
        return prev.filter((id) => id !== productId);
      } else {
        showToast('Saved formula to wishlist.');
        return [...prev, productId];
      }
    });
  };

  const selectedProduct = selectedProductId
    ? PRODUCTS.find((p) => p.id === selectedProductId)
    : null;

  const totalCartCount = cartItems.reduce((acc, i) => acc + i.quantity, 0);

  return (
    <div className="min-h-screen bg-[#EAE5D9] text-[#121413] font-sans antialiased flex flex-col justify-between selection:bg-[#3A4A2E] selection:text-[#F7F5F0] relative">
      {/* Quick Scroll-to-Top Floating Button */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            id="mobile-scroll-to-top-btn"
            initial={{ opacity: 0, scale: 0.8, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 16 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="fixed bottom-6 left-5 sm:left-6 z-40 p-2.5 rounded-full bg-[#F7F5F0]/95 hover:bg-[#3A4A2E] text-[#121413] hover:text-[#F7F5F0] border border-[#B8B2A4] shadow-md backdrop-blur-md cursor-pointer flex items-center justify-center hover:scale-105 active:scale-90 transition-all"
            aria-label="Scroll to top"
            title="Scroll to top"
          >
            <ChevronUp className="w-4 h-4" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Accessible Skip to Content Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2.5 focus:bg-[#3A4A2E] focus:text-[#F7F5F0] focus:rounded-[3px] focus:font-mono-spec focus:text-xs focus:shadow-xl focus:outline-none"
      >
        Skip to main content
      </a>

      {/* Top Announcement Bar */}
      <AnnouncementBar />

      {/* Locked Warm-Light Architectural Sticky Header */}
      <Header
        currentView={currentView}
        setCurrentView={changeView}
        cartCount={totalCartCount}
        wishlistCount={wishlistIds.length}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenWishlist={() => setIsWishlistOpen(true)}
        onOpenSearch={() => setIsSearchOpen(true)}
      />

      {/* Main Content Views */}
      <main id="main-content" className="flex-1" tabIndex={-1}>
        {currentView === 'home' && (
          <div className="relative bg-[#EAE5D9] text-[#121413]">
            {/* Continuous Top-to-Bottom Synchronized Background 3D Layer */}
            <GlobalScrollAtmosphere />

            <div className="relative z-10">
              {/* 1. Sole Flagship Hero: AEGIS CLEAR ROUTINE (Purify, Clear, Shield 3D Triad) */}
              <Hero
                setCurrentView={changeView}
                onSelectProduct={handleSelectProduct}
                onAddToCart={handleAddToCart}
                isCarouselPaused={Boolean(
                  selectedProduct ||
                    isCartOpen ||
                    isWishlistOpen ||
                    isSearchOpen ||
                    isCheckoutOpen
                )}
              />

              {/* 2. Built Around The Essentials */}
              <BrandPhilosophy />

              {/* 3. Foreground Progression Stage 01: PURIFY */}
              <ProtocolSpotlightStage
                stepKey="purify"
                onSelectProduct={handleSelectProduct}
                onAddToCart={handleAddToCart}
              />

              {/* 4. Formulation Contrast */}
              <ClinicalComparison />

              {/* 5. Foreground Progression Stage 02: CLEAR */}
              <ProtocolSpotlightStage
                stepKey="clear"
                onSelectProduct={handleSelectProduct}
                onAddToCart={handleAddToCart}
              />

              {/* 6. Everyday Experiences & Clinical FAQ */}
              <CustomerReviews onSelectProduct={handleSelectProduct} />
              <FrequentlyAskedQuestions setCurrentView={changeView} />

              {/* 8. Foreground Progression Stage 03: SHIELD */}
              <ProtocolSpotlightStage
                stepKey="shield"
                onSelectProduct={handleSelectProduct}
                onAddToCart={handleAddToCart}
              />

              {/* 8. Clinical Dispatches Leading Into Dark Editorial Footer */}
              <NewsletterSection onSuccessToast={showToast} />
            </div>
          </div>
        )}

        {currentView === 'shop' && (
          <ShopView
            onSelectProduct={handleSelectProduct}
            onAddToCart={handleAddToCart}
            onToggleWishlist={handleToggleWishlist}
            wishlistIds={wishlistIds}
            recentlyViewedIds={recentlyViewedIds}
          />
        )}

        {(currentView === 'skin-analyst' || currentView === 'quiz') && (
          <SkinAnalystView
            setCurrentView={changeView}
            onSelectProduct={handleSelectProduct}
            onAddToCart={handleAddToCart}
            onAddMultipleToCart={handleAddMultipleToCart}
            onOpenJournalArticle={openJournalArticle}
          />
        )}

        {currentView === 'routines' && (
          <RoutinesView
            setCurrentView={changeView}
            onSelectProduct={handleSelectProduct}
            onAddToCart={handleAddToCart}
            onAddMultipleToCart={handleAddMultipleToCart}
          />
        )}

        {currentView === 'ingredients' && (
          <IngredientsView
            setCurrentView={changeView}
            onSelectProduct={handleSelectProduct}
          />
        )}

        {currentView === 'journal' && (
          <JournalView
            setCurrentView={changeView}
            onSelectProduct={handleSelectProduct}
            onAddToCart={handleAddToCart}
            initialArticleId={journalInitialArticleId}
            onConsumeInitialArticle={() => setJournalInitialArticleId(null)}
          />
        )}

        {currentView === 'about' && (
          <AboutView setCurrentView={changeView} />
        )}
      </main>

      {/* Dark Editorial Footer */}
      <Footer
        setCurrentView={changeView}
        onOpenTrustPolicy={handleOpenTrustPolicy}
      />

      {/* Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onUpdateSubscription={handleUpdateCartSubscription}
        onOpenCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
        setCurrentView={changeView}
      />

      {/* Wishlist Drawer */}
      <WishlistDrawer
        isOpen={isWishlistOpen}
        onClose={() => setIsWishlistOpen(false)}
        wishlistIds={wishlistIds}
        onToggleWishlist={handleToggleWishlist}
        onAddToCart={handleAddToCart}
        onSelectProduct={handleSelectProduct}
        setCurrentView={changeView}
      />

      {/* Global Search Modal */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectProduct={handleSelectProduct}
        setCurrentView={changeView}
      />

      {/* Product Detail Modal */}
      <AnimatePresence mode="wait">
        {selectedProduct && (
          <ProductDetailModal
            key={selectedProduct.id}
            product={selectedProduct}
            onClose={() => setSelectedProductId(null)}
            onAddToCart={handleAddToCart}
            onAddMultipleToCart={handleAddMultipleToCart}
            onToggleWishlist={handleToggleWishlist}
            onSelectProduct={handleSelectProduct}
            isWishlisted={wishlistIds.includes(selectedProduct.id)}
            onShowToast={showToast}
          />
        )}
      </AnimatePresence>

      {/* Checkout Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        items={cartItems}
        onClearCart={handleClearCart}
      />

      {/* Trust, Legal Policies & Contact Modal */}
      <TrustPolicyModal
        isOpen={isTrustPolicyOpen}
        initialTab={trustPolicyTab}
        onClose={() => setIsTrustPolicyOpen(false)}
        onNavigateShop={() => changeView('shop')}
      />

      {/* Global Toast Notification */}
      <Toast message={toastMessage} onClose={() => setToastMessage(null)} />

      {/* AEGIS AI Skincare Guide Chatbot */}
      <AegisAIChatbot
        onSelectProduct={handleSelectProduct}
        onAddToCart={handleAddToCart}
        onOpenQuiz={() => changeView('skin-analyst')}
      />
    </div>
  );
}

export default App;
