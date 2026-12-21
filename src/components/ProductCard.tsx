import React, { useState } from "react";
import { Product, PurchaseType, DeliveryFrequency } from "../types";
import { Heart, Star, Plus, Check, RefreshCw } from "lucide-react";
import { preloadProductImage, resolveProductImage } from "../utils/productImages";
import { AegisImage } from "./AegisImage";
import { motion, useReducedMotion } from "motion/react";
import {
  DELIVERY_FREQUENCIES,
  SUBSCRIPTION_DISCOUNT_PERCENT,
  getSubscriptionPrice,
} from "../utils/subscription";

interface ProductCardProps {
  product: Product;
  onSelectProduct?: (productId: string) => void;
  onAddToCart: (
    product: Product,
    quantity?: number,
    purchaseType?: PurchaseType,
    deliveryFrequency?: DeliveryFrequency
  ) => void;
  onToggleWishlist: (productId: string) => void;
  isWishlisted: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onSelectProduct,
  onAddToCart,
  onToggleWishlist,
  isWishlisted,
}) => {
  const prefersReducedMotion = !!useReducedMotion();
  const specCode = product.id.toUpperCase().replace("AEGIS-", "AG-");
  const image = resolveProductImage(product.id, product.image);
  const [isJustAdded, setIsJustAdded] = useState(false);
  const [purchaseType, setPurchaseType] = useState<PurchaseType>("one-time");
  const [deliveryFrequency, setDeliveryFrequency] = useState<DeliveryFrequency>(30);

  const isHeroKit = product.id === "aegis-clear-routine";
  const computedStatus =
    product.status ||
    (product.id === "aegis-repair" || product.id === "aegis-shield-matte"
      ? "best-seller"
      : undefined);

  const subscriptionPrice = getSubscriptionPrice(product.price);
  const activePrice =
    purchaseType === "subscription" ? subscriptionPrice : product.price;



  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAddToCart(product, 1, purchaseType, deliveryFrequency);
    setIsJustAdded(true);
    setTimeout(() => setIsJustAdded(false), 1200);
  };

  const handlePointerMoveGlow = (e: React.PointerEvent<HTMLElement>) => {
    if (prefersReducedMotion || e.pointerType === "touch") return;
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--glow-x", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--glow-y", `${e.clientY - rect.top}px`);
  };

  return (
    <motion.article
      id={`product-card-${product.id}`}
      onPointerMove={handlePointerMoveGlow}
      onPointerEnter={() => preloadProductImage(product.id, product.image)}
      onFocus={() => preloadProductImage(product.id, product.image)}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={prefersReducedMotion ? { duration: 0.1 } : { duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="kinetic-card-trace group relative overflow-hidden h-full flex-1 bg-[#F7F5F0] border border-[#9E9788] rounded-[4px] p-4.5 sm:p-6 flex flex-col justify-between transition-colors duration-200 hover:border-[#3A4A2E] select-none shadow-[0_12px_28px_-22px_rgba(18,20,19,0.2)]"
    >
      {/* Mouse-Following Clinical Radial Spotlight */}
      {!prefersReducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ease-out"
          style={{
            background:
              "radial-gradient(320px circle at var(--glow-x, 50%) var(--glow-y, 50%), rgba(156, 175, 136, 0.34), rgba(200, 138, 46, 0.13) 42%, transparent 74%)",
          }}
        />
      )}

      {/* Top Meta & Wishlist */}
      <div className="relative z-10 space-y-4">
        <div className="flex items-center justify-between text-[10px] font-mono-spec gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-[#3A4A2E] font-semibold tracking-widest uppercase truncate">
              {product.stepNumber}
            </span>
            {isHeroKit ? (
              <span className="text-[9px] font-mono-spec uppercase tracking-wider font-bold text-[#3A4A2E] whitespace-nowrap">
                · The Hero Kit
              </span>
            ) : computedStatus === "best-seller" ? (
              <span className="text-[9px] font-mono-spec uppercase tracking-wider font-semibold text-[#3A4A2E] whitespace-nowrap">
                · Best Seller
              </span>
            ) : null}
          </div>

          <button
            id={`wishlist-btn-${product.id}`}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleWishlist(product.id);
            }}
            aria-label={isWishlisted ? `Remove ${product.name} from saved items` : `Save ${product.name} to wishlist`}
            aria-pressed={isWishlisted}
            className={`p-1.5 rounded-[3px] border transition-colors cursor-pointer shrink-0 ${
              isWishlisted
                ? "bg-[#3A4A2E] border-[#3A4A2E] text-[#F7F5F0]"
                : "bg-[#EAE5D9] border-[#9E9788] text-[#2D332E] hover:text-[#121413] hover:border-[#3A4A2E]"
            }`}
            title={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          >
            <Heart className={`w-3.5 h-3.5 ${isWishlisted ? "fill-current" : ""}`} />
          </button>
        </div>

        {/* Product Imagery */}
        <button
          id={`product-card-img-${product.id}`}
          type="button"
          onClick={() => onSelectProduct?.(product.id)}
          aria-label={`View ${product.name} details`}
          className="relative w-full aspect-square bg-[#EAE5D9] rounded-[3px] overflow-hidden flex items-center justify-center border border-[#9E9788] group-hover:border-[#3A4A2E] transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A4A2E] block text-left"
        >
          <AegisImage
            src={image}
            alt={product.name}
            containerClassName="w-full h-full"
            className="w-full h-full object-cover block"
            fallbackSrc={`/${product.id}.jpg`}
          >
            <div className="absolute inset-x-0 bottom-0 pt-8 p-3 bg-gradient-to-t from-[#0B0D0C]/94 via-[#0B0D0C]/68 to-transparent pointer-events-none z-20">
              <div className="flex justify-between items-end">
                <span className="text-[10px] font-mono-spec font-semibold tracking-[0.12em] text-[#F7F5F0] drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
                  AEGIS · {specCode}
                </span>
              </div>
            </div>
          </AegisImage>
        </button>

        {/* Product Details — Title, Actives & Concise Summary */}
        <div className="space-y-1.5 text-left">
          <h3
            id={`product-title-${product.id}`}
            className="font-serif-editorial text-lg font-normal text-[#121413] group-hover:text-[#3A4A2E] transition-colors leading-snug"
          >
            <button
              type="button"
              onClick={() => onSelectProduct?.(product.id)}
              className="text-left cursor-pointer hover:text-[#3A4A2E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A4A2E] rounded-[2px]"
            >
              {product.name}
            </button>
          </h3>

          <p className="text-xs font-medium text-[#2D332E] leading-snug line-clamp-1">
            {product.subtitle}
          </p>

          {product.formulaSpec && (
            <p className="text-[10px] font-mono-spec text-[#3A4A2E] font-semibold tracking-wide line-clamp-1 pt-0.5">
              {product.formulaSpec}
            </p>
          )}

          {product.shortDescription && (
            <p className="text-[11.5px] text-[#2D332E]/90 leading-relaxed line-clamp-2 pt-0.5">
              {product.shortDescription}
            </p>
          )}

          {product.volume && (
            <p className="text-[10px] font-mono-spec text-[#4A504B] tracking-wide pt-0.5">
              {product.volume.split('/')[0].trim()}
            </p>
          )}
        </div>
      </div>

      {/* Purchase Plan Toggle */}
      <div className="relative z-10 mt-4 pt-3.5 border-t border-[#9E9788] space-y-2.5">
        <div
          onClick={(e) => e.stopPropagation()}
          className="bg-[#EAE5D9] border border-[#9E9788] rounded-[3px] p-1.5 space-y-1.5"
        >
          <div className="grid grid-cols-2 gap-1 text-[9.5px] font-mono-spec">
            <button
              type="button"
              onClick={() => setPurchaseType("one-time")}
              className={`px-2 py-1.5 rounded-[2px] font-semibold transition-colors cursor-pointer text-center ${
                purchaseType === "one-time"
                  ? "bg-[#F7F5F0] text-[#121413] border border-[#9E9788]"
                  : "text-[#2D332E] hover:text-[#121413]"
              }`}
            >
              One-Time
            </button>
            <button
              type="button"
              onClick={() => setPurchaseType("subscription")}
              className={`px-2 py-1.5 rounded-[2px] font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1 ${
                purchaseType === "subscription"
                  ? "bg-[#3A4A2E] text-[#F7F5F0]"
                  : "text-[#3A4A2E] hover:text-[#121413]"
              }`}
            >
              <RefreshCw className="w-2.5 h-2.5" />
              <span>Save {SUBSCRIPTION_DISCOUNT_PERCENT}%</span>
            </button>
          </div>

          {purchaseType === "subscription" && (
            <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[#9E9788] text-[9px] font-mono-spec">
              <span className="text-[#3A4A2E] font-semibold uppercase tracking-wider">
                + Free Express
              </span>
              <select
                aria-label={`Delivery frequency for ${product.name}`}
                value={deliveryFrequency}
                onChange={(e) =>
                  setDeliveryFrequency(Number(e.target.value) as DeliveryFrequency)
                }
                className="bg-[#F7F5F0] border border-[#9E9788] rounded-[2px] px-1.5 py-0.5 text-[9.5px] font-mono-spec text-[#121413] focus:outline-hidden focus:border-[#3A4A2E] cursor-pointer"
              >
                {DELIVERY_FREQUENCIES.map((days) => (
                  <option key={days} value={days}>
                    Every {days} Days
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Bottom Price, Rating & Add to Bag */}
        <div className="flex items-center justify-between gap-3 pt-1">
          <div className="text-left">
            <div className="flex items-baseline gap-2 font-mono-spec tabular-nums">
              <span className="font-semibold text-[#121413] text-base">
                ₹{activePrice.toLocaleString("en-IN")}
              </span>
              {purchaseType === "subscription" ? (
                <span className="text-xs text-[#2D332E] line-through">
                  ₹{product.price.toLocaleString("en-IN")}
                </span>
              ) : (
                product.originalPrice && (
                  <span className="text-xs text-[#2D332E] line-through">
                    ₹{product.originalPrice.toLocaleString("en-IN")}
                  </span>
                )
              )}
            </div>
            <div className="flex items-center gap-1 text-[11px] text-[#2D332E] tabular-nums">
              <Star className="w-3 h-3 fill-[#3A4A2E] text-[#3A4A2E]" />
              <span className="font-semibold text-[#121413]">{product.rating}</span>
              <span>({product.reviewCount})</span>
            </div>
          </div>

          <button
            id={`add-to-bag-${product.id}`}
            type="button"
            onClick={handleQuickAdd}
            className={`btn-liquid-olive px-3.5 sm:px-4 py-2.5 rounded-[3px] font-mono-spec text-[11px] uppercase tracking-wider font-semibold transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap min-h-[38px] ${
              isJustAdded
                ? "bg-[#2B3821] text-[#F7F5F0]"
                : "bg-[#3A4A2E] hover:bg-[#2B3821] text-[#F7F5F0]"
            }`}
          >
            {isJustAdded ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Added</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </>
            )}
          </button>
        </div>
      </div>
    </motion.article>
  );
};
