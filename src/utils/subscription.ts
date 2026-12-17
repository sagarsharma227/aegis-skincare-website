import { CartItem, DeliveryFrequency } from '../types';

export const SUBSCRIPTION_DISCOUNT_PERCENT = 15;
export const DELIVERY_FREQUENCIES: DeliveryFrequency[] = [30, 45, 60];

export function getSubscriptionPrice(basePrice: number): number {
  return Math.round(basePrice * (1 - SUBSCRIPTION_DISCOUNT_PERCENT / 100));
}

export function getCartItemUnitPrice(item: CartItem): number {
  if (item.purchaseType === 'subscription') {
    return getSubscriptionPrice(item.product.price);
  }
  return item.product.price;
}

export function hasSubscriptionItems(items: CartItem[]): boolean {
  return items.some((item) => item.purchaseType === 'subscription');
}

export function calculateCartTotals(
  items: CartItem[],
  promoDiscountPercent = 0,
  freeShippingThreshold = 999
) {
  const baseTotal = items.reduce(
    (acc, item) => acc + item.product.price * item.quantity,
    0
  );
  const subscriptionDiscount = items.reduce((acc, item) => {
    if (item.purchaseType === 'subscription') {
      const unitSavings = item.product.price - getSubscriptionPrice(item.product.price);
      return acc + unitSavings * item.quantity;
    }
    return acc;
  }, 0);

  const subtotalAfterSubscriptions = baseTotal - subscriptionDiscount;
  const promoDiscount =
    promoDiscountPercent > 0
      ? Math.round((subtotalAfterSubscriptions * promoDiscountPercent) / 100)
      : 0;
  const subtotal = Math.max(0, subtotalAfterSubscriptions - promoDiscount);

  const qualifiesFreeExpress =
    hasSubscriptionItems(items) || subtotalAfterSubscriptions >= freeShippingThreshold;
  const shipping = subtotal === 0 || qualifiesFreeExpress ? 0 : 99;
  const total = subtotal + shipping;

  return {
    baseTotal,
    subscriptionDiscount,
    subtotalAfterSubscriptions,
    promoDiscount,
    subtotal,
    shipping,
    total,
    qualifiesFreeExpress
  };
}
