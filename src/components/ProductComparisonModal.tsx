import React from 'react';
import { Product } from '../types';
import { X, Check, Minus, ShoppingBag } from 'lucide-react';
import { ProductPackagingView } from './ProductPackagingView';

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
  if (products.length === 0) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#121413]/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6" onClick={onClose}>
      <div className="bg-[#F7F5F0] border border-[#B8B2A4] rounded-[4px] w-full max-w-5xl overflow-hidden shadow-2xl relative my-6" onClick={(e) => e.stopPropagation()}>
        <div className="px-6 py-4 bg-[#EAE5D9] border-b border-[#B8B2A4] flex items-center justify-between">
          <div className="space-y-0.5 text-left">
            <span className="text-[10px] font-mono-spec text-[#3A4A2E] font-bold uppercase tracking-widest">
              FORMULATION MATRIX
            </span>
            <h2 className="text-xl font-serif-editorial text-[#121413]">
              Compare Products Side by Side
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-[3px] bg-[#F7F5F0] hover:bg-[#E2DCD0] text-[#121413] transition-colors border border-[#B8B2A4] cursor-pointer"
            aria-label="Close comparison modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="border-b border-[#B8B2A4]">
                <th className="py-4 px-3 text-[11px] font-mono-spec text-[#3F4540] uppercase w-1/4">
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
                          className="text-[#3F4540] hover:text-[#9E382B] p-1 text-xs cursor-pointer"
                          title="Remove from comparison"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div
                        onClick={() => onSelectProduct(p.id)}
                        className="cursor-pointer aspect-square w-20 h-20 bg-[#181A19] rounded-[3px] overflow-hidden border border-[#B8B2A4]"
                      >
                        <ProductPackagingView
                          product={p}
                          size="xs"
                          className="w-full h-full border-none shadow-none"
                        />
                      </div>

                      <div>
                        <h4
                          onClick={() => onSelectProduct(p.id)}
                          className="cursor-pointer font-serif-editorial font-medium text-base text-[#121413] hover:text-[#3A4A2E]"
                        >
                          {p.name}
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

            <tbody className="text-xs text-[#121413] divide-y divide-[#B8B2A4]/60">
              <tr>
                <td className="py-3 px-3 font-mono-spec text-[#3F4540] text-[11px] uppercase">
                  Best For
                </td>
                {products.map((p) => (
                  <td key={p.id} className="py-3 px-3">
                    {p.comparison?.bestFor || p.shortDescription}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="py-3 px-3 font-mono-spec text-[#3F4540] text-[11px] uppercase">
                  Finish
                </td>
                {products.map((p) => (
                  <td key={p.id} className="py-3 px-3">
                    <span className="font-medium text-[#121413]">Fluid</span>
                    <span className="block text-[11px] text-[#3F4540]">
                      {p.beforeYouBuy?.finish || 'Matte'}
                    </span>
                  </td>
                ))}
              </tr>

              <tr>
                <td className="py-3 px-3 font-mono-spec text-[#3F4540] text-[11px] uppercase">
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
                <td className="py-3 px-3 font-mono-spec text-[#3F4540] text-[11px] uppercase">
                  AM / PM Application
                </td>
                {products.map((p) => (
                  <td key={p.id} className="py-3 px-3">
                    <div className="space-y-1 text-[11px] font-mono-spec">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[#3F4540]">AM:</span>
                        {p.comparison?.amUse !== false ? (
                          <span className="text-[#3A4A2E] font-semibold flex items-center gap-1">
                            <Check className="w-3 h-3" /> Yes
                          </span>
                        ) : (
                          <span className="text-[#3F4540]">Optional</span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[#3F4540]">PM:</span>
                        {p.comparison?.pmUse !== false ? (
                          <span className="text-[#3A4A2E] font-semibold flex items-center gap-1">
                            <Check className="w-3 h-3" /> Yes
                          </span>
                        ) : (
                          <span className="text-[#3F4540] flex items-center gap-1">
                            <Minus className="w-3 h-3" /> Not Needed
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                ))}
              </tr>

              <tr>
                <td className="py-3 px-3 font-mono-spec text-[#3F4540] text-[11px] uppercase">
                  Physiological pH
                </td>
                {products.map((p) => (
                  <td key={p.id} className="py-3 px-3 font-mono-spec text-[11px]">
                    {p.phLevel}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="py-3 px-3 font-mono-spec text-[#3F4540] text-[11px] uppercase">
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

        <div className="p-4 bg-[#EAE5D9] border-t border-[#B8B2A4] text-center text-xs font-mono-spec text-[#3F4540]">
          All AEGIS formulations are 100% fragrance-free, sulfate-free, and pH balanced for optimal skin tolerance.
        </div>
      </div>
    </div>
  );
};
