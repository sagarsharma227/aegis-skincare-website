import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ProductCategory, SkinConcern, Product } from '../types';
import { Filter, RotateCcw } from 'lucide-react';

export type IngredientFilterId =
  | 'all'
  | 'salicylic'
  | 'niacinamide'
  | 'ceramides'
  | 'hyaluronic'
  | 'zinc'
  | 'panthenol'
  | 'peptides'
  | 'azelaic'
  | 'spf';

export type SizeFilterId = 'all' | '15-30' | '50' | '150' | '250' | 'kit';

export type PriceFilterId = 'all' | 'under-500' | '500-700' | '700-1000' | 'over-1500';

interface ShopFiltersProps {
  selectedCategory: ProductCategory;
  onSelectCategory: (cat: ProductCategory) => void;
  selectedConcern: SkinConcern;
  onSelectConcern: (con: SkinConcern) => void;
  selectedSkinType: string;
  onSelectSkinType: (type: string) => void;
  selectedIngredient: IngredientFilterId;
  onSelectIngredient: (ing: IngredientFilterId) => void;
  selectedSize: SizeFilterId;
  onSelectSize: (size: SizeFilterId) => void;
  selectedPrice: PriceFilterId;
  onSelectPrice: (price: PriceFilterId) => void;
  products: Product[];
  onResetAll: () => void;
}

const FILTER_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const INGREDIENT_FILTERS: { id: IngredientFilterId; label: string }[] = [
  { id: 'all', label: 'All Actives' },
  { id: 'salicylic', label: 'Salicylic Acid (BHA)' },
  { id: 'niacinamide', label: 'Niacinamide' },
  { id: 'ceramides', label: 'Ceramides' },
  { id: 'hyaluronic', label: 'Hyaluronic Acid' },
  { id: 'zinc', label: 'Zinc PCA' },
  { id: 'panthenol', label: 'Panthenol (B5)' },
  { id: 'peptides', label: 'Peptides' },
  { id: 'azelaic', label: 'Azelaic / PAD' },
  { id: 'spf', label: 'SPF 50 UV Filters' }
];

export const SIZE_FILTERS: { id: SizeFilterId; label: string }[] = [
  { id: 'all', label: 'All Sizes' },
  { id: '15-30', label: '15–30 ml' },
  { id: '50', label: '50 ml' },
  { id: '150', label: '150 ml' },
  { id: '250', label: '250 ml' },
  { id: 'kit', label: '3-Step Kits' }
];

export const PRICE_FILTERS: { id: PriceFilterId; label: string }[] = [
  { id: 'all', label: 'All Prices' },
  { id: 'under-500', label: 'Under ₹500' },
  { id: '500-700', label: '₹500 – ₹700' },
  { id: '700-1000', label: '₹700 – ₹1,000' },
  { id: 'over-1500', label: '₹1,500+ (Bundles)' }
];

