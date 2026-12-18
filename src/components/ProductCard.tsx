import React, { useState, useRef } from "react";
import { Product, PurchaseType, DeliveryFrequency } from "../types";
import { Heart, Star, Plus, Check, RefreshCw } from "lucide-react";
import { resolveProductImage } from "../utils/productImages";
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

const FAST_SPRING = {
  type: "spring" as const,
  stiffness: 260,
  damping: 26,
};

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

  const isBundle3 =
    product.id === "aegis-even-routine" || product.stepNumber?.includes("BUNDLE / 03");

  const computedStatus =
    product.status ||
    (product.id === "aegis-repair" || product.id === "aegis-shield-matte"
      ? "best-seller"
      : product.id === "aegis-oil-control-set"
      ? "low-stock"
      : undefined);

  const subscriptionPrice = getSubscriptionPrice(product.price);
  const activePrice =
    purchaseType === "subscription" ? subscriptionPrice : product.price;

  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAddToCart(product, 1, purchaseType, deliveryFrequency);
    setIsJustAdded(true);
    setTimeout(() => setIsJustAdded(false), 1200);
  };

  const handleCardKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onSelectProduct?.(product.id);
    }
  };

  return (
    <motion.div
      id={`product-card-${product.id}`}
      role="button"
      tabIndex={0}
      aria-label={`View ${product.name} details`}
      onKeyDown={handleCardKeyDown}
      onPointerDown={(e) => {
        pointerStartRef.current = { x: e.clientX, y: e.clientY };
      }}
      onClick={(e) => {
        const start = pointerStartRef.current;
        pointerStartRef.current = null;
        if (start) {
          const dist = Math.hypot(e.clientX - start.x, e.clientY - start.y);
          if (dist > 12) return;
        }
        onSelectProduct?.(product.id);
      }}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={FAST_SPRING}
      className="kinetic-card-trace group h-full flex-1 bg-[#F7F5F0] border border-[#9E9788] rounded-[4px] p-4.5 sm:p-6 flex flex-col justify-between transition-colors duration-200 hover:border-[#3A4A2E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A4A2E] select-none cursor-pointer shadow-[0_12px_28px_-22px_rgba(18,20,19,0.2)]"
    >
      {/* Top Meta & Wishlist */}
      <div className="space-y-4">
        <div className="flex items-center justify-between text-[10px] font-mono-spec gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-[#3A4A2E] font-semibold tracking-widest uppercase truncate">
              {product.stepNumber}
            </span>
            {!isBundle3 && computedStatus === "low-stock" ? (
              <span className="text-[9px] font-mono-spec uppercase tracking-wider font-semibold text-[#9E382B] whitespace-nowrap">
                · Low Stock
              </span>
            ) : !isBundle3 && computedStatus === "best-seller" ? (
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
        <div
          id={`product-card-img-${product.id}`}
          className="relative aspect-square bg-[#EAE5D9] rounded-[3px] overflow-hidden flex items-center justify-center border border-[#9E9788] group-hover:border-[#3A4A2E] transition-colors duration-200"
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
        </div>

        {/* Product Details */}
        <div className="space-y-1.5 text-left">
          <div className="flex flex-wrap items-center gap-1.5 pb-0.5">
            <span className="text-[10px] font-mono-spec font-semibold tracking-wider uppercase text-[#3A4A2E]">
              {product.concerns.slice(0, 2).join(" · ")}
            </span>
          </div>

          <h3
            id={`product-title-${product.id}`}
            className="font-serif-editorial text-lg font-normal text-[#121413] group-hover:text-[#3A4A2E] transition-colors leading-snug"
          >
            {product.name}
          </h3>

          <p className="text-xs text-[#2D332E] font-medium">{product.subtitle}</p>

          {(product.formulaSpec || product.volume || product.phLevel) && (
            <p className="text-[10px] font-mono-spec text-[#3A4A2E] font-semibold tracking-wide leading-snug">
              {product.formulaSpec}
              {product.volume ? ` · ${product.volume}` : ""}
              {product.phLevel ? ` · pH ${product.phLevel}` : ""}
            </p>
          )}

          <p className="text-xs text-[#2D332E] pt-0.5 leading-relaxed">
            {product.shortDescription}
          </p>
        </div>
      </div>

      {/* Purchase Plan Toggle */}
      <div className="mt-4 pt-3.5 border-t border-[#9E9788] space-y-2.5">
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
                ? "bg-[#181A19] text-[#F7F5F0]"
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
    </motion.div>
  );
};
