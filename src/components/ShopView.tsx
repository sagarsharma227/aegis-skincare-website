import React, { useState, useMemo } from 'react';
import { Product, ProductCategory, SkinConcern, PurchaseType, DeliveryFrequency } from '../types';
import { PRODUCTS } from '../data/products';
import { ProductCard } from './ProductCard';
import { RecentlyViewed } from './RecentlyViewed';
import { ProductComparisonModal } from './ProductComparisonModal';
import {
  ShopFilters,
  IngredientFilterId,
  SizeFilterId,
  PriceFilterId
} from './ShopFilters';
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

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

const DAILY_MAINTENANCE_IDS = new Set([
  'aegis-starter-bundle',
  'aegis-wash',
  'aegis-calm',
  'aegis-hydra',
  'aegis-recover',
  'aegis-shield',
  'aegis-shield-matte',
  'aegis-shield-hydrate',
  'aegis-after'
]);

const INGREDIENT_MATCHERS: Record<Exclude<IngredientFilterId, 'all'>, RegExp> = {
  salicylic: /salicylic|bha/i,
  niacinamide: /niacinamide|vitamin b3/i,
  ceramides: /ceramide/i,
  hyaluronic: /hyaluronic/i,
  zinc: /zinc/i,
  panthenol: /panthenol|pro-vitamin b5/i,
  peptides: /peptide|matrixyl|eyeseryl/i,
  azelaic: /azelaic|azeloyl|\bpad\b/i,
  spf: /spf|uv filter|uv complex|broad[- ]spectrum/i
};

function matchesIngredient(product: Product, ingredient: IngredientFilterId): boolean {
  if (ingredient === 'all') return true;
  const regex = INGREDIENT_MATCHERS[ingredient];
  const combined = [
    product.formulaSpec,
    product.fullIngredients,
    ...(product.keyActives?.map((a) => `${a.name} ${a.role}`) || [])
  ].join(' ');
  return regex.test(combined);
}

function matchesSize(product: Product, size: SizeFilterId): boolean {
  if (size === 'all') return true;
  if (size === 'kit') return Boolean(product.isBundle || product.category === 'bundles');
  const volMatch = product.volume?.match(/(\d+)\s*ml/i);
  if (!volMatch) return false;
  const ml = Number(volMatch[1]);
  if (size === '15-30') return ml >= 15 && ml <= 30;
  if (size === '50') return ml === 50;
  if (size === '150') return ml === 150;
  if (size === '250') return ml >= 200;
  return true;
}

