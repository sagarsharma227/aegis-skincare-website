import React, { useState, useEffect } from "react";
import { Product, PurchaseType, DeliveryFrequency } from "../types";
import { PRODUCTS, REVIEWS } from "../data/products";
import {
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

interface ProductDetailContentProps {
  product: Product;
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
  onAfterAddToCart?: () => void;
  headingAs?: "h1" | "h2";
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
      className="cursor-pointer flex items-center gap-2.5 p-2 bg-[#EAE5D9] hover:bg-[#E2DCD0] rounded-[3px] border border-[#9E9788] hover:border-[#3A4A2E] transition-colors text-left shrink-0"
    >
      <div className="w-9 h-9 rounded-[2px] overflow-hidden shrink-0 border border-[#9E9788] bg-[#E2DCD0]">
        <img
          src={pairImg}
          alt={pair.name}
          loading="eager"
          decoding="sync"
          className="w-full h-full object-cover block"
          onError={(e) => {
            const target = e.currentTarget;
            if (!target.dataset.fallbackTried) {
              target.dataset.fallbackTried = "1";
              target.src = `/${pair.id}.jpg`;
            } else {
              target.onerror = null;
            }
          }}
        />
      </div>
      <div className="text-[11px] font-mono-spec">
        <span className="block text-[#0B0D0C] font-semibold">{pair.name}</span>
        <span className="text-[#2D332E] tabular-nums">
          ₹{pair.price.toLocaleString("en-IN")}
        </span>
      </div>
    </button>
  );
};

