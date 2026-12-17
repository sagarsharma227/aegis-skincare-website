import React from 'react';
import { Product } from '../types';
import { PRODUCTS } from '../data/products';
import { Plus } from 'lucide-react';
import { ProductPackagingView } from './ProductPackagingView';

interface RecentlyViewedProps {
  viewedIds: string[];
  onSelectProduct: (productId: string) => void;
  onAddToCart: (product: Product) => void;
}

export const RecentlyViewed: React.FC<RecentlyViewedProps> = ({
  viewedIds,
  onSelectProduct,
  onAddToCart
}) => {
  const viewedProducts = viewedIds
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter(Boolean) as Product[];

  if (viewedProducts.length === 0) return null;

  return (
    <section className="border-t border-[#B8B2A4] pt-12 mt-16 text-left">
      <div className="flex items-center justify-between pb-6">
        <div>
          <span className="text-[10px] font-mono-spec text-[#3A4A2E] font-semibold uppercase tracking-widest block">
            BROWSING HISTORY
          </span>
          <h3 className="text-xl sm:text-2xl font-serif-editorial text-[#121413]">
            You Were Looking At
          </h3>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {viewedProducts.slice(0, 4).map((product) => (
          <div
            key={product.id}
            onClick={() => onSelectProduct(product.id)}
            className="kinetic-card-trace group cursor-pointer bg-[#F7F5F0] border border-[#B8B2A4] rounded-[4px] p-4 flex flex-col justify-between hover:border-[#3A4A2E] transition-colors"
          >
            <div className="space-y-3">
              <div className="aspect-square bg-[#181A19] rounded-[3px] border border-[#B8B2A4] overflow-hidden flex items-center justify-center">
                <ProductPackagingView
                  product={product}
                  size="sm"
                  className="w-full h-full border-none shadow-none transition-transform duration-300 group-hover:scale-105"
                />
              </div>

              <div className="space-y-1">
                <span className="text-[9px] font-mono-spec text-[#3A4A2E] uppercase tracking-wider block font-semibold">
                  {product.stepNumber}
                </span>
                <h4 className="font-serif-editorial text-sm font-medium text-[#121413] group-hover:text-[#3A4A2E] transition-colors line-clamp-1">
                  {product.name}
                </h4>
                <p className="text-[11px] text-[#3F4540] line-clamp-1">{product.subtitle}</p>
              </div>
            </div>

            <div className="pt-3 mt-3 border-t border-[#B8B2A4] flex items-center justify-between">
              <span className="font-mono-spec text-xs font-semibold text-[#121413] tabular-nums">
                ₹{product.price.toLocaleString('en-IN')}
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onAddToCart(product);
                }}
                className="btn-liquid-olive p-1.5 bg-[#3A4A2E] hover:bg-[#2B3821] text-[#F7F5F0] rounded-[3px] text-[10px] font-mono-spec uppercase transition-colors cursor-pointer"
                title="Add to bag"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
