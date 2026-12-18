import React, { useState, useEffect } from 'react';
import { CartItem } from '../types';
import {
  X,
  Check,
  CreditCard,
  Smartphone,
  Building,
  Truck,
  ArrowRight,
  ArrowLeft
} from 'lucide-react';
import { AegisMonogram } from './AegisMonogram';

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
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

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
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [orderNumber, setOrderNumber] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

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

  const validateStep1 = () => {
    const errs: Record<string, string> = {};
    if (!formData.fullName.trim()) errs.fullName = 'Please enter your full name';
    if (!formData.email.trim() || !formData.email.includes('@')) errs.email = 'Please enter a valid email';
    if (!formData.phone.trim() || formData.phone.length < 10) errs.phone = 'Please enter a 10-digit mobile number';
    if (!formData.address.trim()) errs.address = 'Please enter your street address';
    if (!formData.city.trim()) errs.city = 'Please enter your city';
    if (!formData.pincode.trim() || formData.pincode.length !== 6) errs.pincode = 'Please enter a 6-digit PIN code';

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleProceedToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateStep1()) {
      setStep(3); // Direct to payment method
    }
  };

  const handleCompleteOrder = () => {
    // Generate authentic order ID
    const randomNum = Math.floor(100000 + Math.random() * 900000);
    const newOrderId = `AEG-${new Date().getFullYear()}-${randomNum}`;
    setOrderNumber(newOrderId);
    setStep(4);
    onClearCart();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#121413]/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Order Summary Preview"
        className="bg-[#F7F5F0] border border-[#9E9788] rounded-[4px] w-full max-w-3xl overflow-hidden shadow-2xl relative my-6 text-left"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 bg-[#EAE5D9] border-b border-[#9E9788] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-[#3A4A2E] text-[#F7F5F0] flex items-center justify-center">
              <AegisMonogram size={16} showWordmark={false} color="#F7F5F0" />
            </div>
            <div>
              <h2 className="font-serif-editorial text-xl font-medium text-[#121413]">
                Order Summary Preview
              </h2>
              <span className="text-[10px] font-mono-spec text-[#2D332E]">
                STEP {step} OF 4 · PREVIEW MODE (NO LIVE PAYMENT CHARGE)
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
        <div className="grid grid-cols-4 border-b border-[#9E9788] text-[10px] font-mono-spec text-center">
          <div className={`py-2 ${step >= 1 ? 'bg-[#3A4A2E] text-[#F7F5F0] font-bold' : 'bg-[#F7F5F0] text-[#2D332E]'}`}>
            1. ADDRESS
          </div>
          <div className={`py-2 ${step >= 2 ? 'bg-[#3A4A2E] text-[#F7F5F0] font-bold' : 'bg-[#F7F5F0] text-[#2D332E]'}`}>
            2. DELIVERY
          </div>
          <div className={`py-2 ${step >= 3 ? 'bg-[#3A4A2E] text-[#F7F5F0] font-bold' : 'bg-[#F7F5F0] text-[#2D332E]'}`}>
            3. PAYMENT
          </div>
          <div className={`py-2 ${step >= 4 ? 'bg-[#3A4A2E] text-[#F7F5F0] font-bold' : 'bg-[#F7F5F0] text-[#2D332E]'}`}>
            4. CONFIRM
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 sm:p-8 space-y-6">
          {/* STEP 1: Shipping Address Form */}
          {step === 1 && (
            <form onSubmit={handleProceedToPayment} className="space-y-4">
              <h3 className="font-serif-editorial text-lg text-[#1A1C1B]">
                1. Shipping Address & Contact
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label htmlFor="checkout-full-name" className="text-[11px] font-mono-spec text-[#2D332E] uppercase block">
                    Full Name *
                  </label>
                  <input
                    id="checkout-full-name"
                    type="text"
                    placeholder="e.g. Rahul Sharma"
                    value={formData.fullName}
                    onChange={(e) => handleInputChange('fullName', e.target.value)}
                    className="w-full px-3 py-2 bg-[#FAF9F7] border border-[#9E9788] rounded-[3px] text-xs font-mono-spec text-[#0B0D0C] placeholder:text-[#383E39] focus:outline-hidden focus:border-[#3A4A2E]"
                  />
                  {errors.fullName && <p className="text-[10px] text-[#9E382B] font-mono-spec">{errors.fullName}</p>}
                </div>

                <div className="space-y-1">
                  <label htmlFor="checkout-email" className="text-[11px] font-mono-spec text-[#2D332E] uppercase block">
                    Email Address *
                  </label>
                  <input
                    id="checkout-email"
                    type="email"
                    placeholder="e.g. rahul@example.com"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className="w-full px-3 py-2 bg-[#FAF9F7] border border-[#9E9788] rounded-[3px] text-xs font-mono-spec text-[#0B0D0C] placeholder:text-[#383E39] focus:outline-hidden focus:border-[#3A4A2E]"
                  />
                  {errors.email && <p className="text-[10px] text-[#9E382B] font-mono-spec">{errors.email}</p>}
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
                    onChange={(e) => handleInputChange('address', e.target.value)}
                    className="w-full px-3 py-2 bg-[#FAF9F7] border border-[#9E9788] rounded-[3px] text-xs font-mono-spec text-[#0B0D0C] placeholder:text-[#383E39] focus:outline-hidden focus:border-[#3A4A2E]"
                  />
                  {errors.address && <p className="text-[10px] text-[#9E382B] font-mono-spec">{errors.address}</p>}
                </div>

                <div className="space-y-1">
                  <label htmlFor="checkout-city" className="text-[11px] font-mono-spec text-[#2D332E] uppercase block">
                    City *
                  </label>
                  <input
                    id="checkout-city"
                    type="text"
                    placeholder="e.g. Bengaluru"
                    value={formData.city}
                    onChange={(e) => handleInputChange('city', e.target.value)}
                    className="w-full px-3 py-2 bg-[#FAF9F7] border border-[#9E9788] rounded-[3px] text-xs font-mono-spec text-[#0B0D0C] placeholder:text-[#383E39] focus:outline-hidden focus:border-[#3A4A2E]"
                  />
                  {errors.city && <p className="text-[10px] text-[#9E382B] font-mono-spec">{errors.city}</p>}
                </div>

                <div className="space-y-1">
                  <label htmlFor="checkout-pincode" className="text-[11px] font-mono-spec text-[#2D332E] uppercase block">
                    PIN Code *
                  </label>
                  <input
                    id="checkout-pincode"
                    type="text"
                    maxLength={6}
                    placeholder="6-digit PIN code"
                    value={formData.pincode}
                    onChange={(e) => handleInputChange('pincode', e.target.value)}
                    className="w-full px-3 py-2 bg-[#FAF9F7] border border-[#9E9788] rounded-[3px] text-xs font-mono-spec text-[#0B0D0C] placeholder:text-[#383E39] focus:outline-hidden focus:border-[#3A4A2E]"
                  />
                  {errors.pincode && <p className="text-[10px] text-[#9E382B] font-mono-spec">{errors.pincode}</p>}
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label htmlFor="checkout-phone" className="text-[11px] font-mono-spec text-[#2D332E] uppercase block">
                    Mobile Number (for order updates) *
                  </label>
                  <div className="flex gap-2">
                    <span className="px-3 py-2 bg-[#EAE5D9] border border-[#9E9788] rounded-[3px] text-xs font-mono-spec text-[#2D332E]">
                      +91
                    </span>
                    <input
                      id="checkout-phone"
                      type="tel"
                      maxLength={10}
                      placeholder="10-digit number"
                      value={formData.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      className="flex-1 px-3 py-2 bg-[#FAF9F7] border border-[#9E9788] rounded-[3px] text-xs font-mono-spec text-[#0B0D0C] placeholder:text-[#383E39] focus:outline-hidden focus:border-[#3A4A2E]"
                    />
                  </div>
                  {errors.phone && <p className="text-[10px] text-[#9E382B] font-mono-spec">{errors.phone}</p>}
                </div>
              </div>

              <div className="pt-4 border-t border-[#9E9788] flex justify-between items-center">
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

          {/* STEP 3: Payment Method */}
          {step === 3 && (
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
                  className={`p-3 rounded-[3px] border text-xs font-mono-spec flex flex-col items-center gap-2 transition-all cursor-pointer ${
                    paymentMethod === 'upi'
                      ? 'bg-[#3A4A2E] text-[#F7F5F0] border-[#3A4A2E] font-semibold'
                      : 'bg-[#EAE5D9] text-[#121413] border-[#9E9788]'
                  }`}
                >
                  <Smartphone className="w-4 h-4" />
                  <span>UPI / QR</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={`p-3 rounded-[3px] border text-xs font-mono-spec flex flex-col items-center gap-2 transition-all cursor-pointer ${
                    paymentMethod === 'card'
                      ? 'bg-[#3A4A2E] text-[#F7F5F0] border-[#3A4A2E] font-semibold'
                      : 'bg-[#EAE5D9] text-[#121413] border-[#9E9788]'
                  }`}
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Cards</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('netbanking')}
                  className={`p-3 rounded-[3px] border text-xs font-mono-spec flex flex-col items-center gap-2 transition-all cursor-pointer ${
                    paymentMethod === 'netbanking'
                      ? 'bg-[#3A4A2E] text-[#F7F5F0] border-[#3A4A2E] font-semibold'
                      : 'bg-[#EAE5D9] text-[#121413] border-[#9E9788]'
                  }`}
                >
                  <Building className="w-4 h-4" />
                  <span>Net Banking</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('cod')}
                  className={`p-3 rounded-[3px] border text-xs font-mono-spec flex flex-col items-center gap-2 transition-all cursor-pointer ${
                    paymentMethod === 'cod'
                      ? 'bg-[#3A4A2E] text-[#F7F5F0] border-[#3A4A2E] font-semibold'
                      : 'bg-[#EAE5D9] text-[#121413] border-[#9E9788]'
                  }`}
                >
                  <Truck className="w-4 h-4" />
                  <span>COD</span>
                </button>
              </div>

              {/* Dynamic Payment Input Form */}
              <div className="p-5 bg-[#EAE5D9] border border-[#9E9788] rounded-[4px] space-y-4">
                <p className="text-[10px] font-mono-spec text-[#3A4A2E] font-bold uppercase tracking-wider">
                  Storefront Preview Notice · No card, bank, or UPI transaction will be charged in this preview.
                </p>

                {paymentMethod === 'upi' && (
                  <div className="space-y-3">
                    <label htmlFor="checkout-upi-id" className="text-[11px] font-mono-spec text-[#2D332E] uppercase block">
                      Preview UPI Handle (Optional)
                    </label>
                    <input
                      id="checkout-upi-id"
                      type="text"
                      placeholder="e.g. name@upi"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      className="w-full px-3 py-2 bg-[#F7F5F0] border border-[#9E9788] rounded-[3px] text-xs font-mono-spec text-[#0B0D0C] placeholder:text-[#383E39] focus:outline-hidden focus:border-[#3A4A2E]"
                    />
                    <p className="text-[10px] font-mono-spec text-[#2D332E]">
                      Generates a local order preview summary without initiating a live UPI collect request.
                    </p>
                  </div>
                )}

                {paymentMethod === 'card' && (
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <label htmlFor="checkout-card-number" className="text-[11px] font-mono-spec text-[#2D332E] uppercase block">
                        Card Number (Preview Only — Do Not Enter Real Credentials)
                      </label>
                      <input
                        id="checkout-card-number"
                        type="text"
                        placeholder="Preview only (no gateway connected)"
                        maxLength={19}
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        className="w-full px-3 py-2 bg-[#F7F5F0] border border-[#9E9788] rounded-[3px] text-xs font-mono-spec text-[#0B0D0C] placeholder:text-[#383E39] focus:outline-hidden focus:border-[#3A4A2E]"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label htmlFor="checkout-card-expiry" className="text-[11px] font-mono-spec text-[#2D332E] uppercase block">
                          Expiry (MM/YY)
                        </label>
                        <input
                          id="checkout-card-expiry"
                          type="text"
                          placeholder="MM/YY"
                          maxLength={5}
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          className="w-full px-3 py-2 bg-[#F7F5F0] border border-[#9E9788] rounded-[3px] text-xs font-mono-spec text-[#0B0D0C] placeholder:text-[#383E39] focus:outline-hidden focus:border-[#3A4A2E]"
                        />
                      </div>
                      <div className="space-y-1">
                        <label htmlFor="checkout-card-cvv" className="text-[11px] font-mono-spec text-[#2D332E] uppercase block">
                          CVV
                        </label>
                        <input
                          id="checkout-card-cvv"
                          type="password"
                          placeholder="3 digits"
                          maxLength={4}
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value)}
                          className="w-full px-3 py-2 bg-[#F7F5F0] border border-[#9E9788] rounded-[3px] text-xs font-mono-spec text-[#0B0D0C] placeholder:text-[#383E39] focus:outline-hidden focus:border-[#3A4A2E]"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {paymentMethod === 'netbanking' && (
                  <div className="space-y-2">
                    <label htmlFor="checkout-bank-select" className="text-[11px] font-mono-spec text-[#2D332E] uppercase block">
                      Select Preferred Bank (Preview)
                    </label>
                    <select id="checkout-bank-select" className="w-full px-3 py-2 bg-[#F7F5F0] border border-[#9E9788] rounded-[3px] text-xs font-mono-spec text-[#121413]">
                      <option>HDFC Bank</option>
                      <option>ICICI Bank</option>
                      <option>State Bank of India (SBI)</option>
                      <option>Axis Bank</option>
                      <option>Kotak Mahindra Bank</option>
                      <option>Other Indian Banks</option>
                    </select>
                  </div>
                )}

                {paymentMethod === 'cod' && (
                  <div className="space-y-1 text-xs text-[#2D332E]">
                    <strong className="text-[#121413] block font-mono-spec uppercase">
                      Cash on Delivery Preference
                    </strong>
                    <p className="text-[11px]">
                      Logs Cash on Delivery as your preferred option for {formData.city || 'your address'} in this order summary preview.
                    </p>
                  </div>
                )}
              </div>

              {/* Order Summary Line */}
              <div className="p-4 bg-[#EAE5D9] rounded-[3px] border border-[#9E9788] flex justify-between items-center text-xs font-mono-spec tabular-nums">
                <span>Preview Order Total:</span>
                <span className="text-base font-bold text-[#121413]">₹{total.toLocaleString('en-IN')}</span>
              </div>

              {/* Pay Action */}
              <button
                id="checkout-pay-btn"
                type="button"
                onClick={handleCompleteOrder}
                className="btn-liquid-olive w-full py-4 bg-[#3A4A2E] text-[#F7F5F0] font-mono-spec text-xs uppercase tracking-widest font-semibold rounded-[3px] shadow-sm cursor-pointer tabular-nums"
              >
                Generate Order Preview · ₹{total.toLocaleString('en-IN')}
              </button>
            </div>
          )}

          {/* STEP 4: Order Confirmation */}
          {step === 4 && (
            <div className="py-8 text-center space-y-6">
              <div className="w-16 h-16 rounded-full bg-[#3A4A2E] text-[#F7F5F0] flex items-center justify-center mx-auto shadow-md">
                <Check className="w-8 h-8" />
              </div>

              <div className="space-y-2">
                <span className="text-[10px] font-mono-spec text-[#3A4A2E] font-bold uppercase tracking-widest block">
                  PREVIEW ORDER SUMMARY SAVED LOCALLY
                </span>
                <h3 className="text-2xl sm:text-3xl font-serif-editorial font-medium text-[#121413]">
                  Thank You, {formData.fullName.split(' ')[0] || 'Customer'}
                </h3>
                <p className="text-xs text-[#2D332E] font-mono-spec">
                  Preview Reference: <strong className="text-[#121413]">{orderNumber}</strong>
                </p>
              </div>

              <div className="max-w-md mx-auto p-4 bg-[#EAE5D9] border border-[#9E9788] rounded-[3px] text-xs font-mono-spec text-[#2D332E] space-y-2 text-left">
                <div className="flex justify-between border-b border-[#9E9788]/60 pb-1">
                  <span>DELIVERING TO:</span>
                  <span className="text-[#121413] font-semibold">{formData.city || 'India'} ({formData.pincode || 'Entered'})</span>
                </div>
                <div className="flex justify-between border-b border-[#9E9788]/60 pb-1">
                  <span>CHECKOUT MODE:</span>
                  <span className="text-[#3A4A2E] font-semibold">Preview Logged ({paymentMethod.toUpperCase()})</span>
                </div>
                <div className="flex justify-between">
                  <span>LIVE PAYMENT:</span>
                  <span className="text-[#121413] font-semibold">Not Charged (Storefront Demo)</span>
                </div>
              </div>

              <p className="text-xs text-[#2D332E] max-w-sm mx-auto">
                No live payment or courier dispatch was triggered. For order assistance, write to{' '}
                <a href="mailto:clinic@aegismen.in" className="underline text-[#3A4A2E] font-medium">
                  clinic@aegismen.in
                </a>
                .
              </p>

              <button
                id="checkout-finish-btn"
                type="button"
                onClick={onClose}
                className="btn-liquid-olive px-8 py-3.5 bg-[#3A4A2E] text-[#F7F5F0] font-mono-spec text-xs uppercase tracking-widest font-semibold rounded-[3px] cursor-pointer"
              >
                Return to Home
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
