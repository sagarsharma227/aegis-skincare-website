import React, { useState } from "react";
import { Product, NavView, PurchaseType, DeliveryFrequency } from "../types";
import { ProductDetailContent } from "./ProductDetailContent";
import { getProductPath, SITE_ORIGIN } from "../utils/seoRoutes";
import { ArrowLeft, Check, Share2 } from "lucide-react";

interface ProductDetailViewProps {
  product: Product;
  setCurrentView: (view: NavView) => void;
  onAddToCart: (
    product: Product,
    quantity?: number,
    purchaseType?: PurchaseType,
    deliveryFrequency?: DeliveryFrequency
  ) => void;
  onAddMultipleToCart?: (products: Product[]) => void;
  onToggleWishlist: (productId: string) => void;
  onSelectProduct: (productId: string) => void;
  isWishlisted: boolean;
  onShowToast: (msg: string) => void;
}

export const ProductDetailView: React.FC<ProductDetailViewProps> = ({
  product,
  setCurrentView,
  onAddToCart,
  onAddMultipleToCart,
  onToggleWishlist,
  onSelectProduct,
  isWishlisted,
  onShowToast,
}) => {
  const [copiedLink, setCopiedLink] = useState(false);

  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}${getProductPath(product)}`
      : `${SITE_ORIGIN}${getProductPath(product)}`;

  const handleShareProduct = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${product.name} — AEGIS MEN`,
          text: `${product.name}: ${product.subtitle} (${product.formulaSpec})`,
          url: shareUrl,
        });
        return;
      }
    } catch {
      // User cancelled native share or share unsupported; fall back to clipboard copy
    }

    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(shareUrl).catch(() => null);
      setCopiedLink(true);
      onShowToast(`Copied shareable link for ${product.name}.`);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  return (
    <div className="relative z-10 min-h-screen bg-transparent text-[#0B0D0C] py-8 sm:py-12 pb-24">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 text-left">
        {/* Top Breadcrumb & Share Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#9E9788]">
          <nav aria-label="Product breadcrumb" className="flex items-center gap-2 text-xs font-mono-spec">
            <button
              id="product-page-back-shop-btn"
              type="button"
              onClick={() => setCurrentView("shop")}
              className="inline-flex items-center gap-1.5 text-[#2B3821] hover:text-[#0B0D0C] font-bold uppercase tracking-wider transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Shop</span>
            </button>
            <span className="text-[#9E9788]">/</span>
            <span className="text-[#2D332E] uppercase">{product.category}</span>
            <span className="text-[#9E9788]">/</span>
            <span className="text-[#0B0D0C] font-semibold truncate max-w-[180px] sm:max-w-xs">
              {product.name}
            </span>
          </nav>

          <button
            id="product-page-share-btn"
            type="button"
            onClick={handleShareProduct}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#F7F5F0] hover:bg-[#EAE5D9] border border-[#9E9788] hover:border-[#3A4A2E] rounded-[3px] text-[11px] font-mono-spec uppercase font-semibold text-[#0B0D0C] transition-colors cursor-pointer"
          >
            {copiedLink ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#3A4A2E]" />
                <span>Link Copied</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5 text-[#3A4A2E]" />
                <span>Share Product Link</span>
              </>
            )}
          </button>
        </div>

        {/* Dedicated Product Card Surface */}
        <article className="bg-[#F7F5F0] border border-[#9E9788] rounded-[4px] overflow-hidden shadow-lg">
          <ProductDetailContent
            product={product}
            onAddToCart={onAddToCart}
            onAddMultipleToCart={onAddMultipleToCart}
            onToggleWishlist={onToggleWishlist}
            onSelectProduct={onSelectProduct}
            isWishlisted={isWishlisted}
            onShowToast={onShowToast}
            headingAs="h1"
          />
        </article>
      </div>
    </div>
  );
};

export default ProductDetailView;
