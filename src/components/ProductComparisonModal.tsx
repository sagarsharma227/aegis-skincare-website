import React, { useRef } from 'react';
import { Product } from '../types';
import { X, Check, Minus, ShoppingBag } from 'lucide-react';
import { ProductPackagingView } from './ProductPackagingView';
import { useDialogFocus } from '../hooks/useDialogFocus';

interface ProductComparisonModalProps {
  products: Product[];
  onClose: () => void;
  onRemoveProduct: (productId: string) => void;
  onAddToCart: (product: Product) => void;
  onSelectProduct: (productId: string) => void;
}

export const ProductComparisonModal: React.FC<ProductComparisonModalProps> = ({
  products,
  onClose,
  onRemoveProduct,
  onAddToCart,
  onSelectProduct
}) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  useDialogFocus(products.length > 0, dialogRef, onClose);

  if (products.length === 0) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#121413]/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6" onClick={onClose}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Compare products side by side"
        className="bg-[#F7F5F0] border border-[#8F8879] rounded-[4px] w-full max-w-5xl overflow-hidden shadow-2xl relative my-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 bg-[#EAE5D9] border-b border-[#9E9788] flex items-center justify-between">
          <div className="space-y-0.5 text-left">
            <span className="text-[10px] font-mono-spec text-[#3A4A2E] font-bold uppercase tracking-widest">
              FORMULATION MATRIX
            </span>
            <h2 className="text-xl font-serif-editorial text-[#0B0D0C]">
              Compare Products Side by Side
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-[3px] bg-[#F7F5F0] hover:bg-[#E2DCD0] text-[#121413] transition-colors border border-[#9E9788] cursor-pointer"
            aria-label="Close comparison modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="border-b border-[#9E9788]">
                <th className="py-4 px-3 text-[11px] font-mono-spec text-[#2D332E] uppercase w-1/4">
                  ATTRIBUTE
                </th>
                {products.map((p) => (
                  <th key={p.id} className="py-4 px-3 text-left align-top">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono-spec text-[#3A4A2E] font-bold">
                          {p.stepNumber}
                        </span>
                        <button
                          type="button"
                          onClick={() => onRemoveProduct(p.id)}
                          className="text-[#2D332E] hover:text-[#9E382B] p-1 text-xs cursor-pointer"
                          title="Remove from comparison"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectProduct(p.id)}
                        aria-label={`View ${p.name}`}
                        className="cursor-pointer block aspect-square w-20 h-20 bg-[#181A19] rounded-[3px] overflow-hidden border border-[#8F8879]"
                      >
                        <ProductPackagingView
                          product={p}
                          size="xs"
                          className="w-full h-full border-none shadow-none"
                        />
                      </button>

                      <div>
                        <h4 className="font-serif-editorial font-medium text-base text-[#121413]">
                          <button
                            type="button"
                            onClick={() => onSelectProduct(p.id)}
                            className="cursor-pointer hover:text-[#314026] text-left"
                          >
                            {p.name}
                          </button>
                        </h4>
                        <span className="text-sm font-mono-spec font-bold text-[#121413] tabular-nums">
                          ₹{p.price.toLocaleString('en-IN')}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onAddToCart(p)}
                        className="btn-liquid-olive w-full py-1.5 px-2 bg-[#3A4A2E] hover:bg-[#2B3821] text-[#F7F5F0] text-[10px] font-mono-spec uppercase rounded-[3px] tracking-wider transition-colors flex items-center justify-center gap-1 font-semibold cursor-pointer"
                      >
                        <ShoppingBag className="w-3 h-3" />
                        <span>Add</span>
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="text-xs text-[#0B0D0C] divide-y divide-[#9E9788]/60">
              <tr>
                <td className="py-3 px-3 font-mono-spec text-[#2D332E] text-[11px] uppercase">
                  Best For
                </td>
                {products.map((p) => (
                  <td key={p.id} className="py-3 px-3">
                    {p.comparison?.bestFor || p.shortDescription}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="py-3 px-3 font-mono-spec text-[#2D332E] text-[11px] uppercase">
                  Finish
                </td>
                {products.map((p) => (
                  <td key={p.id} className="py-3 px-3">
                    <span className="font-medium text-[#121413]">Fluid</span>
                    <span className="block text-[11px] text-[#2D332E]">
                      {p.beforeYouBuy?.finish || 'Matte'}
                    </span>
                  </td>
                ))}
              </tr>

              <tr>
                <td className="py-3 px-3 font-mono-spec text-[#2D332E] text-[11px] uppercase">
                  Key Active Complex
                </td>
                {products.map((p) => (
                  <td key={p.id} className="py-3 px-3">
                    <span className="font-mono-spec text-[11px] text-[#3A4A2E] font-bold">
                      {p.formulaSpec}
                    </span>
                  </td>
                ))}
              </tr>

              <tr>
                <td className="py-3 px-3 font-mono-spec text-[#2D332E] text-[11px] uppercase">
                  AM / PM Application
                </td>
                {products.map((p) => (
                  <td key={p.id} className="py-3 px-3">
                    <div className="space-y-1 text-[11px] font-mono-spec">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[#2D332E]">AM:</span>
                        {p.comparison?.amUse !== false ? (
                          <span className="text-[#3A4A2E] font-semibold flex items-center gap-1">
                            <Check className="w-3 h-3" /> Yes
                          </span>
                        ) : (
                          <span className="text-[#2D332E]">Optional</span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[#2D332E]">PM:</span>
                        {p.comparison?.pmUse !== false ? (
                          <span className="text-[#3A4A2E] font-semibold flex items-center gap-1">
                            <Check className="w-3 h-3" /> Yes
                          </span>
                        ) : (
                          <span className="text-[#2D332E] flex items-center gap-1">
                            <Minus className="w-3 h-3" /> Not Needed
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                ))}
              </tr>

              <tr>
                <td className="py-3 px-3 font-mono-spec text-[#2D332E] text-[11px] uppercase">
                  Physiological pH
                </td>
                {products.map((p) => (
                  <td key={p.id} className="py-3 px-3 font-mono-spec text-[11px]">
                    {p.phLevel}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="py-3 px-3 font-mono-spec text-[#2D332E] text-[11px] uppercase">
                  Target Skin Type
                </td>
                {products.map((p) => (
                  <td key={p.id} className="py-3 px-3 text-[11px]">
                    {p.beforeYouBuy?.skinType || 'All skin types'}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>

        <div className="p-4 bg-[#EAE5D9] border-t border-[#9E9788] text-center text-xs font-mono-spec text-[#2D332E]">
          All AEGIS formulations are 100% fragrance-free, sulfate-free, and pH balanced for optimal skin tolerance.
        </div>
      </div>
    </div>
  );
};
