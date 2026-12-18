import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ProductCategory, SkinConcern, Product } from '../types';
import { Filter, RotateCcw } from 'lucide-react';

interface ShopFiltersProps {
  selectedCategory: ProductCategory;
  onSelectCategory: (cat: ProductCategory) => void;
  selectedConcern: SkinConcern;
  onSelectConcern: (con: SkinConcern) => void;
  selectedSkinType: string;
  onSelectSkinType: (type: string) => void;
  products: Product[];
  onResetAll: () => void;
}

export const ShopFilters: React.FC<ShopFiltersProps> = ({
  selectedCategory,
  onSelectCategory,
  selectedConcern,
  onSelectConcern,
  selectedSkinType,
  onSelectSkinType,
  onResetAll,
}) => {
  const prefersReducedMotion = !!useReducedMotion();
  const [activeTab, setActiveTab] = useState<'concern' | 'category' | 'skintype'>('concern');
  const [viewMode, setViewMode] = useState<'tabs' | 'all'>('tabs');

  const categories: { id: ProductCategory; label: string }[] = [
    { id: 'all', label: 'All Skincare' },
    { id: 'cleansers', label: 'Cleansers' },
    { id: 'serums', label: 'Targeted Serums' },
    { id: 'moisturizers', label: 'Moisturizers' },
    { id: 'spf', label: 'Sunscreen (SPF)' },
    { id: 'treatments', label: 'Targeted Care' },
    { id: 'body', label: 'Body Skincare' },
    { id: 'bundles', label: 'Bundles & Kits' },
  ];

  const concerns: { id: SkinConcern; label: string }[] = [
    { id: 'all', label: 'All Concerns' },
    { id: 'acne', label: 'Acne & Breakouts' },
    { id: 'oil', label: 'Oil Control & Shine' },
    { id: 'texture', label: 'Blackheads & Pores' },
    { id: 'dark-spots', label: 'Dark Spots & Tone' },
    { id: 'barrier', label: 'Dryness & Barrier' },
    { id: 'sun', label: 'Sun Protection' },
    { id: 'shaving', label: 'Razor Irritation' },
  ];

  const skinTypes = [
    { id: 'all', label: 'All Skin Types' },
    { id: 'Oily', label: 'Oily & Congested' },
    { id: 'Dry', label: 'Dry & Flaky' },
    { id: 'Combination', label: 'Combination' },
    { id: 'Sensitive', label: 'Sensitive / Shave-Prone' },
    { id: 'Normal', label: 'Normal / Resilient' },
  ];

  const hasActiveFilters =
    selectedCategory !== 'all' || selectedConcern !== 'all' || selectedSkinType !== 'all';

  const renderGrid = (
    items: { id: string; label: string }[],
    selectedId: string,
    onSelect: (id: any) => void
  ) => {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-8 gap-3">
        {items.map((item, index) => {
          const isActive = selectedId === item.id;
          return (
            <motion.button
              key={item.id}
              type="button"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
              transition={{ duration: 0.16, delay: index * 0.015 }}
              onClick={() => onSelect(isActive && item.id !== 'all' ? 'all' : item.id)}
              className={`group cursor-pointer p-3 sm:p-4 border rounded-[3px] transition-colors text-center flex flex-col items-center justify-center min-h-[75px] sm:min-h-[85px] select-none ${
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

  return (
    <div className="bg-[#F7F5F0] border border-[#9E9788] rounded-[4px] p-6 sm:p-8 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 border-b border-[#9E9788] pb-5">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-[10px] font-mono-spec tracking-[0.2em] uppercase text-[#3A4A2E] font-semibold">
            <Filter className="w-3.5 h-3.5" />
            <span>FILTER &amp; TARGETED SELECTION</span>
          </div>
          <h2 className="font-serif-editorial text-2xl sm:text-3xl text-[#121413]">
            {viewMode === 'all'
              ? 'Browse All Filters'
              : activeTab === 'concern'
              ? 'Shop by Concern'
              : activeTab === 'category'
              ? 'Shop by Category'
              : 'Shop by Skin Type'}
          </h2>
          <p className="font-sans text-[#2D332E] text-xs sm:text-sm max-w-xl">
            {viewMode === 'all'
              ? 'Select targeted concerns, formula steps, and specific skin profiles.'
              : activeTab === 'concern'
              ? 'Select your primary skin concern to view targeted, science-backed formulations.'
              : activeTab === 'category'
              ? 'Filter by step: cleansers, active serums, barrier creams, and SPF.'
              : 'Formulas calibrated for oil output, barrier comfort, and post-shave skin.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1 bg-[#EAE5D9] p-1 border border-[#9E9788] rounded-[3px]">
            <button
              id="shop-filter-tab-concern"
              type="button"
              onClick={() => {
                setActiveTab('concern');
                setViewMode('tabs');
              }}
              className={`px-3 py-1.5 rounded-[2px] text-xs font-mono-spec uppercase font-semibold tracking-wider transition-colors whitespace-nowrap cursor-pointer ${
                viewMode === 'tabs' && activeTab === 'concern'
                  ? 'bg-[#3A4A2E] text-[#F7F5F0]'
                  : 'text-[#2D332E] hover:text-[#121413]'
              }`}
            >
              CONCERN
            </button>

            <button
              id="shop-filter-tab-category"
              type="button"
              onClick={() => {
                setActiveTab('category');
                setViewMode('tabs');
              }}
              className={`px-3 py-1.5 rounded-[2px] text-xs font-mono-spec uppercase font-semibold tracking-wider transition-colors whitespace-nowrap cursor-pointer ${
                viewMode === 'tabs' && activeTab === 'category'
                  ? 'bg-[#3A4A2E] text-[#F7F5F0]'
                  : 'text-[#2D332E] hover:text-[#121413]'
              }`}
            >
              CATEGORY
            </button>

            <button
              id="shop-filter-tab-skintype"
              type="button"
              onClick={() => {
                setActiveTab('skintype');
                setViewMode('tabs');
              }}
              className={`px-3 py-1.5 rounded-[2px] text-xs font-mono-spec uppercase font-semibold tracking-wider transition-colors whitespace-nowrap cursor-pointer ${
                viewMode === 'tabs' && activeTab === 'skintype'
                  ? 'bg-[#3A4A2E] text-[#F7F5F0]'
                  : 'text-[#2D332E] hover:text-[#121413]'
              }`}
            >
              SKIN TYPE
            </button>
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
                01 / FORMULATION CATEGORY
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

          <div className="space-y-3 pt-4 border-t border-[#9E9788]">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono-spec tracking-wider uppercase font-semibold text-[#121413]">
                02 / SKIN CONCERN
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
                03 / SKIN TYPE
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
        </div>
      ) : (
        <div>
          {activeTab === 'concern' && renderGrid(concerns, selectedConcern, onSelectConcern)}
          {activeTab === 'category' && renderGrid(categories, selectedCategory, onSelectCategory)}
          {activeTab === 'skintype' && renderGrid(skinTypes, selectedSkinType, onSelectSkinType)}
        </div>
      )}

      {hasActiveFilters && (
        <div className="pt-4 border-t border-[#9E9788] flex flex-wrap items-center justify-between gap-3 text-xs font-mono-spec">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[#3A4A2E] uppercase text-[10px] font-semibold tracking-wider">
              ACTIVE FILTERS:
            </span>

            {selectedCategory !== 'all' && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#EAE5D9] border border-[#9E9788] text-[#121413] rounded-[2px] text-[11px]">
                <span>Category: {categories.find((c) => c.id === selectedCategory)?.label}</span>
                <button
                  type="button"
                  onClick={() => onSelectCategory('all')}
                  className="text-[#3A4A2E] hover:text-[#121413] font-bold cursor-pointer"
                >
                  &times;
                </button>
              </span>
            )}

            {selectedConcern !== 'all' && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#EAE5D9] border border-[#9E9788] text-[#121413] rounded-[2px] text-[11px]">
                <span>Concern: {concerns.find((c) => c.id === selectedConcern)?.label}</span>
                <button
                  type="button"
                  onClick={() => onSelectConcern('all')}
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
