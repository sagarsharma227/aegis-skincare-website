import React, { useState, useMemo } from 'react';
import { Product, ProductCategory, SkinConcern, PurchaseType, DeliveryFrequency } from '../types';
import { PRODUCTS } from '../data/products';
import { ProductCard } from './ProductCard';
import { RecentlyViewed } from './RecentlyViewed';
import { ProductComparisonModal } from './ProductComparisonModal';
import { ShopFilters } from './ShopFilters';
import { ArrowUpDown, X, Layers } from 'lucide-react';
import { AegisMonogram } from './AegisMonogram';
import { motion, useReducedMotion } from 'motion/react';

interface ShopViewProps {
  onSelectProduct: (productId: string) => void;
  onAddToCart: (
    product: Product,
    quantity?: number,
    purchaseType?: PurchaseType,
    deliveryFrequency?: DeliveryFrequency
  ) => void;
  onToggleWishlist: (productId: string) => void;
  wishlistIds: string[];
  recentlyViewedIds: string[];
}

const EDITORIAL_EASE = [0.16, 1, 0.3, 1] as const;

export const ShopView: React.FC<ShopViewProps> = ({
  onSelectProduct,
  onAddToCart,
  onToggleWishlist,
  wishlistIds,
  recentlyViewedIds
}) => {
  const prefersReducedMotion = !!useReducedMotion();
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>('all');
  const [selectedConcern, setSelectedConcern] = useState<SkinConcern>('all');
  const [selectedSkinType, setSelectedSkinType] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'featured' | 'bestsellers' | 'price-low' | 'price-high'>('featured');
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [isCompareOpen, setIsCompareOpen] = useState(false);

  const toggleCompare = (productId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(productId)) {
        return prev.filter((id) => id !== productId);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), productId];
      }
      return [...prev, productId];
    });
  };

  const comparedProducts = compareIds
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter(Boolean) as Product[];

  const filteredProducts = useMemo(() => {
    const result = PRODUCTS.filter((p) => {
      const matchCat = selectedCategory === 'all' || p.category === selectedCategory;
      const matchCon =
        selectedConcern === 'all' ||
        p.concerns.includes(selectedConcern) ||
        (selectedConcern === 'shaving' && (p.concerns.includes('barrier') || p.id.includes('after') || p.id.includes('shaving')));

      const matchSkin =
        selectedSkinType === 'all' ||
        (p.skinTypes && p.skinTypes.some((t) => t.toLowerCase().includes(selectedSkinType.toLowerCase())));

      return matchCat && matchCon && matchSkin;
    });

    if (sortBy === 'price-low') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-high') {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'bestsellers') {
      result.sort((a, b) => {
        const isBestSeller = (p: Product) => {
          if (p.id === 'aegis-even-routine') return false;
          return (
            p.status === 'best-seller' ||
            p.id === 'aegis-repair' ||
            p.id === 'aegis-starter-bundle' ||
            p.id === 'aegis-after' ||
            p.badges?.includes('MOST POPULAR')
          );
        };
        const aBest = isBestSeller(a) ? 1 : 0;
        const bBest = isBestSeller(b) ? 1 : 0;
        if (aBest !== bBest) return bBest - aBest;
        return b.reviewCount - a.reviewCount;
      });
    } else if (sortBy === 'featured') {
      result.sort((a, b) => {
        if (a.id === 'aegis-starter-bundle' && b.id !== 'aegis-starter-bundle') return -1;
        if (b.id === 'aegis-starter-bundle' && a.id !== 'aegis-starter-bundle') return 1;
        if (a.id === 'aegis-clear-routine' && b.id !== 'aegis-clear-routine') return -1;
        if (b.id === 'aegis-clear-routine' && a.id !== 'aegis-clear-routine') return 1;
        if (a.isBundle && !b.isBundle) return -1;
        if (!a.isBundle && b.isBundle) return 1;
        return 0;
      });
    }

    return result;
  }, [selectedCategory, selectedConcern, selectedSkinType, sortBy]);

  return (
    <div className="relative bg-[#EAE5D9] text-[#121413] min-h-screen py-12 lg:py-20 text-left overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.06] pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(to right, #121413 1px, transparent 1px), linear-gradient(to bottom, #121413 1px, transparent 1px)',
          backgroundSize: '40px 40px'
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.3, ease: EDITORIAL_EASE }}
          className="max-w-2xl text-left space-y-3"
        >
          <div className="inline-flex items-center gap-2 text-[10px] font-mono-spec tracking-[0.2em] uppercase text-[#3A4A2E] font-semibold">
            <AegisMonogram size={14} showWordmark={false} color="#3A4A2E" />
            <span>AEGIS FORMULATION INDEX</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-serif-editorial font-normal text-[#121413] leading-tight">
            Shop <span className="italic text-[#3A4A2E]">Formulations</span>
          </h1>
          <p className="text-sm sm:text-base text-[#3F4540] leading-relaxed">
            Purposeful formulas for the skin concerns that matter. Disclosed active concentrations at skin-friendly pH.
          </p>
        </motion.div>

        <ShopFilters
          selectedCategory={selectedCategory}
          onSelectCategory={(cat) => setSelectedCategory(cat)}
          selectedConcern={selectedConcern}
          onSelectConcern={(con) => setSelectedConcern(con)}
          selectedSkinType={selectedSkinType}
          onSelectSkinType={(type) => setSelectedSkinType(type)}
          products={PRODUCTS}
          onResetAll={() => {
            setSelectedCategory('all');
            setSelectedConcern('all');
            setSelectedSkinType('all');
          }}
        />

        <div className="bg-[#F7F5F0] border border-[#B8B2A4] rounded-[4px] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="text-xs font-mono-spec">
            <span className="font-semibold text-[#121413] tabular-nums">
              Showing {filteredProducts.length} {filteredProducts.length === 1 ? 'Formulation' : 'Formulations'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-mono-spec">
            {compareIds.length > 0 && (
              <button
                id="shop-compare-trigger-btn"
                type="button"
                onClick={() => setIsCompareOpen(true)}
                className="btn-liquid-olive inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#3A4A2E] text-[#F7F5F0] rounded-[3px] font-mono-spec font-semibold text-[11px] cursor-pointer hover:bg-[#2B3821] transition-colors tabular-nums"
              >
                <span>Compare ({compareIds.length}/3)</span>
              </button>
            )}

            <div className="flex items-center gap-2 text-xs font-mono-spec shrink-0">
              <ArrowUpDown className="w-3.5 h-3.5 text-[#3A4A2E]" />
              <label htmlFor="shop-sort-select" className="text-[#3F4540] uppercase text-[11px]">
                SORT:
              </label>
              <select
                id="shop-sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-[#EAE5D9] border border-[#B8B2A4] rounded-[3px] px-2.5 py-1.5 text-xs text-[#121413] focus:outline-hidden focus:border-[#3A4A2E] font-mono-spec cursor-pointer"
              >
                <option value="featured">Featured Protocol</option>
                <option value="bestsellers">Best Sellers</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="text-center py-20 bg-[#F7F5F0] border border-[#B8B2A4] rounded-[4px] space-y-4">
            <p className="text-sm font-mono-spec text-[#3F4540] uppercase font-semibold tracking-wider">
              NOTHING MATCHED YOUR FILTERS
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                setSelectedConcern('all');
                setSelectedSkinType('all');
              }}
              className="btn-liquid-olive px-5 py-2.5 bg-[#3A4A2E] hover:bg-[#2B3821] text-[#F7F5F0] text-xs font-mono-spec uppercase rounded-[3px] cursor-pointer transition-colors"
            >
              CLEAR FILTERS
            </button>
          </div>
        ) : (
          <motion.div
            initial={prefersReducedMotion ? false : 'hidden'}
            animate="visible"
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: { staggerChildren: 0.04 }
              }
            }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8"
          >
            {filteredProducts.map((product) => (
              <motion.div
                key={product.id}
                variants={{
                  hidden: { opacity: 0, y: 14 },
                  visible: {
                    opacity: 1,
                    y: 0,
                    transition: { duration: 0.28, ease: EDITORIAL_EASE }
                  }
                }}
                className="relative flex flex-col"
              >
                <ProductCard
                  product={product}
                  onSelectProduct={onSelectProduct}
                  onAddToCart={onAddToCart}
                  onToggleWishlist={onToggleWishlist}
                  isWishlisted={wishlistIds.includes(product.id)}
                />
                <div className="mt-2 flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => toggleCompare(product.id)}
                    className={`text-[10px] font-mono-spec uppercase px-2.5 py-1 rounded-[3px] border transition-colors flex items-center gap-1 cursor-pointer ${
                      compareIds.includes(product.id)
                        ? 'bg-[#3A4A2E] border-[#3A4A2E] text-[#F7F5F0]'
                        : 'bg-[#F7F5F0] border-[#B8B2A4] text-[#3F4540] hover:border-[#3A4A2E] hover:text-[#121413]'
                    }`}
                  >
                    <Layers className="w-3 h-3" />
                    <span>{compareIds.includes(product.id) ? 'Comparing' : '+ Compare'}</span>
                  </button>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}

        {compareIds.length > 0 && (
          <aside
            aria-label="Product comparison bar"
            className="fixed bottom-6 right-6 z-40 bg-[#F7F5F0] text-[#121413] border border-[#B8B2A4] rounded-[4px] p-4 shadow-2xl flex items-center gap-4"
          >
            <div className="space-y-0.5 text-left">
              <span className="text-[9px] font-mono-spec text-[#3A4A2E] uppercase tracking-widest block tabular-nums font-semibold">
                COMPARE MATRIX ({compareIds.length}/3)
              </span>
              <div className="flex flex-wrap gap-2">
                {comparedProducts.map((p) => (
                  <span
                    key={p.id}
                    className="text-xs font-serif-editorial text-[#121413] flex items-center gap-1"
                  >
                    {p.name}
                    <button
                      type="button"
                      onClick={() => toggleCompare(p.id)}
                      className="text-[#3F4540] hover:text-[#121413] cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <button
              id="open-compare-modal-btn"
              type="button"
              onClick={() => setIsCompareOpen(true)}
              className="btn-liquid-olive py-2 px-4 bg-[#3A4A2E] hover:bg-[#2B3821] text-[#F7F5F0] text-xs font-mono-spec uppercase tracking-wider font-semibold rounded-[3px] transition-colors cursor-pointer whitespace-nowrap"
            >
              Compare
            </button>
          </aside>
        )}

        <RecentlyViewed
          viewedIds={recentlyViewedIds}
          onSelectProduct={onSelectProduct}
          onAddToCart={onAddToCart}
        />

        {isCompareOpen && (
          <ProductComparisonModal
            products={comparedProducts}
            onClose={() => setIsCompareOpen(false)}
            onRemoveProduct={toggleCompare}
            onAddToCart={onAddToCart}
            onSelectProduct={onSelectProduct}
          />
        )}
      </div>
    </div>
  );
};
