import React, { useRef } from 'react';
import { Product, NavView } from '../types';
import { PRODUCTS } from '../data/products';
import { X, Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { ProductPackagingView } from './ProductPackagingView';
import { useDialogFocus } from '../hooks/useDialogFocus';

interface WishlistDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  wishlistIds: string[];
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: Product) => void;
  onAddAllToCart?: (products: Product[]) => void;
  onSelectProduct: (productId: string) => void;
  setCurrentView: (view: NavView) => void;
}

export const WishlistDrawer: React.FC<WishlistDrawerProps> = ({
  isOpen,
  onClose,
  wishlistIds,
  onToggleWishlist,
  onAddToCart,
  onAddAllToCart,
  onSelectProduct,
  setCurrentView
}) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  useDialogFocus(isOpen, dialogRef, onClose);

  if (!isOpen) return null;

  const savedProducts = wishlistIds
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter(Boolean) as Product[];

  const handleAddAll = () => {
    if (savedProducts.length === 0) return;
    if (onAddAllToCart) {
      onAddAllToCart(savedProducts);
    } else {
      savedProducts.forEach((p) => {
        onAddToCart(p);
        onToggleWishlist(p.id);
      });
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden bg-[#121413]/75 backdrop-blur-xs flex justify-end"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Saved Products"
        className="bg-[#F7F5F0] border-l border-[#8F8879] w-full max-w-md h-full flex flex-col justify-between shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b border-[#8F8879] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="w-4 h-4 text-[#9E382B] fill-current" aria-hidden="true" />
            <h2 className="font-serif-editorial text-xl font-medium text-[#0B0D0C] tabular-nums">
              Saved Products ({savedProducts.length})
            </h2>
          </div>
          <button
            id="wishlist-drawer-close-btn"
            type="button"
            onClick={onClose}
            className="p-2 rounded-[3px] hover:bg-[#EAE5D9] text-[#0B0D0C] border border-transparent hover:border-[#8F8879] transition-colors cursor-pointer"
            aria-label="Close saved items"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4 text-left">
          {savedProducts.length === 0 ? (
            <div className="py-20 text-center space-y-4">
              <div className="w-12 h-12 rounded-[3px] bg-[#EAE5D9] border border-[#8F8879] flex items-center justify-center mx-auto text-[#222723]">
                <Heart className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <h3 className="font-serif-editorial text-lg text-[#0B0D0C]">
                  You haven&apos;t saved any products yet
                </h3>
                <p className="text-xs text-[#222723] max-w-xs mx-auto">
                  Click the heart icon on any product to save it to your wishlist for later review.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  setCurrentView('shop');
                }}
                className="btn-liquid-olive px-6 py-2.5 bg-[#314026] hover:bg-[#232F1B] text-[#F7F5F0] text-xs font-mono-spec uppercase tracking-wider rounded-[3px] cursor-pointer"
              >
                Browse Products
              </button>
            </div>
          ) : (
            savedProducts.map((product) => (
              <article
                key={product.id}
                className="p-4 bg-[#EAE5D9] border border-[#8F8879] rounded-[4px] flex gap-4 items-center justify-between"
              >
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onSelectProduct(product.id);
                  }}
                  aria-label={`View ${product.name}`}
                  className="cursor-pointer shrink-0 rounded-[3px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#314026]"
                >
                  <div className="w-16 h-16 rounded-[3px] overflow-hidden border border-[#8F8879]">
                    <ProductPackagingView product={product} size="xs" />
                  </div>
                </button>

                <div className="flex-1 min-w-0 space-y-1">
                  <span className="text-[9px] font-mono-spec text-[#314026] uppercase font-bold block">
                    {product.stepNumber}
                  </span>
                  <h4 className="text-xs font-bold text-[#0B0D0C] truncate font-serif-editorial">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onSelectProduct(product.id);
                      }}
                      className="cursor-pointer hover:text-[#314026] text-left truncate max-w-full"
                    >
                      {product.name}
                    </button>
                  </h4>
                  <div className="text-xs font-mono-spec font-semibold text-[#0B0D0C] tabular-nums">
                    ₹{product.price.toLocaleString('en-IN')}
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        onAddToCart(product);
                        onToggleWishlist(product.id);
                      }}
                      className="btn-liquid-olive px-3 py-1 bg-[#314026] hover:bg-[#232F1B] text-[#F7F5F0] text-[10px] font-mono-spec uppercase rounded-[2px] flex items-center gap-1 font-semibold cursor-pointer"
                    >
                      <ShoppingBag className="w-3 h-3" />
                      <span>Move to Bag</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleWishlist(product.id)}
                      className="text-[#222723] hover:text-[#9E382B] p-1 cursor-pointer"
                      aria-label={`Remove ${product.name} from saved items`}
                      title="Remove"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>

        {savedProducts.length > 0 && (
          <div className="p-6 bg-[#EAE5D9] border-t border-[#8F8879]">
            <button
              type="button"
              onClick={handleAddAll}
              className="btn-liquid-olive w-full py-3 bg-[#314026] hover:bg-[#232F1B] text-[#F7F5F0] text-xs font-mono-spec uppercase tracking-wider font-semibold rounded-[3px] cursor-pointer"
            >
              Add All Saved Items to Bag
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
