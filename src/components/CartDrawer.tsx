import React, { useState, useEffect, useMemo } from 'react';
import { CartItem, NavView, Product, PurchaseType, DeliveryFrequency } from '../types';
import { PRODUCTS } from '../data/products';
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  ArrowRight,
  ShieldCheck,
  RefreshCw,
  Sparkles
} from 'lucide-react';
import { ProductPackagingView } from './ProductPackagingView';
import {
  DELIVERY_FREQUENCIES,
  SUBSCRIPTION_DISCOUNT_PERCENT,
  calculateCartTotals,
  getCartItemUnitPrice,
  hasSubscriptionItems
} from '../utils/subscription';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (productId: string, delta: number, purchaseType?: PurchaseType) => void;
  onRemoveItem: (productId: string, purchaseType?: PurchaseType) => void;
  onUpdateSubscription: (
    productId: string,
    currentPurchaseType: PurchaseType,
    nextPurchaseType: PurchaseType,
    nextFrequency: DeliveryFrequency
  ) => void;
  onOpenCheckout: () => void;
  setCurrentView: (view: NavView) => void;
  onAddToCart?: (product: Product) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onUpdateSubscription,
  onOpenCheckout,
  setCurrentView,
  onAddToCart
}) => {
  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<{ code: string; discountPercent: number } | null>(
    null
  );
  const [promoError, setPromoError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const freeShippingThreshold = 999;
  const totals = calculateCartTotals(
    items,
    appliedPromo?.discountPercent || 0,
    freeShippingThreshold
  );
  const hasSubscribedItem = hasSubscriptionItems(items);
  const freeShippingProgress = totals.qualifiesFreeExpress
    ? 100
    : Math.min(100, Math.round((totals.subtotalAfterSubscriptions / freeShippingThreshold) * 100));
  const amountToFreeShipping = totals.qualifiesFreeExpress
    ? 0
    : Math.max(0, freeShippingThreshold - totals.subtotalAfterSubscriptions);

  const routineUpsells = useMemo(() => {
    if (items.length === 0) return [];
    const cartIds = new Set(items.map((item) => item.product.id));
    const cartCategories = new Set(items.map((item) => item.product.category));
    const hasCompleteBundle = items.some((item) => item.product.category === 'bundles');

    const candidateOrder: { id: string; priorityCategory: Product['category'] }[] = [
      { id: 'aegis-shield-matte', priorityCategory: 'spf' },
      { id: 'aegis-clear', priorityCategory: 'serums' },
      { id: 'aegis-purify', priorityCategory: 'cleansers' },
      { id: 'aegis-hydra', priorityCategory: 'moisturizers' }
    ];

    const picked: Product[] = [];
    for (const candidate of candidateOrder) {
      if (picked.length >= 2) break;
      if (cartIds.has(candidate.id)) continue;
      if (!hasCompleteBundle && cartCategories.has(candidate.priorityCategory)) continue;
      const product = PRODUCTS.find((p) => p.id === candidate.id);
      if (product) picked.push(product);
    }

    if (picked.length < 2) {
      for (const fallbackId of ['aegis-eye', 'aegis-after', 'aegis-wash']) {
        if (picked.length >= 2) break;
        if (cartIds.has(fallbackId) || picked.some((p) => p.id === fallbackId)) continue;
        const product = PRODUCTS.find((p) => p.id === fallbackId);
        if (product) picked.push(product);
      }
    }

    return picked;
  }, [items]);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    setPromoError(null);
    const cleanCode = promoCode.trim().toUpperCase();

    if (cleanCode === 'AEGIS10') {
      setAppliedPromo({ code: 'AEGIS10', discountPercent: 10 });
      setPromoCode('');
    } else if (cleanCode === 'WELCOME15') {
      setAppliedPromo({ code: 'WELCOME15', discountPercent: 15 });
      setPromoCode('');
    } else if (!cleanCode) {
      setPromoError('Please enter a valid coupon code.');
    } else {
      setPromoError('Code is invalid or has expired.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden bg-[#121413]/75 backdrop-blur-xs flex justify-end"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Shopping Bag"
        className="bg-[#F7F5F0] border-l border-[#9E9788] w-full max-w-md h-full flex flex-col justify-between shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="p-6 border-b border-[#9E9788] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-[#3A4A2E]" />
            <h2 className="font-serif-editorial text-xl font-medium text-[#0B0D0C] tabular-nums">
              Your Shopping Bag ({items.reduce((acc, i) => acc + i.quantity, 0)})
            </h2>
          </div>
          <button
            id="cart-drawer-close-btn"
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-[#EAE5D9] text-[#0B0D0C] border border-transparent hover:border-[#9E9788] transition-colors cursor-pointer"
            aria-label="Close shopping bag"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Progress Indicator */}
        <div className="px-6 py-3 bg-[#EAE5D9] border-b border-[#9E9788] text-left space-y-1.5">
          <div className="flex justify-between text-[11px] font-mono-spec text-[#0B0D0C] tabular-nums">
            {hasSubscribedItem ? (
              <span className="text-[#3A4A2E] font-bold">
                ✓ FREE EXPRESS SHIPPING UNLOCKED (SUBSCRIBE &amp; SAVE)
              </span>
            ) : amountToFreeShipping === 0 ? (
              <span className="text-[#3A4A2E] font-bold">✓ YOU HAVE QUALIFIED FOR FREE SHIPPING</span>
            ) : (
              <span>
                Add <strong className="text-[#0B0D0C]">₹{amountToFreeShipping}</strong> more for Free Delivery
              </span>
            )}
            <span className="text-[#2D332E]">{freeShippingProgress}%</span>
          </div>
          <div className="w-full h-1.5 bg-[#D6D1C6] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#3A4A2E] transition-all duration-200"
              style={{ width: `${freeShippingProgress}%` }}
            />
          </div>
        </div>

        {/* Cart Items List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 text-left">
          {items.length === 0 ? (
            <div className="py-20 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-[#EAE5D9] border border-[#9E9788] flex items-center justify-center mx-auto text-[#2D332E]">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="font-serif-editorial text-lg text-[#0B0D0C]">
                  Your bag is currently empty
                </h3>
                <p className="text-xs text-[#2D332E] max-w-xs mx-auto">
                  Discover our evidence-informed skincare protocols designed for everyday defense.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  setCurrentView('shop');
                }}
                className="btn-liquid-olive px-6 py-2.5 bg-[#3A4A2E] text-[#F7F5F0] text-xs font-mono-spec uppercase tracking-wider rounded-[3px] cursor-pointer"
              >
                Explore Formulations
              </button>
            </div>
          ) : (
            <>
              {items.map((item, idx) => {
                const currentPurchaseType: PurchaseType = item.purchaseType || 'one-time';
                const isSubscribed = currentPurchaseType === 'subscription';
                const frequency: DeliveryFrequency = item.deliveryFrequency || 30;
                const unitPrice = getCartItemUnitPrice(item);

                return (
                  <div
                    key={`${item.product.id}-${currentPurchaseType}-${idx}`}
                    className="p-4 bg-[#EAE5D9] border border-[#9E9788] rounded-[4px] space-y-3"
                  >
                    <div className="flex gap-4 items-center justify-between">
                      <div className="w-16 h-16 shrink-0 rounded-[2px] overflow-hidden border border-[#9E9788]">
                        <ProductPackagingView product={item.product} size="xs" />
                      </div>

                      <div className="flex-1 min-w-0 space-y-1">
                        <span className="text-[9px] font-mono-spec text-[#3A4A2E] uppercase font-bold block">
                          {item.product.stepNumber}
                        </span>
                        <h4 className="text-xs font-bold text-[#0B0D0C] truncate font-serif-editorial">
                          {item.product.name}
                        </h4>
                        <div className="flex items-baseline gap-2 text-xs font-mono-spec font-semibold text-[#0B0D0C] tabular-nums">
                          <span>₹{unitPrice.toLocaleString('en-IN')}</span>
                          {isSubscribed && (
                            <span className="text-[10px] text-[#2D332E] line-through font-normal">
                              ₹{item.product.price.toLocaleString('en-IN')}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2 pt-1">
                          <div className="flex items-center border border-[#9E9788] rounded-[2px] bg-[#F7F5F0]">
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(item.product.id, -1, currentPurchaseType)}
                              className="px-2 py-0.5 text-xs text-[#0B0D0C] hover:bg-[#EAE5D9] cursor-pointer"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2 text-[11px] font-mono-spec font-semibold text-[#0B0D0C] tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(item.product.id, 1, currentPurchaseType)}
                              className="px-2 py-0.5 text-xs text-[#0B0D0C] hover:bg-[#EAE5D9] cursor-pointer"
                              aria-label="Increase quantity"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.product.id, currentPurchaseType)}
                            className="text-[#2D332E] hover:text-[#993B2F] p-1 cursor-pointer"
                            title="Remove item"
                            aria-label={`Remove ${item.product.name}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="text-right font-mono-spec text-xs font-bold text-[#0B0D0C] shrink-0 tabular-nums">
                        ₹{(unitPrice * item.quantity).toLocaleString('en-IN')}
                      </div>
                    </div>

                    {/* Per-Item Subscribe & Save Toggle inside Bag */}
                    <div className="pt-2.5 border-t border-[#9E9788]/70 space-y-2">
                      <div className="grid grid-cols-2 gap-1.5 text-[10px] font-mono-spec">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateSubscription(item.product.id, currentPurchaseType, 'one-time', frequency)
                          }
                          className={`px-2 py-1.5 rounded-[2px] font-semibold transition-colors cursor-pointer ${
                            !isSubscribed
                              ? 'bg-[#F7F5F0] text-[#0B0D0C] border border-[#0B0D0C]/40 shadow-2xs'
                              : 'bg-transparent text-[#2D332E] border border-[#9E9788] hover:text-[#0B0D0C]'
                          }`}
                        >
                          One-Time Purchase
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateSubscription(item.product.id, currentPurchaseType, 'subscription', frequency)
                          }
                          className={`px-2 py-1.5 rounded-[2px] font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1 ${
                            isSubscribed
                              ? 'bg-[#181A19] text-[#F7F5F0] border border-[#3A4A2E]'
                              : 'bg-[#F7F5F0] text-[#3A4A2E] border border-[#9E9788] hover:border-[#3A4A2E]'
                          }`}
                        >
                          <RefreshCw className="w-2.5 h-2.5 text-[#9CAF88]" />
                          <span>Subscribe ({SUBSCRIPTION_DISCOUNT_PERCENT}% Off)</span>
                        </button>
                      </div>

                      {isSubscribed && (
                        <div className="flex items-center justify-between gap-2 text-[10px] font-mono-spec bg-[#F7F5F0] border border-[#9E9788] rounded-[2px] px-2.5 py-1.5">
                          <span className="text-[#3A4A2E] font-semibold">
                            Auto-Replenish · Free Express
                          </span>
                          <select
                            aria-label={`Replenishment cadence for ${item.product.name}`}
                            value={frequency}
                            onChange={(e) =>
                              onUpdateSubscription(
                                item.product.id,
                                currentPurchaseType,
                                'subscription',
                                Number(e.target.value) as DeliveryFrequency
                              )
                            }
                            className="bg-[#EAE5D9] border border-[#9E9788] rounded-[2px] px-2 py-0.5 text-[10px] font-mono-spec text-[#0B0D0C] focus:outline-hidden focus:border-[#3A4A2E] cursor-pointer"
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
                  </div>
                );
              })}

              {/* Smart Complete Your 3-Step Routine Upsell */}
              {onAddToCart && routineUpsells.length > 0 && (
                <div className="pt-2 space-y-2.5">
                  <div className="flex items-center justify-between text-[10px] font-mono-spec uppercase tracking-wider text-[#2B3821] font-bold">
                    <span className="inline-flex items-center gap-1.5">
                      <Sparkles className="w-3 h-3" />
                      <span>Complete Your 3-Step Routine</span>
                    </span>
                    {amountToFreeShipping > 0 && (
                      <span className="text-[#2D332E]">Helps unlock free shipping</span>
                    )}
                  </div>
                  <div className="space-y-2">
                    {routineUpsells.map((upsell) => (
                      <div
                        key={upsell.id}
                        className="p-2.5 bg-[#EAE5D9]/75 border border-[#9E9788] rounded-[3px] flex items-center gap-3"
                      >
                        <div className="w-11 h-11 shrink-0 rounded-[2px] overflow-hidden border border-[#9E9788]">
                          <ProductPackagingView product={upsell} size="xs" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <span className="block text-[9px] font-mono-spec uppercase text-[#3A4A2E] font-bold">
                            {upsell.stepNumber}
                          </span>
                          <p className="text-xs font-serif-editorial font-medium text-[#0B0D0C] truncate">
                            {upsell.name}
                          </p>
                          <p className="text-[10px] text-[#2D332E] truncate">{upsell.formulaSpec}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onAddToCart(upsell)}
                          className="shrink-0 px-2.5 py-1.5 bg-[#3A4A2E] hover:bg-[#2B3821] text-[#F7F5F0] rounded-[2px] text-[10px] font-mono-spec uppercase font-semibold tracking-wider cursor-pointer transition-colors tabular-nums"
                        >
                          + Add · ₹{upsell.price}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Bottom Checkout Summary */}
        {items.length > 0 && (
          <div className="p-6 bg-[#EAE5D9] border-t border-[#9E9788] space-y-4 text-left">
            {/* Promo Code Box */}
            <form onSubmit={handleApplyPromo} className="space-y-1">
              <div className="flex gap-2">
                <input
                  type="text"
                  aria-label="Promo code"
                  placeholder="Promo Code (try AEGIS10)"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  className="flex-1 px-3 py-1.5 bg-[#F7F5F0] border border-[#9E9788] rounded-[3px] text-xs font-mono-spec text-[#0B0D0C] placeholder:text-[#383E39] uppercase focus:outline-hidden focus:border-[#3A4A2E]"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-[#181A19] hover:bg-[#3A4A2E] text-[#F7F5F0] text-xs font-mono-spec uppercase rounded-[3px] cursor-pointer transition-colors"
                >
                  Apply
                </button>
              </div>
              {promoError && (
                <p className="text-[10px] font-mono-spec text-[#993B2F]">{promoError}</p>
              )}
              {appliedPromo && (
                <p className="text-[10px] font-mono-spec text-[#3A4A2E] font-semibold">
                  ✓ Promo &apos;{appliedPromo.code}&apos; applied ({appliedPromo.discountPercent}% OFF)
                </p>
              )}
            </form>

            {/* Calculations */}
            <div className="space-y-1.5 text-xs font-mono-spec text-[#2D332E] pt-2 border-t border-[#9E9788]/70 tabular-nums">
              <div className="flex justify-between">
                <span>ITEMS SUBTOTAL</span>
                <span className="text-[#0B0D0C] font-semibold">₹{totals.baseTotal.toLocaleString('en-IN')}</span>
              </div>
              {totals.subscriptionDiscount > 0 && (
                <div className="flex justify-between text-[#3A4A2E] font-semibold">
                  <span>SUBSCRIBE &amp; SAVE ({SUBSCRIPTION_DISCOUNT_PERCENT}% OFF)</span>
                  <span>- ₹{totals.subscriptionDiscount.toLocaleString('en-IN')}</span>
                </div>
              )}
              {appliedPromo && (
                <div className="flex justify-between text-[#3A4A2E] font-semibold">
                  <span>PROMO ({appliedPromo.code})</span>
                  <span>- ₹{totals.promoDiscount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>
                  {hasSubscribedItem ? 'EXPRESS DELIVERY (SUBSCRIPTION)' : 'ESTIMATED DELIVERY'}
                </span>
                <span className={totals.shipping === 0 ? 'text-[#3A4A2E] font-semibold' : 'text-[#0B0D0C]'}>
                  {totals.shipping === 0 ? (hasSubscribedItem ? 'FREE EXPRESS' : 'FREE') : `₹${totals.shipping}`}
                </span>
              </div>
              <div className="flex justify-between text-sm font-bold text-[#0B0D0C] pt-2 border-t border-[#9E9788]">
                <span>{hasSubscribedItem ? 'ORDER TOTAL (AUTO-REPLENISH)' : 'TOTAL'}</span>
                <span>₹{totals.total.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Checkout Action */}
            <button
              id="cart-drawer-checkout-btn"
              type="button"
              onClick={() => {
                onClose();
                onOpenCheckout();
              }}
              className="btn-liquid-olive w-full py-3.5 bg-[#3A4A2E] text-[#F7F5F0] font-mono-spec text-xs uppercase tracking-widest font-semibold rounded-[3px] flex items-center justify-center gap-2 shadow-xs cursor-pointer tabular-nums"
            >
              <span>PROCEED TO CHECKOUT · ₹{totals.total.toLocaleString('en-IN')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="flex items-center justify-center gap-2 text-[10px] font-mono-spec text-[#2D332E]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#3A4A2E]" />
              <span>100% Secure Encrypted Indian Checkout</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
