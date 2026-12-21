import React from 'react';
import { Product } from '../types';
import { PRODUCTS } from '../data/products';
import { resolveProductImage } from '../utils/productImages';
import { AegisImage } from './AegisImage';
import { Plus } from 'lucide-react';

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
    <section className="border-t border-[#9E9788] pt-12 mt-16 text-left">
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

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
        {viewedProducts.slice(0, 4).map((product) => {
          const image = resolveProductImage(product.id, product.image);
          return (
            <article
              key={product.id}
              className="kinetic-card-trace group bg-[#F7F5F0] border border-[#9E9788] rounded-[4px] p-4 sm:p-5 flex flex-col justify-between hover:border-[#3A4A2E] transition-colors shadow-[0_12px_28px_-22px_rgba(18,20,19,0.2)]"
            >
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => onSelectProduct(product.id)}
                  aria-label={`View ${product.name}`}
                  className="relative block w-full aspect-square bg-[#EAE5D9] rounded-[3px] border border-[#9E9788] group-hover:border-[#3A4A2E] overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A4A2E] transition-colors"
                >
                  <AegisImage
                    src={image}
                    alt={product.name}
                    containerClassName="w-full h-full"
                    className="w-full h-full object-cover block transition-transform duration-300 group-hover:scale-[1.03]"
                    fallbackSrc={`/${product.id}.jpg`}
                  />
                </button>

                <div className="space-y-1">
                  <span className="text-[9px] font-mono-spec text-[#3A4A2E] uppercase tracking-wider block font-semibold">
                    {product.stepNumber}
                  </span>
                  <h4 className="font-serif-editorial text-sm font-medium text-[#121413] group-hover:text-[#3A4A2E] transition-colors line-clamp-1">
                    <button
                      type="button"
                      onClick={() => onSelectProduct(product.id)}
                      className="text-left cursor-pointer hover:text-[#3A4A2E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A4A2E] rounded-[2px]"
                    >
                      {product.name}
                    </button>
                  </h4>
                  <p className="text-[11px] text-[#2D332E] line-clamp-1">{product.subtitle}</p>
                </div>
              </div>

              <div className="pt-3 mt-3 border-t border-[#9E9788] flex items-center justify-between">
                <span className="font-mono-spec text-xs font-semibold text-[#121413] tabular-nums">
                  ₹{product.price.toLocaleString('en-IN')}
                </span>
                <button
                  type="button"
                  onClick={() => onAddToCart(product)}
                  aria-label={`Add ${product.name} to bag`}
                  className="btn-liquid-olive p-1.5 bg-[#3A4A2E] hover:bg-[#2B3821] text-[#F7F5F0] rounded-[3px] text-[10px] font-mono-spec uppercase transition-colors cursor-pointer"
                  title="Add to bag"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
