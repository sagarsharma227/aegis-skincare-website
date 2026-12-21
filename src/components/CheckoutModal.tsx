import React, { useState, useRef } from 'react';
import { CartItem } from '../types';
import {
  X,
  Check,
  CreditCard,
  Smartphone,
  Building,
  Truck,
  ArrowRight,
  ArrowLeft,
  ExternalLink,
  Mail,
  Sparkles
} from 'lucide-react';
import { AegisMonogram } from './AegisMonogram';
import { useDialogFocus } from '../hooks/useDialogFocus';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onClearCart: () => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  items,
  onClearCart
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const dialogRef = useRef<HTMLDivElement>(null);

  // Form states initialized to empty (strictly no pre-filled personal data)
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: ''
  });

  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'netbanking' | 'cod'>('upi');
  const [orderNumber, setOrderNumber] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useDialogFocus(isOpen, dialogRef, onClose);

  if (!isOpen) return null;

  const subscriptionDiscount = items.reduce((acc, item) => {
    if (item.purchaseType === 'subscription') {
      const discountedUnit = Math.round(item.product.price * 0.85);
      return acc + (item.product.price - discountedUnit) * item.quantity;
    }
    return acc;
  }, 0);
  const rawTotal = items.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const subtotal = rawTotal - subscriptionDiscount;
  const hasSubscribed = items.some((item) => item.purchaseType === 'subscription');
  const shipping = hasSubscribed || subtotal >= 999 ? 0 : 99;
  const total = subtotal + shipping;

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleFillDemoDetails = () => {
    setFormData({
      fullName: 'Demo Reviewer',
      email: 'reviewer@example.com',
      phone: '9999900000',
      address: '42 Sample Boulevard, Studio Block',
      city: 'New Delhi',
      state: 'Delhi',
      pincode: '110001'
    });
    setErrors({});
  };

  const validateStep1 = () => {
    const errs: Record<string, string> = {};
    if (!formData.fullName.trim()) errs.fullName = 'Please enter your full name';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errs.email = 'Please enter a valid email address';
    }
    if (!/^\d{10}$/.test(formData.phone.trim())) {
      errs.phone = 'Please enter a valid 10-digit numeric mobile number';
    }
    if (!formData.address.trim()) errs.address = 'Please enter your street address';
    if (!formData.city.trim()) errs.city = 'Please enter your city';
    if (!/^\d{6}$/.test(formData.pincode.trim())) {
      errs.pincode = 'Please enter a valid 6-digit numeric PIN code';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleProceedToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateStep1()) {
      setStep(2);
    }
  };

  const handleCompleteOrder = () => {
    const randomNum = Math.floor(100000 + Math.random() * 900000);
    const newOrderId = `AEG-${new Date().getFullYear()}-${randomNum}`;
    setOrderNumber(newOrderId);
    setStep(3);
    onClearCart();
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-[#121413]/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        tabIndex={-1}
        aria-label={step === 3 ? 'Interactive Concept Showcase — No Order Placed' : 'Checkout'}
        className="bg-[#F7F5F0] border border-[#9E9788] rounded-[4px] w-full max-w-3xl overflow-hidden shadow-2xl relative my-6 text-left outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 bg-[#EAE5D9] border-b border-[#9E9788] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-[#3A4A2E] text-[#F7F5F0] flex items-center justify-center">
              <AegisMonogram size={16} showWordmark={false} decorative={true} color="#F7F5F0" />
            </div>
            <div>
              <h2 className="font-serif-editorial text-xl font-medium text-[#121413]">
                {step === 3 ? 'Showcase Complete' : 'Checkout'}
              </h2>
              <span className="text-[10px] font-mono-spec text-[#2D332E]">
                {step === 1
                  ? 'STEP 1 OF 3 · SHIPPING DETAILS'
                  : step === 2
                  ? 'STEP 2 OF 3 · PAYMENT SELECTION'
                  : 'STEP 3 OF 3 · CONFIRMATION'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close checkout modal"
            className="p-2 rounded-full hover:bg-[#E2DCD0] text-[#121413] border border-transparent hover:border-[#9E9788] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Indicator Bar */}
        <div className="grid grid-cols-3 border-b border-[#9E9788] text-[10px] font-mono-spec text-center">
          <div
            className={`py-2 ${
              step >= 1 ? 'bg-[#3A4A2E] text-[#F7F5F0] font-bold' : 'bg-[#F7F5F0] text-[#2D332E]'
            }`}
          >
            1. ADDRESS
          </div>
          <div
            className={`py-2 ${
              step >= 2 ? 'bg-[#3A4A2E] text-[#F7F5F0] font-bold' : 'bg-[#F7F5F0] text-[#2D332E]'
            }`}
          >
            2. PAYMENT
          </div>
          <div
            className={`py-2 ${
              step >= 3 ? 'bg-[#3A4A2E] text-[#F7F5F0] font-bold' : 'bg-[#F7F5F0] text-[#2D332E]'
            }`}
          >
            3. CONFIRM
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 sm:p-8 space-y-6">
          {/* STEP 1: Shipping Address Form */}
          {step === 1 && (
            <form onSubmit={handleProceedToPayment} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-serif-editorial text-lg text-[#121413]">
                  Shipping Address &amp; Contact
                </h3>
                <button
                  id="checkout-fill-demo-btn"
                  type="button"
                  onClick={handleFillDemoDetails}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[3px] bg-[#EAE5D9] hover:bg-[#E2DCD0] border border-[#9E9788] hover:border-[#3A4A2E] text-[10.5px] font-mono-spec uppercase font-semibold text-[#121413] transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3 h-3 text-[#3A4A2E]" />
                  <span>Fill Demo Details</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label htmlFor="checkout-full-name" className="text-[11px] font-mono-spec text-[#2D332E] uppercase block">
                    Full Name *
                  </label>
                  <input
                    id="checkout-full-name"
                    type="text"
                    placeholder="e.g. Demo Reviewer"
                    value={formData.fullName}
                    aria-invalid={Boolean(errors.fullName)}
                    aria-describedby={errors.fullName ? 'checkout-full-name-error' : undefined}
                    onChange={(e) => handleInputChange('fullName', e.target.value)}
                    className={`w-full px-3 py-2 bg-[#FAF9F7] border rounded-[3px] text-xs font-mono-spec text-[#0B0D0C] placeholder:text-[#2D332E]/70 focus:outline-hidden focus:border-[#3A4A2E] ${
                      errors.fullName ? 'border-[#9E382B]' : 'border-[#9E9788]'
                    }`}
                  />
                  {errors.fullName && (
                    <p id="checkout-full-name-error" role="alert" className="text-[10px] text-[#9E382B] font-semibold font-mono-spec">
                      {errors.fullName}
                    </p>
                  )}
                </div>

                <div className="space-y-1">
                  <label htmlFor="checkout-email" className="text-[11px] font-mono-spec text-[#2D332E] uppercase block">
                    Email Address *
                  </label>
                  <input
                    id="checkout-email"
                    type="email"
                    placeholder="e.g. reviewer@example.com"
                    value={formData.email}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'checkout-email-error' : undefined}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className={`w-full px-3 py-2 bg-[#FAF9F7] border rounded-[3px] text-xs font-mono-spec text-[#0B0D0C] placeholder:text-[#2D332E]/70 focus:outline-hidden focus:border-[#3A4A2E] ${
                      errors.email ? 'border-[#9E382B]' : 'border-[#9E9788]'
                    }`}
                  />
                  {errors.email && (
                    <p id="checkout-email-error" role="alert" className="text-[10px] text-[#9E382B] font-semibold font-mono-spec">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label htmlFor="checkout-address" className="text-[11px] font-mono-spec text-[#2D332E] uppercase block">
                    Street Address &amp; Apartment *
                  </label>
                  <input
                    id="checkout-address"
                    type="text"
                    placeholder="House / Flat No., Street, Landmark"
                    value={formData.address}
                    aria-invalid={Boolean(errors.address)}
                    aria-describedby={errors.address ? 'checkout-address-error' : undefined}
                    onChange={(e) => handleInputChange('address', e.target.value)}
                    className={`w-full px-3 py-2 bg-[#FAF9F7] border rounded-[3px] text-xs font-mono-spec text-[#0B0D0C] placeholder:text-[#2D332E]/70 focus:outline-hidden focus:border-[#3A4A2E] ${
                      errors.address ? 'border-[#9E382B]' : 'border-[#9E9788]'
                    }`}
                  />
                  {errors.address && (
                    <p id="checkout-address-error" role="alert" className="text-[10px] text-[#9E382B] font-semibold font-mono-spec">
                      {errors.address}
                    </p>
                  )}
                </div>

                <div className="space-y-1">
                  <label htmlFor="checkout-city" className="text-[11px] font-mono-spec text-[#2D332E] uppercase block">
                    City *
                  </label>
                  <input
                    id="checkout-city"
                    type="text"
                    placeholder="e.g. New Delhi"
                    value={formData.city}
                    aria-invalid={Boolean(errors.city)}
                    aria-describedby={errors.city ? 'checkout-city-error' : undefined}
                    onChange={(e) => handleInputChange('city', e.target.value)}
                    className={`w-full px-3 py-2 bg-[#FAF9F7] border rounded-[3px] text-xs font-mono-spec text-[#0B0D0C] placeholder:text-[#2D332E]/70 focus:outline-hidden focus:border-[#3A4A2E] ${
                      errors.city ? 'border-[#9E382B]' : 'border-[#9E9788]'
                    }`}
                  />
                  {errors.city && (
                    <p id="checkout-city-error" role="alert" className="text-[10px] text-[#9E382B] font-semibold font-mono-spec">
                      {errors.city}
                    </p>
                  )}
                </div>

                <div className="space-y-1">
                  <label htmlFor="checkout-pincode" className="text-[11px] font-mono-spec text-[#2D332E] uppercase block">
                    PIN Code *
                  </label>
                  <input
                    id="checkout-pincode"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="6-digit PIN code"
                    value={formData.pincode}
                    aria-invalid={Boolean(errors.pincode)}
                    aria-describedby={errors.pincode ? 'checkout-pincode-error' : undefined}
                    onChange={(e) => handleInputChange('pincode', e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className={`w-full px-3 py-2 bg-[#FAF9F7] border rounded-[3px] text-xs font-mono-spec text-[#0B0D0C] placeholder:text-[#2D332E]/70 focus:outline-hidden focus:border-[#3A4A2E] ${
                      errors.pincode ? 'border-[#9E382B]' : 'border-[#9E9788]'
                    }`}
                  />
                  {errors.pincode && (
                    <p id="checkout-pincode-error" role="alert" className="text-[10px] text-[#9E382B] font-semibold font-mono-spec">
                      {errors.pincode}
                    </p>
                  )}
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label htmlFor="checkout-phone" className="text-[11px] font-mono-spec text-[#2D332E] uppercase block">
                    Mobile Number *
                  </label>
                  <div className="flex gap-2">
                    <span className="px-3 py-2 bg-[#EAE5D9] border border-[#9E9788] rounded-[3px] text-xs font-mono-spec text-[#2D332E]">
                      +91
                    </span>
                    <input
                      id="checkout-phone"
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      placeholder="10-digit number"
                      value={formData.phone}
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={errors.phone ? 'checkout-phone-error' : undefined}
                      onChange={(e) => handleInputChange('phone', e.target.value.replace(/\D/g, '').slice(0, 10))}
                      className={`flex-1 px-3 py-2 bg-[#FAF9F7] border rounded-[3px] text-xs font-mono-spec text-[#0B0D0C] placeholder:text-[#2D332E]/70 focus:outline-hidden focus:border-[#3A4A2E] ${
                        errors.phone ? 'border-[#9E382B]' : 'border-[#9E9788]'
                      }`}
                    />
                  </div>
                  {errors.phone && (
                    <p id="checkout-phone-error" role="alert" className="text-[10px] text-[#9E382B] font-semibold font-mono-spec">
                      {errors.phone}
                    </p>
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-[#9E9788] flex flex-wrap justify-between items-center gap-3">
                <span className="text-xs font-mono-spec text-[#2D332E] tabular-nums">
                  Order Total: <strong className="text-[#121413]">₹{total.toLocaleString('en-IN')}</strong>
                </span>
                <button
                  type="submit"
                  className="btn-liquid-olive px-6 py-3 bg-[#3A4A2E] text-[#F7F5F0] font-mono-spec text-xs uppercase tracking-wider font-semibold rounded-[3px] flex items-center gap-2 cursor-pointer"
                >
                  <span>Continue to Payment</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}

          {/* STEP 2: Payment Method (Zero live card, CVV, or UPI inputs) */}
          {step === 2 && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="font-serif-editorial text-lg text-[#121413]">
                  Select Payment Method
                </h3>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-xs font-mono-spec text-[#2D332E] hover:text-[#121413] flex items-center gap-1 cursor-pointer"
                >
                  <ArrowLeft className="w-3 h-3" />
                  <span>Edit Address</span>
                </button>
              </div>

              {/* Payment Tabs */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('upi')}
                  className={`p-3 rounded-[3px] border text-xs font-mono-spec flex flex-col items-center gap-2 transition-colors cursor-pointer ${
                    paymentMethod === 'upi'
                      ? 'bg-[#3A4A2E] text-[#F7F5F0] border-[#3A4A2E] font-semibold'
                      : 'bg-[#EAE5D9] text-[#121413] border-[#9E9788] hover:border-[#3A4A2E]'
                  }`}
                >
                  <Smartphone className="w-4 h-4" />
                  <span>UPI / QR</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={`p-3 rounded-[3px] border text-xs font-mono-spec flex flex-col items-center gap-2 transition-colors cursor-pointer ${
                    paymentMethod === 'card'
                      ? 'bg-[#3A4A2E] text-[#F7F5F0] border-[#3A4A2E] font-semibold'
                      : 'bg-[#EAE5D9] text-[#121413] border-[#9E9788] hover:border-[#3A4A2E]'
                  }`}
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Card</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('netbanking')}
                  className={`p-3 rounded-[3px] border text-xs font-mono-spec flex flex-col items-center gap-2 transition-colors cursor-pointer ${
                    paymentMethod === 'netbanking'
                      ? 'bg-[#3A4A2E] text-[#F7F5F0] border-[#3A4A2E] font-semibold'
                      : 'bg-[#EAE5D9] text-[#121413] border-[#9E9788] hover:border-[#3A4A2E]'
                  }`}
                >
                  <Building className="w-4 h-4" />
                  <span>Net Banking</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('cod')}
                  className={`p-3 rounded-[3px] border text-xs font-mono-spec flex flex-col items-center gap-2 transition-colors cursor-pointer ${
                    paymentMethod === 'cod'
                      ? 'bg-[#3A4A2E] text-[#F7F5F0] border-[#3A4A2E] font-semibold'
                      : 'bg-[#EAE5D9] text-[#121413] border-[#9E9788] hover:border-[#3A4A2E]'
                  }`}
                >
                  <Truck className="w-4 h-4" />
                  <span>COD</span>
                </button>
              </div>

              {/* Safe Non-Sensitive Payment Summary Card */}
              <div className="p-5 bg-[#EAE5D9] border border-[#9E9788] rounded-[4px] space-y-2.5 text-xs">
                <p className="text-[10px] font-mono-spec text-[#3A4A2E] font-bold uppercase tracking-wider">
                  No Financial Credentials Required
                </p>
                <p className="text-[#2D332E] leading-relaxed">
                  {paymentMethod === 'cod'
                    ? `Cash on Delivery is selected for ${formData.city || 'your destination'}. Clicking Confirm Order will complete this interactive preview without creating a shipment.`
                    : `Online payment (${paymentMethod.toUpperCase()}) is simulated in this concept storefront—no card numbers, CVV, bank logins, or UPI handles are collected or charged.`}
                </p>
              </div>

              {/* Order Summary Line */}
              <div className="p-4 bg-[#EAE5D9] rounded-[3px] border border-[#9E9788] flex justify-between items-center text-xs font-mono-spec tabular-nums">
                <span>Order Total:</span>
                <span className="text-base font-bold text-[#121413]">₹{total.toLocaleString('en-IN')}</span>
              </div>

              {/* Confirm Order Action */}
              <button
                id="checkout-pay-btn"
                type="button"
                onClick={handleCompleteOrder}
                className="btn-liquid-olive w-full py-4 bg-[#3A4A2E] text-[#F7F5F0] font-mono-spec text-xs uppercase tracking-widest font-semibold rounded-[3px] shadow-sm cursor-pointer tabular-nums"
              >
                Confirm Order · ₹{total.toLocaleString('en-IN')}
              </button>
            </div>
          )}

          {/* STEP 3: Safe Final Checkout Reveal */}
          {step === 3 && (
            <div className="py-6 sm:py-8 text-center space-y-6">
              <div className="w-14 h-14 rounded-full bg-[#3A4A2E] text-[#F7F5F0] flex items-center justify-center mx-auto shadow-md">
                <Check className="w-7 h-7" />
              </div>

              <div className="space-y-2.5 max-w-lg mx-auto">
                <span className="text-[10px] font-mono-spec text-[#3A4A2E] font-bold uppercase tracking-widest block">
                  DEMO REFERENCE · {orderNumber}
                </span>
                <h3 className="text-2xl sm:text-3xl font-serif-editorial font-medium text-[#121413] leading-snug">
                  Interactive Concept Showcase — No Order Placed
                </h3>
                <p className="text-sm text-[#2D332E] leading-relaxed">
                  No payment was charged and no order was created—this is a concept website project built by{' '}
                  <strong className="text-[#121413] font-semibold">Sagar Sharma</strong>.
                </p>
              </div>

              <div className="max-w-md mx-auto p-4 bg-[#EAE5D9] border border-[#9E9788] rounded-[3px] text-xs font-mono-spec text-[#2D332E] space-y-2 text-left">
                <div className="flex justify-between border-b border-[#9E9788]/60 pb-1.5">
                  <span>SELECTED METHOD:</span>
                  <span className="text-[#121413] font-semibold uppercase">{paymentMethod}</span>
                </div>
                <div className="flex justify-between border-b border-[#9E9788]/60 pb-1.5">
                  <span>DESTINATION:</span>
                  <span className="text-[#121413] font-semibold">
                    {formData.city || 'Demo City'} ({formData.pincode || '110001'})
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>AMOUNT CHARGED:</span>
                  <span className="text-[#3A4A2E] font-semibold">₹0 (Showcase Only)</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <a
                  id="checkout-github-link"
                  href="https://github.com/sagarsharma227/aegis-skincare-website"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#EAE5D9] hover:bg-[#E2DCD0] border border-[#9E9788] hover:border-[#3A4A2E] text-[#121413] rounded-[3px] text-xs font-mono-spec uppercase tracking-wider font-semibold transition-colors"
                >
                  <span>GitHub Repository</span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#3A4A2E]" />
                </a>
                <a
                  id="checkout-feedback-link"
                  href="mailto:sagarsharma227.india@gmail.com?subject=AEGIS%20MEN%20Feedback"
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#EAE5D9] hover:bg-[#E2DCD0] border border-[#9E9788] hover:border-[#3A4A2E] text-[#121413] rounded-[3px] text-xs font-mono-spec font-semibold transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 text-[#3A4A2E]" />
                  <span>sagarsharma227.india@gmail.com</span>
                </a>
              </div>

              <button
                id="checkout-finish-btn"
                type="button"
                onClick={onClose}
                className="btn-liquid-olive px-8 py-3.5 bg-[#3A4A2E] text-[#F7F5F0] font-mono-spec text-xs uppercase tracking-widest font-semibold rounded-[3px] cursor-pointer"
              >
                Return to Storefront
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
