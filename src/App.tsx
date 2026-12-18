import React, { useState, useEffect, lazy, Suspense } from 'react';
import { NavView, Product, CartItem, PurchaseType, DeliveryFrequency } from './types';
import { PRODUCTS } from './data/products';
import { AnnouncementBar } from './components/AnnouncementBar';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { AmbientGridBackground } from './components/AmbientGridBackground';
import { ProtocolSpotlightStage } from './components/ProtocolSpotlightStage';
import { BrandPhilosophy } from './components/BrandPhilosophy';
import { ClinicalComparison } from './components/ClinicalComparison';
import { CustomerReviews } from './components/CustomerReviews';
import { FrequentlyAskedQuestions } from './components/FrequentlyAskedQuestions';
import { NewsletterSection } from './components/NewsletterSection';
import { Footer } from './components/Footer';
import { Toast } from './components/Toast';
import type { TrustPolicyTab } from './components/TrustPolicyModal';
import { useAssetPreload } from './hooks/useAssetPreload';
import { useEditorialHeadingReveal } from './hooks/useEditorialHeadingReveal';
import { applyDocumentSeo, getProductPath, getViewPath, resolveLocationToView } from './utils/seoRoutes';
import { ChevronUp } from 'lucide-react';
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from 'motion/react';

const ProductDetailModal = lazy(() => import('./components/ProductDetailModal'));
const ProductDetailView = lazy(() => import('./components/ProductDetailView'));
const SkinAnalystView = lazy(() =>
  import('./components/SkinAnalystView').then((m) => ({ default: m.SkinAnalystView }))
);
const ShopView = lazy(() =>
  import('./components/ShopView').then((m) => ({ default: m.ShopView }))
);
const IngredientsView = lazy(() =>
  import('./components/IngredientsView').then((m) => ({ default: m.IngredientsView }))
);
const JournalView = lazy(() =>
  import('./components/JournalView').then((m) => ({ default: m.JournalView }))
);
const AboutView = lazy(() =>
  import('./components/AboutView').then((m) => ({ default: m.AboutView }))
);
const CartDrawer = lazy(() =>
  import('./components/CartDrawer').then((m) => ({ default: m.CartDrawer }))
);
const WishlistDrawer = lazy(() =>
  import('./components/WishlistDrawer').then((m) => ({ default: m.WishlistDrawer }))
);
const SearchModal = lazy(() =>
  import('./components/SearchModal').then((m) => ({ default: m.SearchModal }))
);
const CheckoutModal = lazy(() =>
  import('./components/CheckoutModal').then((m) => ({ default: m.CheckoutModal }))
);
const TrustPolicyModal = lazy(() =>
  import('./components/TrustPolicyModal').then((m) => ({ default: m.TrustPolicyModal }))
);
const AegisAIChatbot = lazy(() =>
  import('./components/AegisAIChatbot').then((m) => ({ default: m.AegisAIChatbot }))
);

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

  const [currentView, setCurrentView] = useState<NavView>(() => {
    if (typeof window === 'undefined') return 'home';
    return resolveLocationToView(window.location.pathname, window.location.hash).view;
  });
  const [routeProductId, setRouteProductId] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    return resolveLocationToView(window.location.pathname, window.location.hash).productId || null;
  });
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

  const activeRouteProduct = routeProductId
    ? PRODUCTS.find((p) => p.id === routeProductId) || null
    : null;

  useEffect(() => {
    applyDocumentSeo(currentView, activeRouteProduct);
  }, [currentView, activeRouteProduct]);

  useEffect(() => {
    const syncRouteFromLocation = () => {
      const { view, normalizedPath, shouldReplaceHistory, productId } = resolveLocationToView(
        window.location.pathname,
        window.location.hash
      );
      setCurrentView(view);
      setRouteProductId(productId || null);
      if (shouldReplaceHistory && window.location.pathname + window.location.hash !== normalizedPath) {
        window.history.replaceState(null, '', normalizedPath);
      }
      if (window.location.hash === '#aegis-home-faq') {
        setTimeout(() => {
          document.getElementById('aegis-home-faq')?.scrollIntoView({ behavior: 'smooth' });
        }, 120);
      }
    };

    syncRouteFromLocation();
    window.addEventListener('popstate', syncRouteFromLocation);
    window.addEventListener('hashchange', syncRouteFromLocation);
    return () => {
      window.removeEventListener('popstate', syncRouteFromLocation);
      window.removeEventListener('hashchange', syncRouteFromLocation);
    };
  }, []);

  const changeView = (view: NavView) => {
    const normalizedView: NavView =
      view === 'quiz' || view === 'skin-analyst' || view === 'routines'
        ? 'skin-analysis'
        : view;
    const targetPath = getViewPath(normalizedView, activeRouteProduct);
    if (normalizedView !== 'product') {
      setRouteProductId(null);
    }
    setCurrentView(normalizedView);
    if (window.location.pathname !== targetPath || window.location.hash) {
      window.history.pushState(null, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openProductFullPage = (product: Product) => {
    const targetPath = getProductPath(product);
    setRouteProductId(product.id);
    setCurrentView('product');
    setSelectedProductId(null);
    setRecentlyViewedIds((prev) => {
      const filtered = prev.filter((id) => id !== product.id);
      const updated = [product.id, ...filtered].slice(0, 6);
      try {
        localStorage.setItem('aegis_recently_viewed', JSON.stringify(updated));
      } catch {}
      return updated;
    });
    if (window.location.pathname !== targetPath || window.location.hash) {
      window.history.pushState(null, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openJournalArticle = (articleId: string) => {
    setJournalInitialArticleId(articleId);
    setRouteProductId(null);
    setCurrentView('journal');
    if (window.location.pathname !== '/journal' || window.location.hash) {
      window.history.pushState(null, '', '/journal');
    }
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
      {/* Continuous Shared Ambient Architectural Grid & Scroll Atmosphere Across All Views */}
      <AmbientGridBackground />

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
            className="fixed bottom-5 left-4 sm:bottom-6 sm:left-6 z-40 p-2.5 rounded-full bg-[#F7F5F0]/95 hover:bg-[#3A4A2E] text-[#0B0D0C] hover:text-[#F7F5F0] border border-[#9E9788] shadow-md backdrop-blur-md cursor-pointer flex items-center justify-center hover:scale-105 active:scale-90 transition-all"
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
      <main id="main-content" className="flex-1 relative z-10" tabIndex={-1}>
        {currentView === 'home' && (
          <div className="relative bg-transparent text-[#121413]">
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

        <Suspense
          fallback={
            currentView !== 'home' ? (
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center text-xs font-mono-spec uppercase tracking-widest text-[#2D332E]">
                Loading Formulation View...
              </div>
            ) : null
          }
        >
          {currentView === 'shop' && (
            <ShopView
              onSelectProduct={handleSelectProduct}
              onAddToCart={handleAddToCart}
              onToggleWishlist={handleToggleWishlist}
              wishlistIds={wishlistIds}
              recentlyViewedIds={recentlyViewedIds}
            />
          )}

          {currentView === 'product' && activeRouteProduct && (
            <ProductDetailView
              product={activeRouteProduct}
              setCurrentView={changeView}
              onAddToCart={handleAddToCart}
              onAddMultipleToCart={handleAddMultipleToCart}
              onToggleWishlist={handleToggleWishlist}
              onSelectProduct={(productId) => {
                const nextProd = PRODUCTS.find((p) => p.id === productId);
                if (nextProd) openProductFullPage(nextProd);
              }}
              isWishlisted={wishlistIds.includes(activeRouteProduct.id)}
              onShowToast={showToast}
            />
          )}

          {currentView === 'product' && !activeRouteProduct && (
            <ShopView
              onSelectProduct={handleSelectProduct}
              onAddToCart={handleAddToCart}
              onToggleWishlist={handleToggleWishlist}
              wishlistIds={wishlistIds}
              recentlyViewedIds={recentlyViewedIds}
            />
          )}

          {(currentView === 'skin-analysis' ||
            currentView === 'skin-analyst' ||
            currentView === 'routines' ||
            currentView === 'quiz') && (
            <SkinAnalystView
              setCurrentView={changeView}
              onSelectProduct={handleSelectProduct}
              onAddToCart={handleAddToCart}
              onAddMultipleToCart={handleAddMultipleToCart}
              onOpenJournalArticle={openJournalArticle}
              onShowToast={showToast}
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
        </Suspense>
      </main>

      {/* Dark Editorial Footer */}
      <Footer
        setCurrentView={changeView}
        onOpenTrustPolicy={handleOpenTrustPolicy}
      />

      {/* Lazy Modals & Drawers */}
      {isCartOpen && (
        <Suspense fallback={null}>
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
            onAddToCart={(product) => handleAddToCart(product, 1)}
          />
        </Suspense>
      )}

      {isWishlistOpen && (
        <Suspense fallback={null}>
          <WishlistDrawer
            isOpen={isWishlistOpen}
            onClose={() => setIsWishlistOpen(false)}
            wishlistIds={wishlistIds}
            onToggleWishlist={handleToggleWishlist}
            onAddToCart={handleAddToCart}
            onSelectProduct={handleSelectProduct}
            setCurrentView={changeView}
          />
        </Suspense>
      )}

      {isSearchOpen && (
        <Suspense fallback={null}>
          <SearchModal
            isOpen={isSearchOpen}
            onClose={() => setIsSearchOpen(false)}
            onSelectProduct={handleSelectProduct}
            setCurrentView={changeView}
          />
        </Suspense>
      )}

      <Suspense fallback={null}>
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
              onOpenFullPage={openProductFullPage}
              isWishlisted={wishlistIds.includes(selectedProduct.id)}
              onShowToast={showToast}
            />
          )}
        </AnimatePresence>
      </Suspense>

      {isCheckoutOpen && (
        <Suspense fallback={null}>
          <CheckoutModal
            isOpen={isCheckoutOpen}
            onClose={() => setIsCheckoutOpen(false)}
            items={cartItems}
            onClearCart={handleClearCart}
          />
        </Suspense>
      )}

      {isTrustPolicyOpen && (
        <Suspense fallback={null}>
          <TrustPolicyModal
            isOpen={isTrustPolicyOpen}
            initialTab={trustPolicyTab}
            onClose={() => setIsTrustPolicyOpen(false)}
            onNavigateShop={() => changeView('shop')}
          />
        </Suspense>
      )}

      {/* Global Toast Notification */}
      <Toast message={toastMessage} onClose={() => setToastMessage(null)} />

      {/* AEGIS AI Skincare Guide Chatbot */}
      <Suspense fallback={null}>
        <AegisAIChatbot
          onSelectProduct={handleSelectProduct}
          onAddToCart={handleAddToCart}
          onOpenQuiz={() => changeView('skin-analysis')}
        />
      </Suspense>
    </div>
  );
}

export default App;
