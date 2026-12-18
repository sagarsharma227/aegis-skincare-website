import React, { useState, useMemo, useEffect } from 'react';
import { NavView } from '../types';
import { PRODUCTS } from '../data/products';
import { INGREDIENTS_DATA } from '../data/ingredients';
import { Search, X, ArrowRight, Dna, Package } from 'lucide-react';
import { ProductPackagingView } from './ProductPackagingView';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectProduct: (productId: string) => void;
  setCurrentView: (view: NavView) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  onSelectProduct,
  setCurrentView
}) => {
  const [query, setQuery] = useState('');

  const suggestedTerms = [
    'Niacinamide',
    'Salicylic Acid',
    'SPF 50',
    'Ceramides',
    'Razor Burn',
    'Cleanser'
  ];

  const filteredResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return { products: [], ingredients: [] };

    const products = PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.fullIngredients.toLowerCase().includes(q) ||
        p.concerns.some((c) => c.toLowerCase().includes(q))
    );

    const ingredients = INGREDIENTS_DATA.filter(
      (ing) =>
        ing.name.toLowerCase().includes(q) ||
        ing.category.toLowerCase().includes(q) ||
        ing.whatItDoes.toLowerCase().includes(q) ||
        ing.bestFor.toLowerCase().includes(q)
    );

    return { products, ingredients };
  }, [query]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#121413]/75 backdrop-blur-xs flex items-start justify-center pt-16 sm:pt-24 p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search AEGIS MEN formulations and ingredients"
        className="bg-[#F7F5F0] border border-[#9E9788] rounded-[4px] w-full max-w-2xl overflow-hidden shadow-2xl space-y-6 p-6 sm:p-8 text-left"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#9E9788]">
          <Search className="w-5 h-5 text-[#3A4A2E] shrink-0" />
          <input
            id="search-main-input"
            type="text"
            aria-label="Search formulas, ingredients, or skin concerns"
            placeholder="Search formulas, ingredients, or skin concerns..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
            className="flex-1 bg-transparent text-sm sm:text-base font-serif-editorial text-[#121413] placeholder:text-[#383E39] focus:outline-hidden"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search modal"
            className="p-1.5 rounded-[3px] hover:bg-[#EAE5D9] text-[#121413] border border-transparent hover:border-[#9E9788] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!query && (
          <div className="space-y-3">
            <span className="text-[10px] font-mono-spec text-[#2D332E] font-bold uppercase tracking-wider block">
              SUGGESTED SEARCHES:
            </span>
            <div className="flex flex-wrap gap-2">
              {suggestedTerms.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => setQuery(term)}
                  className="px-3 py-1 bg-[#EAE5D9] hover:bg-[#E2DCD0] text-[#121413] text-xs font-mono-spec rounded-[3px] border border-[#9E9788] transition-colors cursor-pointer"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        )}

        {query && (
          <div className="space-y-6 max-h-[60vh] overflow-y-auto">
            {filteredResults.products.length > 0 && (
              <div className="space-y-3">
                <span className="text-[10px] font-mono-spec text-[#3A4A2E] font-bold uppercase tracking-widest flex items-center gap-1.5">
                  <Package className="w-3 h-3" />
                  <span>FORMULATIONS ({filteredResults.products.length})</span>
                </span>
                <div className="space-y-2">
                  {filteredResults.products.map((p) => (
                    <div
                      key={p.id}
                      onClick={() => {
                        onClose();
                        onSelectProduct(p.id);
                      }}
                      className="cursor-pointer p-3 bg-[#EAE5D9] hover:bg-[#E2DCD0] rounded-[3px] border border-[#9E9788] flex items-center justify-between transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 shrink-0 rounded-[2px] overflow-hidden border border-[#9E9788]">
                          <ProductPackagingView product={p} size="xs" />
                        </div>
                        <div>
                          <span className="text-[9px] font-mono-spec text-[#3A4A2E] uppercase font-bold block">
                            {p.stepNumber}
                          </span>
                          <h4 className="text-xs font-bold text-[#121413]">{p.name}</h4>
                          <span className="text-[11px] font-mono-spec text-[#2D332E] tabular-nums">₹{p.price.toLocaleString('en-IN')}</span>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#2D332E]" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {filteredResults.ingredients.length > 0 && (
              <div className="space-y-3">
                <span className="text-[10px] font-mono-spec text-[#3A4A2E] font-bold uppercase tracking-widest flex items-center gap-1.5">
                  <Dna className="w-3 h-3" />
                  <span>INGREDIENTS ({filteredResults.ingredients.length})</span>
                </span>
                <div className="space-y-2">
                  {filteredResults.ingredients.map((ing) => (
                    <div
                      key={ing.id}
                      onClick={() => {
                        onClose();
                        setCurrentView('ingredients');
                      }}
                      className="cursor-pointer p-3 bg-[#EAE5D9] hover:bg-[#E2DCD0] rounded-[3px] border border-[#9E9788] flex items-center justify-between transition-colors"
                    >
                      <div>
                        <h4 className="text-xs font-bold text-[#121413] font-serif-editorial">{ing.name}</h4>
                        <p className="text-[11px] text-[#2D332E] line-clamp-1">{ing.whatItDoes}</p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#2D332E]" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {filteredResults.products.length === 0 && filteredResults.ingredients.length === 0 && (
              <div className="py-8 text-center text-xs font-mono-spec text-[#2D332E]">
                No matching formulations or active molecules found for "{query}".
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
