import React, { useState } from 'react';
import { Product } from '../types';
import { PRODUCTS } from '../data/products';
import { ShoppingBag, Check } from 'lucide-react';
import { AegisMonogram } from './AegisMonogram';

interface RoutineBuilderProps {
  onAddMultipleToCart: (products: Product[]) => void;
  onSelectProduct: (productId: string) => void;
}

export const RoutineBuilder: React.FC<RoutineBuilderProps> = ({
  onAddMultipleToCart,
}) => {
  const [selectedAmCleanse, setSelectedAmCleanse] = useState<string>('aegis-wash');
  const [selectedAmTreat, setSelectedAmTreat] = useState<string>('aegis-clear');
  const [selectedAmDefend, setSelectedAmDefend] = useState<string>('aegis-shield-matte');

  const [selectedPmCleanse, setSelectedPmCleanse] = useState<string>('aegis-wash');
  const [selectedPmTreat, setSelectedPmTreat] = useState<string>('aegis-clear');
  const [selectedPmRepair, setSelectedPmRepair] = useState<string>('aegis-hydra');

  const selectedProductIds = Array.from(
    new Set([
      selectedAmCleanse,
      selectedAmTreat,
      selectedAmDefend,
      selectedPmCleanse,
      selectedPmTreat,
      selectedPmRepair
    ].filter(Boolean))
  );

  const selectedProducts = selectedProductIds
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter(Boolean) as Product[];

  const totalPrice = selectedProducts.reduce((sum, p) => sum + p.price, 0);
  const bundleDiscount = selectedProducts.length >= 3 ? Math.round(totalPrice * 0.15) : 0;
  const finalPrice = totalPrice - bundleDiscount;

  const hasCleanser = selectedProductIds.includes('aegis-wash');
  const hasTreatment = selectedProductIds.includes('aegis-clear');
  const hasBarrier = selectedProductIds.includes('aegis-hydra') || selectedProductIds.includes('aegis-recover');
  const hasSpf = selectedProductIds.includes('aegis-shield-matte');

  const scoreCount = [hasCleanser, hasTreatment, hasBarrier, hasSpf].filter(Boolean).length;
  const routineScore = scoreCount * 25;

  const handleAddFullRoutine = () => {
    onAddMultipleToCart(selectedProducts);
  };

  return (
    <div className="space-y-12 text-left">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#F7F5F0] border border-[#B8B2A4] rounded-[3px] text-[#3A4A2E] text-[10px] font-mono-spec tracking-[0.2em] uppercase font-semibold">
          <AegisMonogram size={14} showWordmark={false} color="#3A4A2E" />
          <span>INTERACTIVE ROUTINE BUILDER</span>
        </div>
        <h2 className="text-3xl sm:text-4xl font-serif-editorial text-[#121413]">
          Build Your Custom Daily System
        </h2>
        <p className="text-xs sm:text-sm text-[#3F4540] leading-relaxed">
          Configure your morning (AM) and evening (PM) steps to receive a live routine completeness check and bundle savings.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-[#F7F5F0] border border-[#B8B2A4] rounded-[4px] p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-[#B8B2A4]">
            <div className="space-y-0.5">
              <span className="text-[10px] font-mono-spec text-[#3A4A2E] font-bold uppercase tracking-widest">
                MORNING PROTOCOL
              </span>
              <h3 className="font-serif-editorial text-xl text-[#121413]">
                AM: Cleanse · Correct · Defend
              </h3>
            </div>
            <span className="text-xs font-mono-spec text-[#3F4540]">~2 Minutes</span>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-mono-spec text-[#3F4540]">
              <span>STEP 01: CLEANSE</span>
              <span className="text-[#3A4A2E] font-semibold">pH 5.5 Amino Acids</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSelectedAmCleanse('aegis-wash')}
                className={`p-3 rounded-[3px] border text-left text-xs transition-colors cursor-pointer ${
                  selectedAmCleanse === 'aegis-wash'
                    ? 'border-[#3A4A2E] bg-[#EAE5D9] text-[#121413] font-medium'
                    : 'border-[#B8B2A4] bg-[#F7F5F0] text-[#3F4540]'
                }`}
              >
                <div className="font-mono-spec text-[10px] text-[#3A4A2E] uppercase font-bold">AEGIS WASH</div>
                <div className="text-[11px]">Amino Acid Purifying Cleanser</div>
              </button>
              <button
                type="button"
                onClick={() => setSelectedAmCleanse('')}
                className={`p-3 rounded-[3px] border text-left text-xs transition-colors cursor-pointer ${
                  !selectedAmCleanse
                    ? 'border-[#3A4A2E] bg-[#EAE5D9] text-[#121413] font-medium'
                    : 'border-[#B8B2A4] bg-[#F7F5F0] text-[#3F4540]'
                }`}
              >
                <div className="font-mono-spec text-[10px] uppercase font-bold">Skip / Water Only</div>
                <div className="text-[11px]">Splash with lukewarm water</div>
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-mono-spec text-[#3F4540]">
              <span>STEP 02: CORRECT</span>
              <span className="text-[#3A4A2E] font-semibold">2% BHA + 5% Niacinamide</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSelectedAmTreat('aegis-clear')}
                className={`p-3 rounded-[3px] border text-left text-xs transition-colors cursor-pointer ${
                  selectedAmTreat === 'aegis-clear'
                    ? 'border-[#3A4A2E] bg-[#EAE5D9] text-[#121413] font-medium'
                    : 'border-[#B8B2A4] bg-[#F7F5F0] text-[#3F4540]'
                }`}
              >
                <div className="font-mono-spec text-[10px] text-[#3A4A2E] uppercase font-bold">AEGIS CLEAR</div>
                <div className="text-[11px]">2% BHA + 5% Niacinamide Serum</div>
              </button>
              <button
                type="button"
                onClick={() => setSelectedAmTreat('')}
                className={`p-3 rounded-[3px] border text-left text-xs transition-colors cursor-pointer ${
                  !selectedAmTreat
                    ? 'border-[#3A4A2E] bg-[#EAE5D9] text-[#121413] font-medium'
                    : 'border-[#B8B2A4] bg-[#F7F5F0] text-[#3F4540]'
                }`}
              >
                <div className="font-mono-spec text-[10px] uppercase font-bold">Skip Serum</div>
                <div className="text-[11px]">Straight to hydration / SPF</div>
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-mono-spec text-[#3F4540]">
              <span>STEP 03: DEFEND</span>
              <span className="text-[#3A4A2E] font-semibold">Invisible SPF 50 PA++++</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSelectedAmDefend('aegis-shield-matte')}
                className={`p-3 rounded-[3px] border text-left text-xs transition-colors cursor-pointer ${
                  selectedAmDefend === 'aegis-shield-matte'
                    ? 'border-[#3A4A2E] bg-[#EAE5D9] text-[#121413] font-medium'
                    : 'border-[#B8B2A4] bg-[#F7F5F0] text-[#3F4540]'
                }`}
              >
                <div className="font-mono-spec text-[10px] text-[#3A4A2E] uppercase font-bold">AEGIS SHIELD MATTE SPF 50</div>
                <div className="text-[11px]">Invisible Matte · Zero White Cast</div>
              </button>
              <button
                type="button"
                onClick={() => setSelectedAmDefend('')}
                className={`p-3 rounded-[3px] border text-left text-xs transition-colors cursor-pointer ${
                  !selectedAmDefend
                    ? 'border-[#3A4A2E] bg-[#EAE5D9] text-[#121413] font-medium'
                    : 'border-[#B8B2A4] bg-[#F7F5F0] text-[#3F4540]'
                }`}
              >
                <div className="font-mono-spec text-[10px] uppercase font-bold">No Sunscreen</div>
                <div className="text-[11px] text-[#9E382B]">Leaves barrier vulnerable</div>
              </button>
            </div>
          </div>
        </div>

        <div className="bg-[#F7F5F0] border border-[#B8B2A4] rounded-[4px] p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-[#B8B2A4]">
            <div className="space-y-0.5">
              <span className="text-[10px] font-mono-spec text-[#3A4A2E] font-bold uppercase tracking-widest">
                EVENING PROTOCOL
              </span>
              <h3 className="font-serif-editorial text-xl text-[#121413]">
                PM: Cleanse · Treat · Repair
              </h3>
            </div>
            <span className="text-xs font-mono-spec text-[#3F4540]">~2 Minutes</span>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-mono-spec text-[#3F4540]">
              <span>STEP 01: NIGHT RESET</span>
              <span className="text-[#3A4A2E] font-semibold">Removes Pollution &amp; SPF</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSelectedPmCleanse('aegis-wash')}
                className={`p-3 rounded-[3px] border text-left text-xs transition-colors cursor-pointer ${
                  selectedPmCleanse === 'aegis-wash'
                    ? 'border-[#3A4A2E] bg-[#EAE5D9] text-[#121413] font-medium'
                    : 'border-[#B8B2A4] bg-[#F7F5F0] text-[#3F4540]'
                }`}
              >
                <div className="font-mono-spec text-[10px] text-[#3A4A2E] uppercase font-bold">AEGIS WASH</div>
                <div className="text-[11px]">Amino Acid Purifying Cleanser</div>
              </button>
              <button
                type="button"
                onClick={() => setSelectedPmCleanse('')}
                className={`p-3 rounded-[3px] border text-left text-xs transition-colors cursor-pointer ${
                  !selectedPmCleanse
                    ? 'border-[#3A4A2E] bg-[#EAE5D9] text-[#121413] font-medium'
                    : 'border-[#B8B2A4] bg-[#F7F5F0] text-[#3F4540]'
                }`}
              >
                <div className="font-mono-spec text-[10px] uppercase font-bold">Skip Cleanser</div>
                <div className="text-[11px] text-[#9E382B]">Risk of clogged pores</div>
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-mono-spec text-[#3F4540]">
              <span>STEP 02: PORE TREATMENT</span>
              <span className="text-[#3A4A2E] font-semibold">Dissolves Trapped Sebum</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSelectedPmTreat('aegis-clear')}
                className={`p-3 rounded-[3px] border text-left text-xs transition-colors cursor-pointer ${
                  selectedPmTreat === 'aegis-clear'
                    ? 'border-[#3A4A2E] bg-[#EAE5D9] text-[#121413] font-medium'
                    : 'border-[#B8B2A4] bg-[#F7F5F0] text-[#3F4540]'
                }`}
              >
                <div className="font-mono-spec text-[10px] text-[#3A4A2E] uppercase font-bold">AEGIS CLEAR</div>
                <div className="text-[11px]">2% BHA + 5% Niacinamide Serum</div>
              </button>
              <button
                type="button"
                onClick={() => setSelectedPmTreat('')}
                className={`p-3 rounded-[3px] border text-left text-xs transition-colors cursor-pointer ${
                  !selectedPmTreat
                    ? 'border-[#3A4A2E] bg-[#EAE5D9] text-[#121413] font-medium'
                    : 'border-[#B8B2A4] bg-[#F7F5F0] text-[#3F4540]'
                }`}
              >
                <div className="font-mono-spec text-[10px] uppercase font-bold">Skip Night Active</div>
                <div className="text-[11px]">Focus purely on hydration</div>
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-mono-spec text-[#3F4540]">
              <span>STEP 03: BARRIER REPAIR</span>
              <span className="text-[#3A4A2E] font-semibold">3:1:1 Biomimetic Ceramides</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSelectedPmRepair('aegis-hydra')}
                className={`p-3 rounded-[3px] border text-left text-xs transition-colors cursor-pointer ${
                  selectedPmRepair === 'aegis-hydra'
                    ? 'border-[#3A4A2E] bg-[#EAE5D9] text-[#121413] font-medium'
                    : 'border-[#B8B2A4] bg-[#F7F5F0] text-[#3F4540]'
                }`}
              >
                <div className="font-mono-spec text-[10px] text-[#3A4A2E] uppercase font-bold">AEGIS HYDRA</div>
                <div className="text-[11px]">Oil-Free Lightweight Gel Moisturizer</div>
              </button>
              <button
                type="button"
                onClick={() => setSelectedPmRepair('')}
                className={`p-3 rounded-[3px] border text-left text-xs transition-colors cursor-pointer ${
                  !selectedPmRepair
                    ? 'border-[#3A4A2E] bg-[#EAE5D9] text-[#121413] font-medium'
                    : 'border-[#B8B2A4] bg-[#F7F5F0] text-[#3F4540]'
                }`}
              >
                <div className="font-mono-spec text-[10px] uppercase font-bold">Skip Moisturizer</div>
                <div className="text-[11px]">Minimal hydration</div>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-[#181A19] text-[#F7F5F0] border border-[#3E453D] rounded-[4px] p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-[#3E453D]">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono-spec text-[#8C9B86] font-bold uppercase tracking-widest">
                ROUTINE COMPLETENESS CHECK
              </span>
              <span className="px-2 py-0.5 rounded-[2px] bg-[#202321] text-[#F7F5F0] font-mono-spec text-[10px] border border-[#3E453D] tabular-nums">
                {routineScore}% Complete
              </span>
            </div>
            <h3 className="font-serif-editorial text-2xl text-[#F7F5F0]">
              {routineScore === 100
                ? 'Full 360° Daily Defense System'
                : 'Partial Everyday Protocol'}
            </h3>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right font-mono-spec">
              <div className="text-xs text-[#D6D1C6] tabular-nums">
                {selectedProducts.length} Formulations Selected
              </div>
              <div className="text-lg font-bold text-[#F7F5F0] tabular-nums">
                ₹{finalPrice.toLocaleString('en-IN')}{' '}
                {bundleDiscount > 0 && (
                  <span className="text-xs text-[#8C9B86] line-through">₹{totalPrice.toLocaleString('en-IN')}</span>
                )}
              </div>
            </div>

            <button
              id="builder-add-full-routine-btn"
              type="button"
              onClick={handleAddFullRoutine}
              disabled={selectedProducts.length === 0}
              className="btn-liquid-olive py-3 px-6 rounded-[3px] bg-[#3A4A2E] hover:bg-[#2B3821] text-[#F7F5F0] font-mono-spec text-xs uppercase tracking-widest font-semibold transition-colors flex items-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Add System to Bag</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className={`p-3 rounded-[3px] border ${hasCleanser ? 'bg-[#202321] border-[#3A4A2E]' : 'bg-[#202321]/50 border-[#3E453D]'}`}>
            <div className="flex items-center justify-between font-mono-spec text-[10px] mb-1">
              <span className="text-[#8C9B86]">01. CLEANSING</span>
              {hasCleanser ? <Check className="w-3.5 h-3.5 text-[#8C9B86]" /> : <span className="text-[#9E382B]">-</span>}
            </div>
            <span className="text-xs text-[#F7F5F0] font-medium block">
              {hasCleanser ? 'pH 5.5 Protected' : 'Missing Cleanser'}
            </span>
          </div>

          <div className={`p-3 rounded-[3px] border ${hasTreatment ? 'bg-[#202321] border-[#3A4A2E]' : 'bg-[#202321]/50 border-[#3E453D]'}`}>
            <div className="flex items-center justify-between font-mono-spec text-[10px] mb-1">
              <span className="text-[#8C9B86]">02. TREATMENT</span>
              {hasTreatment ? <Check className="w-3.5 h-3.5 text-[#8C9B86]" /> : <span className="text-[#9E382B]">-</span>}
            </div>
            <span className="text-xs text-[#F7F5F0] font-medium block">
              {hasTreatment ? '2% BHA + Niacinamide' : 'No Pore Active'}
            </span>
          </div>

          <div className={`p-3 rounded-[3px] border ${hasBarrier ? 'bg-[#202321] border-[#3A4A2E]' : 'bg-[#202321]/50 border-[#3E453D]'}`}>
            <div className="flex items-center justify-between font-mono-spec text-[10px] mb-1">
              <span className="text-[#8C9B86]">03. BARRIER</span>
              {hasBarrier ? <Check className="w-3.5 h-3.5 text-[#8C9B86]" /> : <span className="text-[#9E382B]">-</span>}
            </div>
            <span className="text-xs text-[#F7F5F0] font-medium block">
              {hasBarrier ? '3:1:1 Ceramides' : 'Missing Repair Fluid'}
            </span>
          </div>

          <div className={`p-3 rounded-[3px] border ${hasSpf ? 'bg-[#202321] border-[#3A4A2E]' : 'bg-[#202321]/50 border-[#3E453D]'}`}>
            <div className="flex items-center justify-between font-mono-spec text-[10px] mb-1">
              <span className="text-[#8C9B86]">04. SUN DEFENSE</span>
              {hasSpf ? <Check className="w-3.5 h-3.5 text-[#8C9B86]" /> : <span className="text-[#9E382B]">-</span>}
            </div>
            <span className="text-xs text-[#F7F5F0] font-medium block">
              {hasSpf ? 'Invisible Matte SPF 50 PA++++' : 'Missing Sunscreen'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
