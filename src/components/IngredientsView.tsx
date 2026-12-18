import React, { useState } from 'react';
import { INGREDIENTS_DATA } from '../data/ingredients';
import { PRODUCTS } from '../data/products';
import { NavView } from '../types';
import { ArrowRight, Dna } from 'lucide-react';
import { ProductPackagingView } from './ProductPackagingView';

interface IngredientsViewProps {
  setCurrentView: (view: NavView) => void;
  onSelectProduct: (productId: string) => void;
}

export const IngredientsView: React.FC<IngredientsViewProps> = ({
  onSelectProduct
}) => {
  const [selectedIngredientId, setSelectedIngredientId] = useState<string>('niacinamide');

  const currentIngredient =
    INGREDIENTS_DATA.find((ing) => ing.id === selectedIngredientId) || INGREDIENTS_DATA[0];

  const matchedProducts = currentIngredient.matchedProducts
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter(Boolean);

  return (
    <div className="relative z-10 bg-transparent text-[#121413] min-h-screen py-12 lg:py-20 text-left">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#F7F5F0] border border-[#9E9788] rounded-[3px] text-[#3A4A2E] text-[10px] font-mono-spec tracking-[0.2em] uppercase font-semibold">
            <Dna className="w-3.5 h-3.5" />
            <span>THE AEGIS INGREDIENT INDEX</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-serif-editorial font-normal text-[#121413] leading-tight">
            Active Ingredients, <br />
            <span className="italic text-[#3A4A2E]">100% Disclosed.</span>
          </h1>
          <p className="text-sm sm:text-base text-[#2D332E] leading-relaxed">
            Every molecule in our catalog serves a defined job. Explore our key ingredients and the formulas that deliver them.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 bg-[#F7F5F0] border border-[#9E9788] rounded-[4px] p-4 space-y-2">
            <span className="text-[11px] font-mono-spec text-[#2D332E] font-semibold uppercase px-2 block mb-2">
              SELECT ACTIVE MOLECULE:
            </span>
            <div className="space-y-1.5">
              {INGREDIENTS_DATA.map((ing) => (
                <button
                  key={ing.id}
                  id={`ingredient-tab-${ing.id}`}
                  type="button"
                  onClick={() => setSelectedIngredientId(ing.id)}
                  className={`w-full text-left p-3 rounded-[3px] transition-colors flex items-center justify-between cursor-pointer ${
                    selectedIngredientId === ing.id
                      ? 'bg-[#3A4A2E] text-[#F7F5F0] font-semibold'
                      : 'bg-[#EAE5D9] text-[#121413] border border-[#9E9788] hover:border-[#3A4A2E]'
                  }`}
                >
                  <span className="text-xs font-serif-editorial">{ing.name}</span>
                  <span className="text-[10px] font-mono-spec opacity-85 uppercase">
                    {ing.category.split(' ')[0]}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-8 bg-[#F7F5F0] border border-[#9E9788] rounded-[4px] p-6 sm:p-10 space-y-8 shadow-xs">
            <div className="space-y-2 pb-6 border-b border-[#9E9788]">
              <span className="text-[10px] font-mono-spec text-[#3A4A2E] font-bold uppercase tracking-widest block">
                {currentIngredient.category}
              </span>
              <h2 className="text-2xl sm:text-3xl font-serif-editorial font-medium text-[#121413]">
                {currentIngredient.name}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs leading-relaxed">
              <div className="p-4 bg-[#EAE5D9] rounded-[3px] border border-[#9E9788] space-y-1.5">
                <strong className="text-[11px] font-mono-spec font-bold text-[#121413] uppercase block">
                  WHAT IT DOES:
                </strong>
                <p className="text-[#2D332E]">{currentIngredient.whatItDoes}</p>
              </div>

              <div className="p-4 bg-[#EAE5D9] rounded-[3px] border border-[#9E9788] space-y-1.5">
                <strong className="text-[11px] font-mono-spec font-bold text-[#121413] uppercase block">
                  BEST FOR:
                </strong>
                <p className="text-[#2D332E]">{currentIngredient.bestFor}</p>
              </div>

              <div className="p-4 bg-[#EAE5D9] rounded-[3px] border border-[#9E9788] space-y-1.5 md:col-span-2">
                <strong className="text-[11px] font-mono-spec font-bold text-[#121413] uppercase block">
                  HOW TO INCORPORATE:
                </strong>
                <p className="text-[#2D332E]">{currentIngredient.howToUse}</p>
              </div>

              <div className="p-4 bg-[#EAE5D9] rounded-[3px] border border-[#9E9788] space-y-1.5 md:col-span-2">
                <strong className="text-[11px] font-mono-spec font-bold text-[#3A4A2E] uppercase block">
                  HOW IT WORKS:
                </strong>
                <p className="text-[#121413] text-xs">{currentIngredient.scientificInsight}</p>
              </div>
            </div>

            <div className="pt-4 border-t border-[#9E9788] space-y-4">
              <span className="text-[11px] font-mono-spec text-[#3A4A2E] font-bold uppercase tracking-wider block">
                AEGIS FORMULAS DELIVERING THIS ACTIVE:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {matchedProducts.map((prod) => (
                  <button
                    key={prod?.id}
                    type="button"
                    onClick={() => prod && onSelectProduct(prod.id)}
                    className="kinetic-card-trace w-full text-left cursor-pointer p-4 bg-[#EAE5D9] hover:bg-[#E2DCD0] rounded-[3px] border border-[#9E9788] flex items-center justify-between transition-colors group"
                  >
                    <span className="flex items-center gap-3">
                      <span className="w-10 h-10 shrink-0 rounded-[2px] overflow-hidden border border-[#9E9788] block">
                        {prod && <ProductPackagingView product={prod} size="xs" />}
                      </span>
                      <span className="text-left block">
                        <span className="text-[9px] font-mono-spec text-[#3A4A2E] block font-bold">
                          {prod?.stepNumber}
                        </span>
                        <span className="block text-xs font-bold text-[#121413] group-hover:text-[#3A4A2E]">
                          {prod?.name}
                        </span>
                        <span className="text-[11px] font-mono-spec text-[#2D332E] tabular-nums block">₹{prod?.price}</span>
                      </span>
                    </span>
                    <ArrowRight className="w-4 h-4 text-[#2D332E] group-hover:text-[#121413] transition-transform group-hover:translate-x-1 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
