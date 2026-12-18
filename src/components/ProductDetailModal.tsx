import React, { useEffect, useState } from "react";
import { Product, PurchaseType, DeliveryFrequency } from "../types";
import { X, Share2, Check, ExternalLink } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { ProductDetailContent } from "./ProductDetailContent";
import { getProductPath, SITE_ORIGIN } from "../utils/seoRoutes";

interface ProductDetailModalProps {
  product: Product;
  onClose: () => void;
  onAddToCart: (
    product: Product,
    quantity?: number,
    purchaseType?: PurchaseType,
    deliveryFrequency?: DeliveryFrequency
  ) => void;
  onAddMultipleToCart?: (products: Product[]) => void;
  onToggleWishlist: (productId: string) => void;
  onSelectProduct: (productId: string) => void;
  onOpenFullPage?: (product: Product) => void;
  isWishlisted: boolean;
  onShowToast: (msg: string) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onAddToCart,
  onAddMultipleToCart,
  onToggleWishlist,
  onSelectProduct,
  onOpenFullPage,
  isWishlisted,
  onShowToast,
}) => {
  const prefersReducedMotion = !!useReducedMotion();
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const handleShareLink = async () => {
    const shareUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}${getProductPath(product)}`
        : `${SITE_ORIGIN}${getProductPath(product)}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${product.name} — AEGIS MEN`,
          text: `${product.name}: ${product.subtitle}`,
          url: shareUrl,
        });
        return;
      }
    } catch {
      // Fall back to clipboard copy if user dismisses native share
    }
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(shareUrl).catch(() => null);
      setCopiedLink(true);
      onShowToast(`Copied link for ${product.name}.`);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={prefersReducedMotion ? undefined : { opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-50 overflow-y-auto bg-[#0B0D0C]/80 flex items-start justify-center p-2 sm:p-4 lg:p-6"
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={product.name}
        initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.96 }}
        transition={{ duration: 0.23, ease: [0.22, 1, 0.36, 1] }}
        className="bg-[#F7F5F0] border border-[#9E9788] rounded-[4px] w-full max-w-5xl overflow-hidden shadow-2xl relative my-4 sm:my-6 text-left will-change-transform"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Controls Bar */}
        <div className="bg-[#EAE5D9] px-4 sm:px-6 py-3 border-b border-[#9E9788] flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              id="product-modal-share-btn"
              type="button"
              onClick={handleShareLink}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[#F7F5F0] hover:bg-[#E2DCD0] border border-[#9E9788] hover:border-[#3A4A2E] rounded-[3px] text-[10.5px] font-mono-spec uppercase font-semibold text-[#0B0D0C] transition-colors cursor-pointer"
            >
              {copiedLink ? (
                <>
                  <Check className="w-3 h-3 text-[#3A4A2E]" />
                  <span>Copied Link</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3 h-3 text-[#3A4A2E]" />
                  <span>Share Link</span>
                </>
              )}
            </button>

            {onOpenFullPage && (
              <button
                id="product-modal-fullpage-btn"
                type="button"
                onClick={() => {
                  onClose();
                  onOpenFullPage(product);
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[#F7F5F0] hover:bg-[#E2DCD0] border border-[#9E9788] hover:border-[#3A4A2E] rounded-[3px] text-[10.5px] font-mono-spec uppercase font-semibold text-[#2B3821] transition-colors cursor-pointer"
              >
                <span>Open Full Page</span>
                <ExternalLink className="w-3 h-3" />
              </button>
            )}
          </div>

          <button
            id="product-modal-close-btn"
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full bg-[#F7F5F0] text-[#0B0D0C] hover:bg-[#3A4A2E] hover:text-[#F7F5F0] transition-colors border border-[#9E9788] cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <ProductDetailContent
          product={product}
          onAddToCart={onAddToCart}
          onAddMultipleToCart={onAddMultipleToCart}
          onToggleWishlist={onToggleWishlist}
          onSelectProduct={onSelectProduct}
          isWishlisted={isWishlisted}
          onShowToast={onShowToast}
          onAfterAddToCart={onClose}
          headingAs="h2"
        />
      </motion.div>
    </motion.div>
  );
};

export default ProductDetailModal;
