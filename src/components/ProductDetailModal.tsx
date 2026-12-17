import React, { useState, useEffect } from "react";
import { Product, PurchaseType, DeliveryFrequency } from "../types";
import { PRODUCTS, REVIEWS } from "../data/products";
import {
  X,
  Star,
  Check,
  Heart,
  Plus,
  Minus,
  ArrowRight,
  MapPin,
  Sparkles,
  RefreshCw,
} from "lucide-react";
import { resolveProductImage } from "../utils/productImages";
import {
  DELIVERY_FREQUENCIES,
  SUBSCRIPTION_DISCOUNT_PERCENT,
  getSubscriptionPrice,
} from "../utils/subscription";
import { motion, useReducedMotion } from "motion/react";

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
  isWishlisted: boolean;
  onShowToast: (msg: string) => void;
}

const PairedProductCard: React.FC<{ pair: Product; onSelect: (id: string) => void }> = ({
  pair,
  onSelect,
}) => {
  const pairImg = resolveProductImage(pair.id, pair.image);
  return (
    <button
      type="button"
      onClick={() => onSelect(pair.id)}
      className="cursor-pointer flex items-center gap-2.5 p-2 bg-[#EAE5D9] hover:bg-[#E2DCD0] rounded-[3px] border border-[#B8B2A4] transition-colors text-left shrink-0"
    >
      <div className="w-9 h-9 rounded-[2px] overflow-hidden shrink-0 border border-[#B8B2A4] bg-[#E2DCD0]">
        <img
          src={pairImg}
          alt={pair.name}
          loading="eager"
          decoding="sync"
          className="w-full h-full object-cover block"
          onError={(e) => {
            const target = e.currentTarget;
            if (target.src !== `/${pair.id}.jpg`) {
              target.src = `/${pair.id}.jpg`;
            }
          }}
        />
      </div>
      <div className="text-[11px] font-mono-spec">
        <span className="block text-[#121413] font-semibold">{pair.name}</span>
        <span className="text-[#3F4540] tabular-nums">
          ₹{pair.price.toLocaleString("en-IN")}
        </span>
      </div>
    </button>
  );
};

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onAddToCart,
  onAddMultipleToCart,
  onToggleWishlist,
  onSelectProduct,
  isWishlisted,
  onShowToast,
}) => {
  const prefersReducedMotion = !!useReducedMotion();
  const [quantity, setQuantity] = useState(1);
  const [purchaseType, setPurchaseType] = useState<PurchaseType>("one-time");
  const [deliveryFrequency, setDeliveryFrequency] = useState<DeliveryFrequency>(30);
  const [activeTab, setActiveTab] = useState<
    "why" | "ingredients" | "how" | "compatibility" | "inci" | "faq"
  >("why");
  const [pincode, setPincode] = useState("");
  const [deliveryStatus, setDeliveryStatus] = useState<string | null>(null);
  const [reviewFilterRating, setReviewFilterRating] = useState<number | null>(null);

  useEffect(() => {
    setQuantity(1);
    setPurchaseType("one-time");
    setActiveTab("why");
  }, [product.id]);

  // Synchronous single-product image resolution — zero multi-product gallery strips or async lag
  const singleProductImage = resolveProductImage(product.id, product.image);

  const subscriptionPrice = getSubscriptionPrice(product.price);
  const activeUnitPrice =
    purchaseType === "subscription" ? subscriptionPrice : product.price;

  const handleCheckPincode = (e: React.FormEvent) => {
    e.preventDefault();
    if (/^\d{6}$/.test(pincode.trim())) {
      setDeliveryStatus(
        "✓ Express 2–4 day delivery available for PIN " +
          pincode +
          " · Free delivery on orders above ₹999"
      );
    } else {
      setDeliveryStatus("Please enter a valid 6-digit Indian PIN code.");
    }
  };

  const pairedProducts = (product.pairsWith || [])
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter(Boolean) as Product[];

  const completeRoutineProducts = (product.completeRoutineItemIds || [])
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter(Boolean) as Product[];

  const routineTotalPrice = completeRoutineProducts.reduce((sum, p) => sum + p.price, 0);
  const routineDiscount =
    product.completeRoutineDiscount || (routineTotalPrice > 1500 ? 348 : 0);
  const routineFinalPrice = routineTotalPrice - routineDiscount;

  const handleAddFullRoutine = () => {
    if (onAddMultipleToCart && completeRoutineProducts.length > 0) {
      onAddMultipleToCart(completeRoutineProducts);
      onShowToast(
        "Full 3-step routine added to bag with ₹" + routineDiscount + " savings."
      );
      onClose();
    } else {
      onAddToCart(product);
      onClose();
    }
  };

  const filteredReviews = reviewFilterRating
    ? REVIEWS.filter((r) => r.rating === reviewFilterRating)
    : REVIEWS;

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={prefersReducedMotion ? undefined : { opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-50 overflow-y-auto bg-[#121413]/78 flex items-start justify-center p-2 sm:p-4 lg:p-6"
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
        className="bg-[#F7F5F0] border border-[#B8B2A4] rounded-[4px] w-full max-w-5xl overflow-hidden shadow-2xl relative my-4 sm:my-6 text-left will-change-transform"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          id="product-modal-close-btn"
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-30 p-2 rounded-full bg-[#F7F5F0] text-[#121413] hover:bg-[#3A4A2E] hover:text-[#F7F5F0] transition-colors border border-[#B8B2A4] cursor-pointer"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Centered Single-Product Showcase Stage (1 image of ONLY the selected product, dead-center) */}
        <div className="bg-[#EAE5D9] px-6 sm:px-10 pt-8 pb-7 border-b border-[#B8B2A4] flex flex-col items-center text-center space-y-5">
          <div className="flex flex-wrap items-center justify-center gap-2 text-[10px] font-mono-spec text-[#3A4A2E] font-bold uppercase tracking-widest">
            <span>{product.stepNumber}</span>
            <span className="text-[#B8B2A4]">·</span>
            <span className="text-[#3F4540]">{product.category.toUpperCase()}</span>
            {product.volume && (
              <>
                <span className="text-[#B8B2A4]">·</span>
                <span className="text-[#3F4540] tabular-nums">{product.volume}</span>
              </>
            )}
          </div>

          {/* Single Centered Static-Framed Product Image (Zero Thumbnails / Zero Zoom / Zero Multi-Product Clutter) */}
          <div className="w-full max-w-[300px] sm:max-w-[340px] aspect-square mx-auto bg-[#E2DCD0] rounded-[4px] border border-[#B8B2A4] overflow-hidden shadow-md">
            <img
              key={product.id}
              src={singleProductImage}
              alt={product.name}
              loading="eager"
              decoding="sync"
              className="w-full h-full object-cover block"
              onError={(e) => {
                const target = e.currentTarget;
                if (target.src !== `/${product.id}.jpg`) {
                  target.src = `/${product.id}.jpg`;
                }
              }}
            />
          </div>

          <div className="max-w-xl mx-auto space-y-1.5">
            <h2 className="font-serif-editorial text-2xl sm:text-3xl font-medium text-[#121413] leading-tight">
              {product.name}
            </h2>
            <p className="text-sm text-[#3F4540]">{product.subtitle}</p>
            <p className="text-[11px] font-mono-spec text-[#3A4A2E] font-semibold uppercase tracking-wider pt-0.5">
              {product.formulaSpec}
            </p>
            <div className="flex items-center justify-center gap-2 text-xs font-mono-spec text-[#3F4540] pt-1 tabular-nums">
              <div className="flex text-[#3A4A2E]">
                {Array.from({ length: Math.floor(product.rating) }).map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-current" />
                ))}
              </div>
              <span className="font-semibold text-[#121413]">{product.rating}</span>
              <span>({product.reviewCount} reviews)</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
          {/* Left Purchase Plan & Before You Buy */}
          <div className="lg:col-span-5 bg-[#EAE5D9]/65 p-6 sm:p-8 border-b lg:border-b-0 lg:border-r border-[#B8B2A4] flex flex-col justify-between space-y-6">
            <div className="space-y-6">
              {/* Subscribe & Save vs One-Time Purchase Selector */}
              <div className="space-y-2.5">
                <span className="text-[10px] font-mono-spec text-[#3A4A2E] font-bold uppercase tracking-widest block">
                  PURCHASE OPTION
                </span>

                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => setPurchaseType("one-time")}
                    className={`w-full p-3 rounded-[4px] border text-left transition-all cursor-pointer flex items-center justify-between ${
                      purchaseType === "one-time"
                        ? "bg-[#F7F5F0] border-[#121413] shadow-2xs"
                        : "bg-[#F7F5F0]/75 border-[#B8B2A4] hover:border-[#3A4A2E]"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                          purchaseType === "one-time" ? "border-[#121413]" : "border-[#6F746C]"
                        }`}
                      >
                        {purchaseType === "one-time" && (
                          <span className="w-2 h-2 rounded-full bg-[#121413]" />
                        )}
                      </span>
                      <span className="text-xs font-mono-spec font-semibold text-[#121413]">
                        One-Time Purchase
                      </span>
                    </div>
                    <span className="text-xs font-mono-spec font-bold text-[#121413] tabular-nums">
                      ₹{product.price.toLocaleString("en-IN")}
                    </span>
                  </button>

                  <div
                    onClick={() => setPurchaseType("subscription")}
                    className={`w-full p-3 rounded-[4px] border text-left transition-all cursor-pointer space-y-2.5 ${
                      purchaseType === "subscription"
                        ? "bg-[#181A19] text-[#F7F5F0] border-[#3A4A2E] shadow-xs"
                        : "bg-[#F7F5F0]/75 border-[#B8B2A4] hover:border-[#3A4A2E] text-[#121413]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 ${
                            purchaseType === "subscription"
                              ? "border-[#8C9B86]"
                              : "border-[#6F746C]"
                          }`}
                        >
                          {purchaseType === "subscription" && (
                            <span className="w-2 h-2 rounded-full bg-[#8C9B86]" />
                          )}
                        </span>
                        <div>
                          <span className="text-xs font-mono-spec font-semibold flex items-center gap-1.5">
                            <RefreshCw className="w-3 h-3 text-[#8C9B86]" />
                            <span>Subscribe &amp; Save ({SUBSCRIPTION_DISCOUNT_PERCENT}% Off)</span>
                          </span>
                          <span
                            className={`text-[10px] font-mono-spec block ${
                              purchaseType === "subscription" ? "text-[#D6D1C6]" : "text-[#3A4A2E]"
                            }`}
                          >
                            + Free Express Shipping · Cancel or pause anytime
                          </span>
                        </div>
                      </div>

                      <div className="text-right font-mono-spec shrink-0 tabular-nums">
                        <span className="text-xs font-bold block">
                          ₹{subscriptionPrice.toLocaleString("en-IN")}
                        </span>
                        <span
                          className={`text-[10px] line-through ${
                            purchaseType === "subscription" ? "text-[#8C9B86]" : "text-[#3F4540]"
                          }`}
                        >
                          ₹{product.price.toLocaleString("en-IN")}
                        </span>
                      </div>
                    </div>

                    {purchaseType === "subscription" && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="pt-2 border-t border-[#3E453D] space-y-1.5"
                      >
                        <span className="text-[9.5px] font-mono-spec uppercase tracking-wider text-[#D6D1C6] block">
                          Delivery Frequency
                        </span>
                        <div className="grid grid-cols-3 gap-1.5">
                          {DELIVERY_FREQUENCIES.map((days) => (
                            <button
                              key={days}
                              type="button"
                              onClick={() => setDeliveryFrequency(days)}
                              className={`py-1.5 px-2 rounded-[3px] text-[10px] font-mono-spec font-semibold transition-colors cursor-pointer ${
                                deliveryFrequency === days
                                  ? "bg-[#3A4A2E] text-[#F7F5F0] border border-[#8C9B86]"
                                  : "bg-[#202321] text-[#D6D1C6] border border-[#3E453D] hover:border-[#8C9B86]"
                              }`}
                            >
                              Every {days} Days
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Sticky Actions Toolbar */}
              <div className="p-4 bg-[#EAE5D9] border border-[#B8B2A4] rounded-[4px] flex flex-wrap items-center gap-3">
                <div className="flex items-center border border-[#B8B2A4] rounded-[3px] bg-[#F7F5F0]">
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-3 py-2 text-[#121413] hover:bg-[#EAE5D9] text-xs font-mono-spec cursor-pointer"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-3 text-xs font-mono-spec font-semibold text-[#121413] tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity(quantity + 1)}
                    className="px-3 py-2 text-[#121413] hover:bg-[#EAE5D9] text-xs font-mono-spec cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  id="modal-add-to-bag-btn"
                  type="button"
                  onClick={() => {
                    onAddToCart(product, quantity, purchaseType, deliveryFrequency);
                    onClose();
                  }}
                  className="btn-liquid-olive flex-1 py-3 px-5 rounded-[3px] bg-[#3A4A2E] text-[#F7F5F0] font-mono-spec text-xs uppercase tracking-widest font-semibold flex items-center justify-center gap-2 cursor-pointer tabular-nums"
                >
                  <span>
                    Add to Bag · ₹{(activeUnitPrice * quantity).toLocaleString("en-IN")}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  id="modal-wishlist-btn"
                  type="button"
                  onClick={() => onToggleWishlist(product.id)}
                  className={`p-3 rounded-[3px] border transition-colors cursor-pointer ${
                    isWishlisted
                      ? "border-[#993B2F] text-[#993B2F] bg-[#F7F5F0]"
                      : "border-[#B8B2A4] text-[#3F4540] hover:text-[#121413] bg-[#F7F5F0]"
                  }`}
                  title="Save formulation"
                >
                  <Heart className={`w-4 h-4 ${isWishlisted ? "fill-current" : ""}`} />
                </button>
              </div>

              {/* Before You Buy Section */}
              {product.beforeYouBuy && (
                <div className="p-4 bg-[#F7F5F0] border border-[#B8B2A4] rounded-[4px] space-y-3">
                  <span className="text-[10px] font-mono-spec text-[#3A4A2E] font-bold uppercase tracking-widest block">
                    BEFORE YOU BUY
                  </span>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-[10px] font-mono-spec text-[#3F4540] uppercase block">
                        Finish
                      </span>
                      <span className="font-medium text-[#121413]">
                        {product.beforeYouBuy.finish}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] font-mono-spec text-[#3F4540] uppercase block">
                        Fragrance
                      </span>
                      <span className="font-medium text-[#121413]">
                        {product.beforeYouBuy.fragrance}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] font-mono-spec text-[#3F4540] uppercase block">
                        Best For
                      </span>
                      <span className="font-medium text-[#121413]">
                        {product.beforeYouBuy.skinType}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] font-mono-spec text-[#3F4540] uppercase block">
                        Placement
                      </span>
                      <span className="font-medium text-[#121413]">
                        {product.beforeYouBuy.routine}
                      </span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-[10px] font-mono-spec text-[#3F4540] uppercase block">
                        Supply Duration
                      </span>
                      <span className="font-medium text-[#121413]">
                        {product.beforeYouBuy.expectedUse}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Clinical Info, Routine & Reviews */}
          <div className="lg:col-span-7 p-6 sm:p-8 space-y-6">
            {/* How to Use Timeline */}
            {product.howToUseTimeline && (
              <div className="space-y-3">
                <span className="text-[10px] font-mono-spec text-[#3A4A2E] font-bold uppercase tracking-widest block">
                  APPLICATION PROTOCOL
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {product.howToUseTimeline.map((step, i) => (
                    <div
                      key={i}
                      className="p-3 bg-[#EAE5D9] rounded-[3px] border border-[#B8B2A4] space-y-1"
                    >
                      <div className="flex items-center justify-between text-[10px] font-mono-spec">
                        <span className="font-bold text-[#3A4A2E]">
                          STEP {step.stepNumber} · {step.action}
                        </span>
                        <span className="text-[#3F4540]">{step.amountOrTime}</span>
                      </div>
                      <p className="text-[11px] text-[#121413]">{step.instruction}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Check Delivery & Indian PIN Code */}
            <form
              onSubmit={handleCheckPincode}
              className="pt-3 text-xs space-y-2 border-t border-[#B8B2A4]"
            >
              <label
                htmlFor="pincode-input"
                className="font-mono-spec text-[#3F4540] flex items-center justify-between flex-wrap gap-2"
              >
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#3A4A2E]" />
                  <span>Check Express Delivery &amp; Cash on Delivery:</span>
                </span>
                <span className="text-[10px] text-[#3A4A2E] font-bold uppercase">
                  Free on orders &gt; ₹999
                </span>
              </label>
              <div className="flex gap-2">
                <input
                  id="pincode-input"
                  type="text"
                  placeholder="e.g. 560038 / 110001"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  maxLength={6}
                  className="px-3 py-2 bg-[#F7F5F0] border border-[#B8B2A4] rounded-[3px] text-xs font-mono-spec text-[#121413] w-44 focus:outline-hidden focus:border-[#3A4A2E]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#181A19] hover:bg-[#3A4A2E] text-[#F7F5F0] rounded-[3px] text-xs font-mono-spec uppercase font-semibold transition-colors cursor-pointer"
                >
                  Verify
                </button>
              </div>
              {deliveryStatus && (
                <p className="text-[11px] font-mono-spec text-[#3A4A2E] pt-1 font-medium">
                  {deliveryStatus}
                </p>
              )}
            </form>

            {/* Complete Your Routine (Bundled Section) */}
            {completeRoutineProducts.length > 1 && (
              <div className="p-5 bg-[#181A19] text-[#F7F5F0] rounded-[4px] space-y-4 border border-[#3E453D]">
                <div className="flex items-center justify-between pb-2 border-b border-[#3E453D]">
                  <div>
                    <span className="text-[9px] font-mono-spec text-[#8C9B86] uppercase tracking-widest block">
                      COMPLETE THE PROTOCOL
                    </span>
                    <h4 className="font-serif-editorial text-lg text-[#F7F5F0]">
                      The 3-Step Daily System
                    </h4>
                  </div>
                  <div className="text-right font-mono-spec tabular-nums">
                    <span className="text-xs text-[#8C9B86] line-through block">
                      ₹{routineTotalPrice.toLocaleString("en-IN")}
                    </span>
                    <span className="text-base font-bold text-[#F7F5F0]">
                      ₹{routineFinalPrice.toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {completeRoutineProducts.map((item) => (
                    <div
                      key={item.id}
                      className="p-2 bg-[#202321] rounded-[3px] border border-[#3E453D] text-[10px] font-mono-spec space-y-1"
                    >
                      <span className="text-[#8C9B86] block">{item.stepCategory}</span>
                      <span className="text-[#F7F5F0] font-semibold block truncate">
                        {item.name}
                      </span>
                      <span className="text-[#D6D1C6] tabular-nums">
                        ₹{item.price.toLocaleString("en-IN")}
                      </span>
                    </div>
                  ))}
                </div>

                <button
                  id="modal-add-routine-bundle-btn"
                  type="button"
                  onClick={handleAddFullRoutine}
                  className="btn-liquid-olive w-full py-2.5 bg-[#3A4A2E] text-[#F7F5F0] rounded-[3px] text-xs font-mono-spec uppercase tracking-wider font-semibold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#8C9B86]" />
                  <span>Add Full 3-Step System (Save ₹{routineDiscount})</span>
                </button>
              </div>
            )}

            {/* Detail Tabs */}
            <div className="space-y-4 pt-4 border-t border-[#B8B2A4]">
              <div className="flex border-b border-[#B8B2A4] text-xs font-mono-spec overflow-x-auto gap-4">
                {(
                  [
                    { id: "why", label: "Why It Exists" },
                    { id: "ingredients", label: "Key Actives" },
                    { id: "how", label: "How to Use" },
                    { id: "compatibility", label: "Compatibility" },
                    { id: "inci", label: "Full INCI" },
                    { id: "faq", label: "FAQ" },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`pb-2 uppercase transition-all whitespace-nowrap cursor-pointer ${
                      activeTab === tab.id
                        ? "border-b-2 border-[#3A4A2E] text-[#121413] font-bold"
                        : "text-[#3F4540] hover:text-[#121413]"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Tab Content */}
              <div className="text-xs text-[#121413] leading-relaxed space-y-3 min-h-[140px]">
                {activeTab === "why" && (
                  <div className="space-y-3">
                    <p className="text-[#3F4540] leading-relaxed">{product.whyItExists}</p>
                    <div className="space-y-1.5 pt-2">
                      <span className="font-mono-spec font-bold text-[11px] text-[#3A4A2E] uppercase block">
                        Observed Benefits:
                      </span>
                      {product.benefits.map((b, i) => (
                        <div key={i} className="flex items-start gap-2">
                          <Check className="w-3.5 h-3.5 text-[#3A4A2E] mt-0.5 shrink-0" />
                          <span>{b}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === "ingredients" && (
                  <div className="space-y-3">
                    {product.keyActives.map((act, i) => (
                      <div
                        key={i}
                        className="p-3 bg-[#EAE5D9] rounded-[3px] border border-[#B8B2A4] space-y-1"
                      >
                        <div className="flex justify-between font-mono-spec text-[11px]">
                          <strong className="text-[#121413]">
                            {act.name} ({act.concentration})
                          </strong>
                          <span className="text-[#3A4A2E] font-semibold">{act.role}</span>
                        </div>
                        <p className="text-[#3F4540] text-[11px]">{act.mechanism}</p>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === "how" && (
                  <div className="space-y-3">
                    <div className="p-3 bg-[#EAE5D9] rounded-[3px] border border-[#B8B2A4] space-y-1">
                      <span className="text-[10px] font-mono-spec text-[#3A4A2E] font-bold uppercase block">
                        Morning Protocol (AM):
                      </span>
                      <p className="text-[#3F4540]">{product.protocolAM}</p>
                    </div>

                    <div className="p-3 bg-[#EAE5D9] rounded-[3px] border border-[#B8B2A4] space-y-1">
                      <span className="text-[10px] font-mono-spec text-[#3A4A2E] font-bold uppercase block">
                        Evening Protocol (PM):
                      </span>
                      <p className="text-[#3F4540]">{product.protocolPM}</p>
                    </div>
                  </div>
                )}

                {activeTab === "compatibility" && (
                  <div className="space-y-3">
                    {product.compatibility ? (
                      <div className="space-y-3">
                        <div className="p-3 bg-[#EAE5D9] rounded-[3px] border border-[#B8B2A4] space-y-1">
                          <span className="text-[10px] font-mono-spec text-[#3A4A2E] font-bold uppercase block">
                            Works Well With:
                          </span>
                          <p className="text-[#121413]">
                            {product.compatibility.worksWellWith.join(", ")}
                          </p>
                        </div>
                        <div className="p-3 bg-[#EAE5D9] rounded-[3px] border border-[#B8B2A4] space-y-1">
                          <span className="text-[10px] font-mono-spec text-[#993B2F] font-bold uppercase block">
                            Use Carefully With:
                          </span>
                          <p className="text-[#3F4540]">
                            {product.compatibility.useCarefullyWith.join(", ")}
                          </p>
                        </div>
                        <p className="text-[11px] text-[#3F4540] italic">
                          {product.compatibility.explanation}
                        </p>
                      </div>
                    ) : (
                      <p className="text-[#3F4540]">
                        Universally compatible with all AEGIS barrier care formulations.
                      </p>
                    )}
                  </div>
                )}

                {activeTab === "inci" && (
                  <div className="space-y-2">
                    <span className="text-[10px] font-mono-spec text-[#3F4540] uppercase block">
                      100% Disclosed INCI List:
                    </span>
                    <p className="text-[11px] font-mono-spec text-[#121413] bg-[#EAE5D9] p-3 rounded-[3px] border border-[#B8B2A4] leading-relaxed">
                      {product.fullIngredients}
                    </p>
                  </div>
                )}

                {activeTab === "faq" && (
                  <div className="space-y-2">
                    {product.faqList.map((faq, i) => (
                      <div
                        key={i}
                        className="space-y-1 border-b border-[#B8B2A4]/60 pb-2"
                      >
                        <strong className="text-[#121413] block">{faq.question}</strong>
                        <p className="text-[#3F4540] text-[11px]">{faq.answer}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Reviews Section with Star Filter */}
            <div className="pt-6 border-t border-[#B8B2A4] space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-mono-spec text-[#3A4A2E] font-bold uppercase tracking-widest block">
                    COMMUNITY FEEDBACK
                  </span>
                  <h4 className="font-serif-editorial text-lg text-[#121413]">
                    Customer Reviews ({product.reviewCount})
                  </h4>
                </div>

                <div className="flex gap-1 text-[10px] font-mono-spec">
                  <button
                    type="button"
                    onClick={() => setReviewFilterRating(null)}
                    className={`px-2 py-1 rounded-[2px] border cursor-pointer ${
                      reviewFilterRating === null
                        ? "bg-[#181A19] text-[#F7F5F0] border-[#181A19]"
                        : "border-[#B8B2A4] text-[#3F4540]"
                    }`}
                  >
                    All
                  </button>
                  <button
                    type="button"
                    onClick={() => setReviewFilterRating(5)}
                    className={`px-2 py-1 rounded-[2px] border cursor-pointer ${
                      reviewFilterRating === 5
                        ? "bg-[#181A19] text-[#F7F5F0] border-[#181A19]"
                        : "border-[#B8B2A4] text-[#3F4540]"
                    }`}
                  >
                    5★
                  </button>
                  <button
                    type="button"
                    onClick={() => setReviewFilterRating(4)}
                    className={`px-2 py-1 rounded-[2px] border cursor-pointer ${
                      reviewFilterRating === 4
                        ? "bg-[#181A19] text-[#F7F5F0] border-[#181A19]"
                        : "border-[#B8B2A4] text-[#3F4540]"
                    }`}
                  >
                    4★
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {filteredReviews.slice(0, 3).map((r) => (
                  <div
                    key={r.id}
                    className="p-3 bg-[#EAE5D9] border border-[#B8B2A4] rounded-[3px] space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[#121413]">{r.author}</span>
                        {r.verifiedBuyer && (
                          <span className="text-[9px] font-mono-spec text-[#3A4A2E] font-semibold uppercase">
                            ✓ Verified Buyer
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] font-mono-spec text-[#3F4540] tabular-nums">
                        {r.date}
                      </span>
                    </div>

                    <div className="flex text-[#3A4A2E]">
                      {Array.from({ length: r.rating }).map((_, i) => (
                        <Star key={i} className="w-3 h-3 fill-current" />
                      ))}
                    </div>

                    <p className="text-xs font-semibold text-[#121413]">{r.productName}</p>
                    <p className="text-xs text-[#3F4540] leading-relaxed">{r.comment}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Pairs Well With */}
            {pairedProducts.length > 0 && (
              <div className="pt-4 border-t border-[#B8B2A4] space-y-2">
                <span className="text-[10px] font-mono-spec text-[#3A4A2E] font-bold uppercase tracking-wider block">
                  PAIRS WELL WITH:
                </span>
                <div className="flex gap-3 overflow-x-auto pb-1">
                  {pairedProducts.map((pair) => (
                    <PairedProductCard
                      key={pair.id}
                      pair={pair}
                      onSelect={onSelectProduct}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