export const ProductDetailContent: React.FC<ProductDetailContentProps> = ({
  product,
  onAddToCart,
  onAddMultipleToCart,
  onToggleWishlist,
  onSelectProduct,
  isWishlisted,
  onShowToast,
  onAfterAddToCart,
  headingAs = "h2",
}) => {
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

  const singleProductImage = resolveProductImage(product.id, product.image);
  const subscriptionPrice = getSubscriptionPrice(product.price);
  const activeUnitPrice =
    purchaseType === "subscription" ? subscriptionPrice : product.price;

  const handleCheckPincode = (e: React.FormEvent) => {
    e.preventDefault();
    if (/^\d{6}$/.test(pincode.trim())) {
      setDeliveryStatus(
        "✓ Valid 6-digit Indian PIN code (" +
          pincode.trim() +
          ") · Standard serviceability and dispatch timelines are shown at checkout."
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
  const routineIdSet = new Set(completeRoutineProducts.map((p) => p.id));
  const matchingBundle =
    completeRoutineProducts.length > 1
      ? PRODUCTS.find(
          (p) =>
            p.isBundle &&
            Array.isArray(p.bundleItemIds) &&
            p.bundleItemIds.length === routineIdSet.size &&
            p.bundleItemIds.every((id) => routineIdSet.has(id))
        )
      : undefined;
  const routineDiscount = matchingBundle
    ? Math.max(0, routineTotalPrice - matchingBundle.price)
    : 0;
  const routineFinalPrice = routineTotalPrice - routineDiscount;

  const handleAddFullRoutine = () => {
    if (matchingBundle) {
      onAddToCart(matchingBundle);
      onShowToast(
        routineDiscount > 0
          ? `${matchingBundle.name} added to bag (Save ₹${routineDiscount}).`
          : `${matchingBundle.name} added to bag.`
      );
      onAfterAddToCart?.();
    } else if (onAddMultipleToCart && completeRoutineProducts.length > 0) {
      onAddMultipleToCart(completeRoutineProducts);
      onShowToast("Full 3-step routine added to bag.");
      onAfterAddToCart?.();
    } else {
      onAddToCart(product);
      onAfterAddToCart?.();
    }
  };

  const filteredReviews = reviewFilterRating
    ? REVIEWS.filter((r) => r.rating === reviewFilterRating)
    : REVIEWS;

  const HeadingTag = headingAs;

  return (
    <div>
      {/* Centered Single-Product Showcase Stage */}
      <div className="bg-[#EAE5D9] px-6 sm:px-10 pt-8 pb-7 border-b border-[#9E9788] flex flex-col items-center text-center space-y-5">
        <div className="flex flex-wrap items-center justify-center gap-2 text-[10px] font-mono-spec text-[#2B3821] font-bold uppercase tracking-widest">
          <span>{product.stepNumber}</span>
          <span className="text-[#9E9788]">·</span>
          <span className="text-[#2D332E]">{product.category.toUpperCase()}</span>
          {product.volume && (
            <>
              <span className="text-[#9E9788]">·</span>
              <span className="text-[#2D332E] tabular-nums">{product.volume}</span>
            </>
          )}
        </div>

        <div className="w-full max-w-[300px] sm:max-w-[340px] aspect-square mx-auto bg-[#E2DCD0] rounded-[4px] border border-[#9E9788] overflow-hidden shadow-md">
          <img
            key={product.id}
            src={singleProductImage}
            alt={product.name}
            loading="eager"
            decoding="sync"
            className="w-full h-full object-cover block"
            onError={(e) => {
              const target = e.currentTarget;
              if (!target.dataset.fallbackTried) {
                target.dataset.fallbackTried = "1";
                target.src = `/${product.id}.jpg`;
              } else {
                target.onerror = null;
              }
            }}
          />
        </div>

        <div className="max-w-xl mx-auto space-y-1.5">
          <HeadingTag className="font-serif-editorial text-2xl sm:text-3xl font-medium text-[#0B0D0C] leading-tight">
            {product.name}
          </HeadingTag>
          <p className="text-sm text-[#2D332E]">{product.subtitle}</p>
          <p className="text-[11px] font-mono-spec text-[#2B3821] font-semibold uppercase tracking-wider pt-0.5">
            {product.formulaSpec}
          </p>
          <div className="flex items-center justify-center gap-2 text-xs font-mono-spec text-[#2D332E] pt-1 tabular-nums">
            <div className="flex text-[#3A4A2E]">
              {Array.from({ length: Math.floor(product.rating) }).map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-current" />
              ))}
            </div>
            <span className="font-semibold text-[#0B0D0C]">{product.rating}</span>
            <span>({product.reviewCount} reviews)</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
        {/* Left Purchase Plan & Before You Buy */}
        <div className="lg:col-span-5 bg-[#EAE5D9]/65 p-6 sm:p-8 border-b lg:border-b-0 lg:border-r border-[#9E9788] flex flex-col justify-between space-y-6">
          <div className="space-y-6">
            {/* Subscribe & Save vs One-Time Purchase Selector */}
            <div className="space-y-2.5">
              <span className="text-[10px] font-mono-spec text-[#2B3821] font-bold uppercase tracking-widest block">
                PURCHASE OPTION
              </span>

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setPurchaseType("one-time")}
                  className={`w-full p-3 rounded-[4px] border text-left transition-all cursor-pointer flex items-center justify-between ${
                    purchaseType === "one-time"
                      ? "bg-[#F7F5F0] border-[#0B0D0C] shadow-2xs"
                      : "bg-[#F7F5F0]/80 border-[#9E9788] hover:border-[#3A4A2E]"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                        purchaseType === "one-time" ? "border-[#0B0D0C]" : "border-[#667760]"
                      }`}
                    >
                      {purchaseType === "one-time" && (
                        <span className="w-2 h-2 rounded-full bg-[#0B0D0C]" />
                      )}
                    </span>
                    <span className="text-xs font-mono-spec font-semibold text-[#0B0D0C]">
                      One-Time Purchase
                    </span>
                  </div>
                  <span className="text-xs font-mono-spec font-bold text-[#0B0D0C] tabular-nums">
                    ₹{product.price.toLocaleString("en-IN")}
                  </span>
                </button>

                <div
                  className={`w-full p-3 rounded-[4px] border text-left transition-all space-y-2.5 ${
                    purchaseType === "subscription"
                      ? "bg-[#0B0D0C] text-[#F7F5F0] border-[#3A4A2E] shadow-xs"
                      : "bg-[#F7F5F0]/80 border-[#9E9788] hover:border-[#3A4A2E] text-[#0B0D0C]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setPurchaseType("subscription")}
                    aria-pressed={purchaseType === "subscription"}
                    className="w-full text-left flex items-center justify-between gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9CAF88] rounded-[2px]"
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 ${
                          purchaseType === "subscription"
                            ? "border-[#9CAF88]"
                            : "border-[#667760]"
                        }`}
                      >
                        {purchaseType === "subscription" && (
                          <span className="w-2 h-2 rounded-full bg-[#9CAF88]" />
                        )}
                      </span>
                      <div>
                        <span className="text-xs font-mono-spec font-semibold flex items-center gap-1.5">
                          <RefreshCw className="w-3 h-3 text-[#9CAF88]" />
                          <span>Subscribe &amp; Save ({SUBSCRIPTION_DISCOUNT_PERCENT}% Off)</span>
                        </span>
                        <span
                          className={`text-[10px] font-mono-spec block ${
                            purchaseType === "subscription" ? "text-[#EAE5D9]" : "text-[#2B3821]"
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
                          purchaseType === "subscription" ? "text-[#9CAF88]" : "text-[#2D332E]"
                        }`}
                      >
                        ₹{product.price.toLocaleString("en-IN")}
                      </span>
                    </div>
                  </button>

                  {purchaseType === "subscription" && (
                    <div className="pt-2 border-t border-[#525F76]/50 space-y-1.5">
                      <span className="text-[9.5px] font-mono-spec uppercase tracking-wider text-[#EAE5D9] block">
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
                                ? "bg-[#3A4A2E] text-[#F7F5F0] border border-[#9CAF88]"
                                : "bg-[#181A19] text-[#EAE5D9] border border-[#525F76]/60 hover:border-[#9CAF88]"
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
            <div className="p-4 bg-[#EAE5D9] border border-[#9E9788] rounded-[4px] flex flex-wrap items-center gap-3">
              <div className="flex items-center border border-[#9E9788] rounded-[3px] bg-[#F7F5F0]">
                <button
                  type="button"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-3 py-2 text-[#0B0D0C] hover:bg-[#EAE5D9] text-xs font-mono-spec cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-3 text-xs font-mono-spec font-semibold text-[#0B0D0C] tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity(quantity + 1)}
                  className="px-3 py-2 text-[#0B0D0C] hover:bg-[#EAE5D9] text-xs font-mono-spec cursor-pointer"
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
                  onAfterAddToCart?.();
                }}
                className="btn-liquid-olive flex-1 py-3 px-5 rounded-[3px] bg-[#3A4A2E] hover:bg-[#2B3821] text-[#F7F5F0] font-mono-spec text-xs uppercase tracking-widest font-semibold flex items-center justify-center gap-2 cursor-pointer tabular-nums"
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
                aria-label={isWishlisted ? "Remove from saved formulations" : "Save formulation"}
                aria-pressed={isWishlisted}
                className={`p-3 rounded-[3px] border transition-colors cursor-pointer ${
                  isWishlisted
                    ? "border-[#993B2F] text-[#993B2F] bg-[#F7F5F0]"
                    : "border-[#9E9788] text-[#2D332E] hover:text-[#0B0D0C] bg-[#F7F5F0]"
                }`}
                title="Save formulation"
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? "fill-current" : ""}`} />
              </button>
            </div>

            {/* Before You Buy Section */}
            {product.beforeYouBuy && (
              <div className="p-4 bg-[#F7F5F0] border border-[#9E9788] rounded-[4px] space-y-3">
                <span className="text-[10px] font-mono-spec text-[#2B3821] font-bold uppercase tracking-widest block">
                  BEFORE YOU BUY
                </span>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-[10px] font-mono-spec text-[#2D332E] uppercase block">
                      Finish
                    </span>
                    <span className="font-medium text-[#0B0D0C]">
                      {product.beforeYouBuy.finish}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-mono-spec text-[#2D332E] uppercase block">
                      Fragrance
                    </span>
                    <span className="font-medium text-[#0B0D0C]">
                      {product.beforeYouBuy.fragrance}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-mono-spec text-[#2D332E] uppercase block">
                      Best For
                    </span>
                    <span className="font-medium text-[#0B0D0C]">
                      {product.beforeYouBuy.skinType}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-mono-spec text-[#2D332E] uppercase block">
                      Placement
                    </span>
                    <span className="font-medium text-[#0B0D0C]">
                      {product.beforeYouBuy.routine}
                    </span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-[10px] font-mono-spec text-[#2D332E] uppercase block">
                      Supply Duration
                    </span>
                    <span className="font-medium text-[#0B0D0C]">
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
              <span className="text-[10px] font-mono-spec text-[#2B3821] font-bold uppercase tracking-widest block">
                APPLICATION PROTOCOL
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {product.howToUseTimeline.map((step, i) => (
                  <div
                    key={i}
                    className="p-3 bg-[#EAE5D9] rounded-[3px] border border-[#9E9788] space-y-1"
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono-spec">
                      <span className="font-bold text-[#2B3821]">
                        STEP {step.stepNumber} · {step.action}
                      </span>
                      <span className="text-[#2D332E]">{step.amountOrTime}</span>
                    </div>
                    <p className="text-[11px] text-[#0B0D0C]">{step.instruction}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Check Delivery & Indian PIN Code */}
          <form
            onSubmit={handleCheckPincode}
            className="pt-3 text-xs space-y-2 border-t border-[#9E9788]"
          >
            <label
              htmlFor="pincode-input"
              className="font-mono-spec text-[#2D332E] flex items-center justify-between flex-wrap gap-2"
            >
              <span className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#3A4A2E]" />
                <span>Check Indian PIN Code Format &amp; Serviceability:</span>
              </span>
              <span className="text-[10px] text-[#2B3821] font-bold uppercase">
                Standard Shipping Rules Apply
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
                className="px-3 py-2 bg-[#F7F5F0] border border-[#9E9788] rounded-[3px] text-xs font-mono-spec text-[#0B0D0C] placeholder:text-[#383E39] w-44 focus:outline-hidden focus:border-[#3A4A2E]"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-[#0B0D0C] hover:bg-[#3A4A2E] text-[#F7F5F0] rounded-[3px] text-xs font-mono-spec uppercase font-semibold transition-colors cursor-pointer"
              >
                Verify
              </button>
            </div>
            {deliveryStatus && (
              <p className="text-[11px] font-mono-spec text-[#2B3821] pt-1 font-medium">
                {deliveryStatus}
              </p>
            )}
          </form>

          {/* Complete Your Routine (Bundled Section) */}
          {completeRoutineProducts.length > 1 && (
            <div className="p-5 bg-[#0B0D0C] text-[#F7F5F0] rounded-[4px] space-y-4 border border-[#525F76]/50">
              <div className="flex items-center justify-between pb-2 border-b border-[#525F76]/50">
                <div>
                  <span className="text-[9px] font-mono-spec text-[#9CAF88] uppercase tracking-widest block">
                    COMPLETE THE PROTOCOL
                  </span>
                  <h4 className="font-serif-editorial text-lg text-[#F7F5F0]">
                    The 3-Step Daily System
                  </h4>
                </div>
                <div className="text-right font-mono-spec tabular-nums">
                  {routineDiscount > 0 && (
                    <span className="text-xs text-[#9CAF88] line-through block">
                      ₹{routineTotalPrice.toLocaleString("en-IN")}
                    </span>
                  )}
                  <span className="text-base font-bold text-[#F7F5F0]">
                    ₹{routineFinalPrice.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {completeRoutineProducts.map((item) => (
                  <div
                    key={item.id}
                    className="p-2 bg-[#161917] rounded-[3px] border border-[#525F76]/50 text-[10px] font-mono-spec space-y-1"
                  >
                    <span className="text-[#9CAF88] block">{item.stepCategory}</span>
                    <span className="text-[#F7F5F0] font-semibold block truncate">
                      {item.name}
                    </span>
                    <span className="text-[#EAE5D9] tabular-nums">
                      ₹{item.price.toLocaleString("en-IN")}
                    </span>
                  </div>
                ))}
              </div>

              <button
                id="modal-add-routine-bundle-btn"
                type="button"
                onClick={handleAddFullRoutine}
                className="btn-liquid-olive w-full py-2.5 bg-[#3A4A2E] hover:bg-[#2B3821] text-[#F7F5F0] rounded-[3px] text-xs font-mono-spec uppercase tracking-wider font-semibold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#9CAF88]" />
                <span>
                  {routineDiscount > 0
                    ? `Add Full 3-Step System (Save ₹${routineDiscount})`
                    : "Add Full 3-Step System"}
                </span>
              </button>
            </div>
          )}

          {/* Detail Tabs */}
          <div className="space-y-4 pt-4 border-t border-[#9E9788]">
            <div className="flex border-b border-[#9E9788] text-xs font-mono-spec overflow-x-auto gap-4">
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
                      ? "border-b-2 border-[#3A4A2E] text-[#0B0D0C] font-bold"
                      : "text-[#2D332E] hover:text-[#0B0D0C]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="text-xs text-[#0B0D0C] leading-relaxed space-y-3 min-h-[140px]">
              {activeTab === "why" && (
                <div className="space-y-3">
                  <p className="text-[#2D332E] leading-relaxed">{product.whyItExists}</p>
                  <div className="space-y-1.5 pt-2">
                    <span className="font-mono-spec font-bold text-[11px] text-[#2B3821] uppercase block">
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
                      className="p-3 bg-[#EAE5D9] rounded-[3px] border border-[#9E9788] space-y-1"
                    >
                      <div className="flex justify-between font-mono-spec text-[11px]">
                        <strong className="text-[#0B0D0C]">
                          {act.name} ({act.concentration})
                        </strong>
                        <span className="text-[#2B3821] font-semibold">{act.role}</span>
                      </div>
                      <p className="text-[#2D332E] text-[11px]">{act.mechanism}</p>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === "how" && (
                <div className="space-y-3">
                  <div className="p-3 bg-[#EAE5D9] rounded-[3px] border border-[#9E9788] space-y-1">
                    <span className="text-[10px] font-mono-spec text-[#2B3821] font-bold uppercase block">
                      Morning Protocol (AM):
                    </span>
                    <p className="text-[#2D332E]">{product.protocolAM}</p>
                  </div>

                  <div className="p-3 bg-[#EAE5D9] rounded-[3px] border border-[#9E9788] space-y-1">
                    <span className="text-[10px] font-mono-spec text-[#2B3821] font-bold uppercase block">
                      Evening Protocol (PM):
                    </span>
                    <p className="text-[#2D332E]">{product.protocolPM}</p>
                  </div>
                </div>
              )}

              {activeTab === "compatibility" && (
                <div className="space-y-3">
                  {product.compatibility ? (
                    <div className="space-y-3">
                      <div className="p-3 bg-[#EAE5D9] rounded-[3px] border border-[#9E9788] space-y-1">
                        <span className="text-[10px] font-mono-spec text-[#2B3821] font-bold uppercase block">
                          Works Well With:
                        </span>
                        <p className="text-[#0B0D0C]">
                          {product.compatibility.worksWellWith.join(", ")}
                        </p>
                      </div>
                      <div className="p-3 bg-[#EAE5D9] rounded-[3px] border border-[#9E9788] space-y-1">
                        <span className="text-[10px] font-mono-spec text-[#9E382B] font-bold uppercase block">
                          Use Carefully With:
                        </span>
                        <p className="text-[#2D332E]">
                          {product.compatibility.useCarefullyWith.join(", ")}
                        </p>
                      </div>
                      <p className="text-[11px] text-[#2D332E] italic">
                        {product.compatibility.explanation}
                      </p>
                    </div>
                  ) : (
                    <p className="text-[#2D332E]">
                      Universally compatible with all AEGIS barrier care formulations.
                    </p>
                  )}
                </div>
              )}

              {activeTab === "inci" && (
                <div className="space-y-2">
                  <span className="text-[10px] font-mono-spec text-[#2D332E] uppercase block">
                    100% Disclosed INCI List:
                  </span>
                  <p className="text-[11px] font-mono-spec text-[#0B0D0C] bg-[#EAE5D9] p-3 rounded-[3px] border border-[#9E9788] leading-relaxed">
                    {product.fullIngredients}
                  </p>
                </div>
              )}

              {activeTab === "faq" && (
                <div className="space-y-2">
                  {product.faqList.map((faq, i) => (
                    <div
                      key={i}
                      className="space-y-1 border-b border-[#9E9788]/70 pb-2"
                    >
                      <strong className="text-[#0B0D0C] block">{faq.question}</strong>
                      <p className="text-[#2D332E] text-[11px]">{faq.answer}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Reviews Section with Star Filter */}
          <div className="pt-6 border-t border-[#9E9788] space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono-spec text-[#2B3821] font-bold uppercase tracking-widest block">
                  COMMUNITY FEEDBACK
                </span>
                <h4 className="font-serif-editorial text-lg text-[#0B0D0C]">
                  Customer Reviews ({product.reviewCount})
                </h4>
              </div>

              <div className="flex gap-1 text-[10px] font-mono-spec">
                <button
                  type="button"
                  onClick={() => setReviewFilterRating(null)}
                  className={`px-2 py-1 rounded-[2px] border cursor-pointer ${
                    reviewFilterRating === null
                      ? "bg-[#0B0D0C] text-[#F7F5F0] border-[#0B0D0C]"
                      : "border-[#9E9788] text-[#2D332E] hover:text-[#0B0D0C]"
                  }`}
                >
                  All
                </button>
                <button
                  type="button"
                  onClick={() => setReviewFilterRating(5)}
                  className={`px-2 py-1 rounded-[2px] border cursor-pointer ${
                    reviewFilterRating === 5
                      ? "bg-[#0B0D0C] text-[#F7F5F0] border-[#0B0D0C]"
                      : "border-[#9E9788] text-[#2D332E] hover:text-[#0B0D0C]"
                  }`}
                >
                  5★
                </button>
                <button
                  type="button"
                  onClick={() => setReviewFilterRating(4)}
                  className={`px-2 py-1 rounded-[2px] border cursor-pointer ${
                    reviewFilterRating === 4
                      ? "bg-[#0B0D0C] text-[#F7F5F0] border-[#0B0D0C]"
                      : "border-[#9E9788] text-[#2D332E] hover:text-[#0B0D0C]"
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
                  className="p-3 bg-[#EAE5D9] border border-[#9E9788] rounded-[3px] space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-bold text-[#0B0D0C]">{r.author}</span>
                      {r.verifiedBuyer && (
                        <span className="text-[9px] font-mono-spec text-[#2B3821] font-semibold uppercase">
                          ✓ Verified Buyer
                        </span>
                      )}
                      {r.skinType && (
                        <span className="px-1.5 py-0.5 rounded-[2px] bg-[#F7F5F0] border border-[#9E9788] text-[8.5px] font-mono-spec font-bold text-[#2B3821] uppercase">
                          {r.skinType}
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] font-mono-spec text-[#2D332E] tabular-nums">
                      {r.date}
                    </span>
                  </div>

                  <div className="flex text-[#3A4A2E]">
                    {Array.from({ length: r.rating }).map((_, i) => (
                      <Star key={i} className="w-3 h-3 fill-current" />
                    ))}
                  </div>

                  <p className="text-xs font-semibold text-[#0B0D0C]">{r.productName}</p>
                  <p className="text-xs text-[#2D332E] leading-relaxed">{r.comment}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Pairs Well With */}
          {pairedProducts.length > 0 && (
            <div className="pt-4 border-t border-[#9E9788] space-y-2">
              <span className="text-[10px] font-mono-spec text-[#2B3821] font-bold uppercase tracking-wider block">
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
    </div>
  );
};