export const ShopFilters: React.FC<ShopFiltersProps> = ({
  selectedCategory,
  onSelectCategory,
  selectedConcern,
  onSelectConcern,
  selectedSkinType,
  onSelectSkinType,
  selectedIngredient,
  onSelectIngredient,
  selectedSize,
  onSelectSize,
  selectedPrice,
  onSelectPrice,
  onResetAll
}) => {
  const prefersReducedMotion = !!useReducedMotion();
  const [activeTab, setActiveTab] = useState<
    'concern' | 'skintype' | 'ingredient' | 'size' | 'price' | 'category'
  >('concern');
  const [viewMode, setViewMode] = useState<'tabs' | 'all'>('tabs');

  const categories: { id: ProductCategory; label: string }[] = [
    { id: 'all', label: 'All Skincare' },
    { id: 'cleansers', label: 'Cleansers' },
    { id: 'serums', label: 'Targeted Serums' },
    { id: 'moisturizers', label: 'Moisturizers' },
    { id: 'spf', label: 'Sunscreen (SPF)' },
    { id: 'treatments', label: 'Targeted Care' },
    { id: 'body', label: 'Body Skincare' },
    { id: 'bundles', label: 'Bundles & Kits' }
  ];

  const concerns: { id: SkinConcern; label: string }[] = [
    { id: 'all', label: 'All Concerns' },
    { id: 'maintenance', label: 'No Specific Concern (Daily Maintenance)' },
    { id: 'acne', label: 'Acne & Breakouts' },
    { id: 'oil', label: 'Oil Control & Shine' },
    { id: 'texture', label: 'Blackheads & Pores' },
    { id: 'dark-spots', label: 'Dark Spots & Tone' },
    { id: 'barrier', label: 'Dryness & Barrier' },
    { id: 'sun', label: 'Sun Protection' },
    { id: 'shaving', label: 'Razor Irritation' }
  ];

  const skinTypes = [
    { id: 'all', label: 'All Skin Types' },
    { id: 'Oily', label: 'Oily & Congested' },
    { id: 'Dry', label: 'Dry & Flaky' },
    { id: 'Combination', label: 'Combination' },
    { id: 'Sensitive', label: 'Sensitive / Shave-Prone' },
    { id: 'Normal', label: 'Normal / Resilient' }
  ];

  const hasActiveFilters =
    selectedCategory !== 'all' ||
    selectedConcern !== 'all' ||
    selectedSkinType !== 'all' ||
    selectedIngredient !== 'all' ||
    selectedSize !== 'all' ||
    selectedPrice !== 'all';

  const renderGrid = (
    items: { id: string; label: string }[],
    selectedId: string,
    onSelect: (id: any) => void,
    wideItems = false
  ) => {
    const gridColsClass = wideItems
      ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5'
      : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6';

    return (
      <div className={`grid ${gridColsClass} gap-3`}>
        {items.map((item, index) => {
          const isActive = selectedId === item.id;
          const isMaintenance = item.id === 'maintenance';
          return (
            <motion.button
              key={item.id}
              type="button"
              initial={prefersReducedMotion ? false : { opacity: 0.9, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
              transition={{
                duration: 0.2,
                delay: prefersReducedMotion ? 0 : index * 0.015,
                ease: FILTER_EASE
              }}
              onClick={() => onSelect(isActive && item.id !== 'all' ? 'all' : item.id)}
              className={`group cursor-pointer p-3 sm:p-4 border rounded-[3px] transition-colors text-center flex flex-col items-center justify-center min-h-[72px] sm:min-h-[80px] select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A4A2E] ${
                isMaintenance ? 'col-span-2 sm:col-span-1 lg:col-span-2' : ''
              } ${
                isActive
                  ? 'bg-[#3A4A2E] border-[#3A4A2E] text-[#F7F5F0]'
                  : 'bg-[#EAE5D9] border-[#9E9788] text-[#2D332E] hover:border-[#3A4A2E] hover:text-[#121413]'
              }`}
            >
              <span
                className={`font-mono-spec text-[11px] font-semibold tracking-wide uppercase leading-tight ${
                  isActive
                    ? 'text-[#F7F5F0]'
                    : 'text-[#121413] group-hover:text-[#121413]'
                }`}
              >
                {item.label}
              </span>
            </motion.button>
          );
        })}
      </div>
    );
  };

  const tabMeta: { id: typeof activeTab; label: string; title: string; subtitle: string }[] = [
    {
      id: 'concern',
      label: 'CONCERN',
      title: 'Shop by Concern',
      subtitle:
        'Select your primary skin focus—or choose No Specific Concern for balanced daily maintenance essentials.'
    },
    {
      id: 'skintype',
      label: 'SKIN TYPE',
      title: 'Shop by Skin Type',
      subtitle: 'Formulas calibrated for oil output, barrier comfort, and post-shave resilience.'
    },
    {
      id: 'ingredient',
      label: 'KEY INGREDIENT',
      title: 'Shop by Key Ingredient',
      subtitle: 'Filter formulations by disclosed active percentages and primary functional complexes.'
    },
    {
      id: 'size',
      label: 'SIZE (ML)',
      title: 'Shop by Size in ml',
      subtitle: 'Choose travel-friendly 15–30 ml serums, 50 ml daily staples, 150–250 ml washes, or 3-step kits.'
    },
    {
      id: 'price',
      label: 'PRICE',
      title: 'Shop by Price',
      subtitle: 'Browse single daily essentials or bundled 3-step routines within your budget.'
    },
    {
      id: 'category',
      label: 'CATEGORY',
      title: 'Shop by Category',
      subtitle: 'Filter by step: cleansers, active serums, moisturizers, SPF, treatments, and kits.'
    }
  ];

  const currentTabMeta = tabMeta.find((t) => t.id === activeTab) || tabMeta[0];

  return (
    <div className="bg-[#F7F5F0] border border-[#9E9788] rounded-[4px] p-6 sm:p-8 space-y-6">
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-5 border-b border-[#9E9788] pb-5">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-[10px] font-mono-spec tracking-[0.2em] uppercase text-[#3A4A2E] font-semibold">
            <Filter className="w-3.5 h-3.5" />
            <span>FILTER &amp; TARGETED SELECTION</span>
          </div>
          <h2 className="font-serif-editorial text-2xl sm:text-3xl text-[#121413]">
            {viewMode === 'all' ? 'Browse All Filters' : currentTabMeta.title}
          </h2>
          <p className="font-sans text-[#2D332E] text-xs sm:text-sm max-w-2xl">
            {viewMode === 'all'
              ? 'Combine Skin Type, Concern (including Daily Maintenance), Key Ingredient, Size in ml, Price, and Category.'
              : currentTabMeta.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex flex-wrap items-center gap-1 bg-[#EAE5D9] p-1 border border-[#9E9788] rounded-[3px]">
            {tabMeta.map((tab) => (
              <button
                key={tab.id}
                id={`shop-filter-tab-${tab.id}`}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setViewMode('tabs');
                }}
                className={`px-2.5 sm:px-3 py-1.5 rounded-[2px] text-[10.5px] sm:text-xs font-mono-spec uppercase font-semibold tracking-wider transition-colors whitespace-nowrap cursor-pointer ${
                  viewMode === 'tabs' && activeTab === tab.id
                    ? 'bg-[#3A4A2E] text-[#F7F5F0]'
                    : 'text-[#2D332E] hover:text-[#121413]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            id="shop-filter-view-mode-btn"
            type="button"
            onClick={() => setViewMode(viewMode === 'tabs' ? 'all' : 'tabs')}
            className={`px-3 py-1.5 text-xs font-mono-spec rounded-[3px] border transition-colors cursor-pointer whitespace-nowrap ${
              viewMode === 'all'
                ? 'bg-[#3A4A2E] text-[#F7F5F0] border-[#3A4A2E] font-semibold'
                : 'bg-[#EAE5D9] text-[#121413] border-[#9E9788] hover:border-[#3A4A2E]'
            }`}
          >
            {viewMode === 'all' ? 'TABS VIEW' : 'EXPAND ALL'}
          </button>

          {hasActiveFilters && (
            <button
              id="shop-filter-clear-top-btn"
              type="button"
              onClick={onResetAll}
              className="px-2.5 py-1.5 text-[11px] font-mono-spec text-[#3A4A2E] hover:text-[#121413] border border-[#9E9788] rounded-[3px] bg-[#EAE5D9] hover:border-[#3A4A2E] transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap"
              title="Reset all filters"
            >
              <RotateCcw className="w-3 h-3" />
              <span>CLEAR</span>
            </button>
          )}
        </div>
      </div>

      {viewMode === 'all' ? (
        <div className="space-y-8">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono-spec tracking-wider uppercase font-semibold text-[#121413]">
                01 / SKIN CONCERN
              </span>
              {selectedConcern !== 'all' && (
                <button
                  type="button"
                  onClick={() => onSelectConcern('all')}
                  className="text-[11px] font-mono-spec text-[#3A4A2E] hover:text-[#121413] underline uppercase cursor-pointer"
                >
                  Reset Concern
                </button>
              )}
            </div>
            {renderGrid(concerns, selectedConcern, onSelectConcern)}
          </div>

          <div className="space-y-3 pt-4 border-t border-[#9E9788]">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono-spec tracking-wider uppercase font-semibold text-[#121413]">
                02 / SKIN TYPE
              </span>
              {selectedSkinType !== 'all' && (
                <button
                  type="button"
                  onClick={() => onSelectSkinType('all')}
                  className="text-[11px] font-mono-spec text-[#3A4A2E] hover:text-[#121413] underline uppercase cursor-pointer"
                >
                  Reset Skin Type
                </button>
              )}
            </div>
            {renderGrid(skinTypes, selectedSkinType, onSelectSkinType)}
          </div>

          <div className="space-y-3 pt-4 border-t border-[#9E9788]">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono-spec tracking-wider uppercase font-semibold text-[#121413]">
                03 / KEY INGREDIENT
              </span>
              {selectedIngredient !== 'all' && (
                <button
                  type="button"
                  onClick={() => onSelectIngredient('all')}
                  className="text-[11px] font-mono-spec text-[#3A4A2E] hover:text-[#121413] underline uppercase cursor-pointer"
                >
                  Reset Ingredient
                </button>
              )}
            </div>
            {renderGrid(INGREDIENT_FILTERS, selectedIngredient, onSelectIngredient, true)}
          </div>

          <div className="space-y-3 pt-4 border-t border-[#9E9788]">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono-spec tracking-wider uppercase font-semibold text-[#121413]">
                04 / SIZE IN ML
              </span>
              {selectedSize !== 'all' && (
                <button
                  type="button"
                  onClick={() => onSelectSize('all')}
                  className="text-[11px] font-mono-spec text-[#3A4A2E] hover:text-[#121413] underline uppercase cursor-pointer"
                >
                  Reset Size
                </button>
              )}
            </div>
            {renderGrid(SIZE_FILTERS, selectedSize, onSelectSize)}
          </div>

          <div className="space-y-3 pt-4 border-t border-[#9E9788]">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono-spec tracking-wider uppercase font-semibold text-[#121413]">
                05 / PRICE RANGE
              </span>
              {selectedPrice !== 'all' && (
                <button
                  type="button"
                  onClick={() => onSelectPrice('all')}
                  className="text-[11px] font-mono-spec text-[#3A4A2E] hover:text-[#121413] underline uppercase cursor-pointer"
                >
                  Reset Price
                </button>
              )}
            </div>
            {renderGrid(PRICE_FILTERS, selectedPrice, onSelectPrice, true)}
          </div>

          <div className="space-y-3 pt-4 border-t border-[#9E9788]">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono-spec tracking-wider uppercase font-semibold text-[#121413]">
                06 / FORMULATION CATEGORY
              </span>
              {selectedCategory !== 'all' && (
                <button
                  type="button"
                  onClick={() => onSelectCategory('all')}
                  className="text-[11px] font-mono-spec text-[#3A4A2E] hover:text-[#121413] underline uppercase cursor-pointer"
                >
                  Reset Category
                </button>
              )}
            </div>
            {renderGrid(categories, selectedCategory, onSelectCategory)}
          </div>
        </div>
      ) : (
        <div>
          {activeTab === 'concern' && renderGrid(concerns, selectedConcern, onSelectConcern)}
          {activeTab === 'skintype' && renderGrid(skinTypes, selectedSkinType, onSelectSkinType)}
          {activeTab === 'ingredient' &&
            renderGrid(INGREDIENT_FILTERS, selectedIngredient, onSelectIngredient, true)}
          {activeTab === 'size' && renderGrid(SIZE_FILTERS, selectedSize, onSelectSize)}
          {activeTab === 'price' && renderGrid(PRICE_FILTERS, selectedPrice, onSelectPrice, true)}
          {activeTab === 'category' && renderGrid(categories, selectedCategory, onSelectCategory)}
        </div>
      )}

      {selectedConcern === 'maintenance' && (
        <div className="p-3.5 bg-[#EAE5D9] border border-[#9E9788] rounded-[3px] text-xs font-sans text-[#2D332E]">
          <strong className="font-mono-spec text-[10.5px] uppercase tracking-wider text-[#3A4A2E] mr-2">
            Daily Maintenance Mode:
          </strong>
          Showing balanced everyday essentials for healthy skin—gentle pH 5.5 cleansing, lightweight hydration, barrier comfort, and broad-spectrum SPF 50.
        </div>
      )}

      {hasActiveFilters && (
        <div className="pt-4 border-t border-[#9E9788] flex flex-wrap items-center justify-between gap-3 text-xs font-mono-spec">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[#3A4A2E] uppercase text-[10px] font-semibold tracking-wider">
              ACTIVE FILTERS:
            </span>

            {selectedConcern !== 'all' && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#EAE5D9] border border-[#9E9788] text-[#121413] rounded-[2px] text-[11px]">
                <span>Concern: {concerns.find((c) => c.id === selectedConcern)?.label}</span>
                <button
                  type="button"
                  onClick={() => onSelectConcern('all')}
                  aria-label="Remove concern filter"
                  className="text-[#3A4A2E] hover:text-[#121413] font-bold cursor-pointer"
                >
                  &times;
                </button>
              </span>
            )}

            {selectedSkinType !== 'all' && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#EAE5D9] border border-[#9E9788] text-[#121413] rounded-[2px] text-[11px]">
                <span>Skin Type: {skinTypes.find((s) => s.id === selectedSkinType)?.label}</span>
                <button
                  type="button"
                  onClick={() => onSelectSkinType('all')}
                  aria-label="Remove skin type filter"
                  className="text-[#3A4A2E] hover:text-[#121413] font-bold cursor-pointer"
                >
                  &times;
                </button>
              </span>
            )}

            {selectedIngredient !== 'all' && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#EAE5D9] border border-[#9E9788] text-[#121413] rounded-[2px] text-[11px]">
                <span>
                  Ingredient: {INGREDIENT_FILTERS.find((i) => i.id === selectedIngredient)?.label}
                </span>
                <button
                  type="button"
                  onClick={() => onSelectIngredient('all')}
                  aria-label="Remove ingredient filter"
                  className="text-[#3A4A2E] hover:text-[#121413] font-bold cursor-pointer"
                >
                  &times;
                </button>
              </span>
            )}

            {selectedSize !== 'all' && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#EAE5D9] border border-[#9E9788] text-[#121413] rounded-[2px] text-[11px]">
                <span>Size: {SIZE_FILTERS.find((s) => s.id === selectedSize)?.label}</span>
                <button
                  type="button"
                  onClick={() => onSelectSize('all')}
                  aria-label="Remove size filter"
                  className="text-[#3A4A2E] hover:text-[#121413] font-bold cursor-pointer"
                >
                  &times;
                </button>
              </span>
            )}

            {selectedPrice !== 'all' && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#EAE5D9] border border-[#9E9788] text-[#121413] rounded-[2px] text-[11px]">
                <span>Price: {PRICE_FILTERS.find((p) => p.id === selectedPrice)?.label}</span>
                <button
                  type="button"
                  onClick={() => onSelectPrice('all')}
                  aria-label="Remove price filter"
                  className="text-[#3A4A2E] hover:text-[#121413] font-bold cursor-pointer"
                >
                  &times;
                </button>
              </span>
            )}

            {selectedCategory !== 'all' && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#EAE5D9] border border-[#9E9788] text-[#121413] rounded-[2px] text-[11px]">
                <span>Category: {categories.find((c) => c.id === selectedCategory)?.label}</span>
                <button
                  type="button"
                  onClick={() => onSelectCategory('all')}
                  aria-label="Remove category filter"
                  className="text-[#3A4A2E] hover:text-[#121413] font-bold cursor-pointer"
                >
                  &times;
                </button>
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onResetAll}
            className="text-[11px] text-[#3A4A2E] hover:text-[#121413] font-semibold uppercase underline tracking-wider cursor-pointer"
          >
            Clear All &times;
          </button>
        </div>
      )}
    </div>
  );
};