function matchesPrice(product: Product, priceFilter: PriceFilterId): boolean {
  if (priceFilter === 'all') return true;
  if (priceFilter === 'under-500') return product.price < 500;
  if (priceFilter === '500-700') return product.price >= 500 && product.price <= 700;
  if (priceFilter === '700-1000') return product.price > 700 && product.price <= 1000;
  if (priceFilter === 'over-1500') return product.price > 1500;
  return true;
}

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
  const [selectedIngredient, setSelectedIngredient] = useState<IngredientFilterId>('all');
  const [selectedSize, setSelectedSize] = useState<SizeFilterId>('all');
  const [selectedPrice, setSelectedPrice] = useState<PriceFilterId>('all');
  const [sortBy, setSortBy] = useState<'featured' | 'bestsellers' | 'price-low' | 'price-high'>('featured');
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [isCompareOpen, setIsCompareOpen] = useState(false);

  const resetAllFilters = () => {
    setSelectedCategory('all');
    setSelectedConcern('all');
    setSelectedSkinType('all');
    setSelectedIngredient('all');
    setSelectedSize('all');
    setSelectedPrice('all');
  };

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
        (selectedConcern === 'maintenance' && DAILY_MAINTENANCE_IDS.has(p.id)) ||
        p.concerns.includes(selectedConcern) ||
        (selectedConcern === 'shaving' &&
          (p.concerns.includes('barrier') ||
            p.id.includes('after') ||
            p.id.includes('shaving')));

      const matchSkin =
        selectedSkinType === 'all' ||
        (p.skinTypes &&
          p.skinTypes.some((t) =>
            t.toLowerCase().includes(selectedSkinType.toLowerCase())
          ));

      const matchIngredient = matchesIngredient(p, selectedIngredient);
      const matchSize = matchesSize(p, selectedSize);
      const matchPrice = matchesPrice(p, selectedPrice);

      return (
        matchCat &&
        matchCon &&
        matchSkin &&
        matchIngredient &&
        matchSize &&
        matchPrice
      );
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
      const FEATURED_ORDER = [
        'aegis-clear-routine',
        'aegis-starter-bundle',
        'aegis-even-routine',
        'aegis-purify',
        'aegis-wash',
        'aegis-calm',
        'aegis-clear',
        'aegis-repair',
        'aegis-even',
        'aegis-recover',
        'aegis-hydra',
        'aegis-matte',
        'aegis-shield-matte',
        'aegis-shield',
        'aegis-shield-hydrate',
        'aegis-after',
        'aegis-eye',
        'aegis-body-wash'
      ];
      const rank = new Map(FEATURED_ORDER.map((id, idx) => [id, idx]));
      result.sort((a, b) => {
        const ra = rank.get(a.id) ?? 999;
        const rb = rank.get(b.id) ?? 999;
        return ra - rb;
      });
    }

    return result;
  }, [
    selectedCategory,
    selectedConcern,
    selectedSkinType,
    selectedIngredient,
    selectedSize,
    selectedPrice,
    sortBy
  ]);

  return (
    <div className="relative bg-transparent text-[#121413] min-h-screen py-12 lg:py-20 text-left overflow-hidden">
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0.85, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.32, ease: EDITORIAL_EASE }}
          className="max-w-2xl text-left space-y-3"
        >
          <div className="inline-flex items-center gap-2 text-[10px] font-mono-spec tracking-[0.2em] uppercase text-[#3A4A2E] font-semibold">
            <AegisMonogram size={14} showWordmark={false} decorative={true} color="#3A4A2E" />
            <span>AEGIS PRODUCT LINEUP</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-serif-editorial font-normal text-[#121413] leading-tight">
            Shop <span className="italic text-[#3A4A2E]">Products</span>
          </h1>
          <p className="text-sm sm:text-base text-[#2D332E] leading-relaxed">
            Simple formulas for daily skin health and targeted concerns—clear ingredient percentages at a gentle, skin-friendly pH.
          </p>
        </motion.div>

        <ShopFilters
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          selectedConcern={selectedConcern}
          onSelectConcern={setSelectedConcern}
          selectedSkinType={selectedSkinType}
          onSelectSkinType={setSelectedSkinType}
          selectedIngredient={selectedIngredient}
          onSelectIngredient={setSelectedIngredient}
          selectedSize={selectedSize}
          onSelectSize={setSelectedSize}
          selectedPrice={selectedPrice}
          onSelectPrice={setSelectedPrice}
          products={PRODUCTS}
          onResetAll={resetAllFilters}
        />

        <div className="bg-[#F7F5F0] border border-[#9E9788] rounded-[4px] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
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
              <label htmlFor="shop-sort-select" className="text-[#2D332E] uppercase text-[11px]">
                SORT:
              </label>
              <select
                id="shop-sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-[#EAE5D9] border border-[#9E9788] rounded-[3px] px-2.5 py-1.5 text-xs text-[#121413] focus:outline-hidden focus:border-[#3A4A2E] font-mono-spec cursor-pointer"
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
          <div className="text-center py-20 bg-[#F7F5F0] border border-[#9E9788] rounded-[4px] space-y-4">
            <p className="text-sm font-mono-spec text-[#2D332E] uppercase font-semibold tracking-wider">
              NOTHING MATCHED YOUR FILTERS
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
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
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 items-stretch"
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
                className="relative flex flex-col h-full"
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
                        : 'bg-[#F7F5F0] border-[#9E9788] text-[#2D332E] hover:border-[#3A4A2E] hover:text-[#121413]'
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
            className="fixed bottom-24 left-4 right-4 sm:bottom-6 sm:left-20 sm:right-auto sm:max-w-md z-40 bg-[#F7F5F0] text-[#121413] border border-[#9E9788] rounded-[4px] p-3.5 sm:p-4 shadow-2xl flex items-center justify-between gap-4"
          >
            <div className="space-y-0.5 text-left min-w-0">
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
                      aria-label={`Remove ${p.name} from comparison`}
                      className="text-[#2D332E] hover:text-[#121413] cursor-pointer"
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
              className="btn-liquid-olive py-2 px-4 bg-[#3A4A2E] hover:bg-[#2B3821] text-[#F7F5F0] text-xs font-mono-spec uppercase tracking-wider font-semibold rounded-[3px] transition-colors cursor-pointer whitespace-nowrap shrink-0"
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
