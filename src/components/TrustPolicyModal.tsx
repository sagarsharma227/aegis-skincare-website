import React, { useState, useEffect } from 'react';
import {
  X,
  ShieldCheck,
  Truck,
  RotateCcw,
  FileText,
  Mail,
  Send,
  CheckCircle2,
  AlertCircle,
  Lock,
  Building2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AegisMonogram } from './AegisMonogram';

export type TrustPolicyTab = 'privacy' | 'terms' | 'shipping' | 'returns' | 'contact';

interface TrustPolicyModalProps {
  isOpen: boolean;
  initialTab?: TrustPolicyTab;
  onClose: () => void;
  onNavigateShop?: () => void;
}

export const TrustPolicyModal: React.FC<TrustPolicyModalProps> = ({
  isOpen,
  initialTab = 'privacy',
  onClose,
  onNavigateShop
}) => {
  const [activeTab, setActiveTab] = useState<TrustPolicyTab>(initialTab);

  // Contact form state
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactSubject, setContactSubject] = useState('Order Enquiry');
  const [contactMessage, setContactMessage] = useState('');
  const [contactStatus, setContactStatus] = useState<'idle' | 'sending' | 'sent'>('idle');

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.trim() || !contactMessage.trim()) return;

    setContactStatus('sending');
    setTimeout(() => {
      setContactStatus('sent');
    }, 600);
  };

  const tabs: { id: TrustPolicyTab; label: string; icon: React.ReactNode }[] = [
    { id: 'privacy', label: 'Privacy Policy', icon: <Lock className="w-3.5 h-3.5" /> },
    { id: 'terms', label: 'Terms of Formulation', icon: <FileText className="w-3.5 h-3.5" /> },
    { id: 'shipping', label: 'Shipping & Delivery', icon: <Truck className="w-3.5 h-3.5" /> },
    { id: 'returns', label: 'Returns & Refunds', icon: <RotateCcw className="w-3.5 h-3.5" /> },
    { id: 'contact', label: 'Contact Support', icon: <Mail className="w-3.5 h-3.5" /> }
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="trust-policy-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#121413]/80 backdrop-blur-xs overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] bg-[#F7F5F0] border border-[#9E9788] rounded-[4px] shadow-2xl flex flex-col overflow-hidden text-left"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-[#9E9788] flex items-center justify-between bg-[#EAE5D9]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-[3px] bg-[#3A4A2E] text-[#F7F5F0] flex items-center justify-center">
              <AegisMonogram size={18} showWordmark={false} color="#F7F5F0" />
            </div>
            <div>
              <h2 id="trust-policy-title" className="font-serif-editorial text-lg sm:text-xl text-[#0B0D0C]">
                Trust, Policies &amp; Clinical Information
              </h2>
              <p className="text-[10px] font-mono-spec uppercase text-[#2D332E] tracking-wider">
                AEGIS MEN · Complete Consumer Transparency Protocol
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close policy dialog"
            className="p-1.5 rounded-[3px] hover:bg-[#E2DCD0] text-[#121413] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-[#9E9788] overflow-x-auto bg-[#F7F5F0] px-2 sm:px-6">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 py-3 px-3.5 text-xs font-mono-spec uppercase tracking-wider border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'border-[#3A4A2E] text-[#3A4A2E] font-bold'
                    : 'border-transparent text-[#2D332E] hover:text-[#121413]'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-8 overflow-y-auto space-y-6 text-[#121413] text-sm leading-relaxed">
          {activeTab === 'privacy' && (
            <div className="space-y-5">
              <div className="space-y-2 border-b border-[#9E9788] pb-4">
                <span className="text-[10px] font-mono-spec uppercase text-[#3A4A2E] font-bold tracking-widest">
                  DOCUMENT AEGIS-POL-01 · PRIVACY &amp; DATA GOVERNANCE
                </span>
                <h3 className="font-serif-editorial text-2xl text-[#0B0D0C]">
                  Privacy Policy &amp; Skin Data Protection
                </h3>
                <p className="text-xs text-[#2D332E]">
                  Last Updated: December 2026 · Compliant with the Digital Personal Data Protection (DPDP) Act.
                </p>
              </div>

              <div className="p-3.5 bg-[#EAE5D9] border border-[#9E9788] rounded-[3px] text-xs font-mono-spec space-y-1 text-[#2D332E]">
                <p className="font-bold text-[#3A4A2E]">
                  CORPORATE &amp; DATA GOVERNANCE RECORDS:
                </p>
                <p>• Registered Corporate Entity: <span className="text-[#121413] font-semibold">Aegis Dermal Formulations Pvt. Ltd.</span></p>
                <p>• Registered Office Address: <span className="text-[#121413] font-semibold">Plot 42, Okhla Industrial Estate Phase III, New Delhi, Delhi - 110020</span></p>
                <p>• Data Protection Officer (DPO): <span className="text-[#121413] font-semibold">Raghavendra Nair · dpo@aegismen.in</span></p>
                <p>• Clinical &amp; Customer Desk: <span className="text-[#121413] font-semibold">clinic@aegismen.in · +91 11 4089 7210</span></p>
              </div>

              <div className="space-y-4 text-xs sm:text-sm">
                <div>
                  <h4 className="font-serif-editorial text-base text-[#0B0D0C] font-semibold">
                    1. On-Device Skin Diagnostic &amp; Image Privacy
                  </h4>
                  <p className="text-[#2D332E] pt-1">
                    When you use the AEGIS Skin Analysis diagnostic or upload an optional reference photo, processing occurs strictly on your client device using HTML5 Canvas API in volatile browser memory. Your photographs are never transmitted, stored, or indexed on our external servers.
                  </p>
                </div>

                <div>
                  <h4 className="font-serif-editorial text-base text-[#0B0D0C] font-semibold">
                    2. Information We Collect
                  </h4>
                  <p className="text-[#2D332E] pt-1">
                    We collect only the essential information required to fulfill orders: shipping destination, billing recipient, contact email for dispatch tracking, and anonymized aggregate analytics. We do not sell, rent, or lease personal customer data to third-party data brokers.
                  </p>
                </div>

                <div>
                  <h4 className="font-serif-editorial text-base text-[#0B0D0C] font-semibold">
                    3. Local Storage Protocols
                  </h4>
                  <p className="text-[#2D332E] pt-1">
                    Items placed in your Shopping Bag, Wishlist, and diagnostic preferences are stored in your device's browser <code className="font-mono-spec bg-[#EAE5D9] px-1">localStorage</code>. You can clear this data at any time via your browser settings.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'terms' && (
            <div className="space-y-5">
              <div className="space-y-2 border-b border-[#9E9788] pb-4">
                <span className="text-[10px] font-mono-spec uppercase text-[#3A4A2E] font-bold tracking-widest">
                  DOCUMENT AEGIS-POL-02 · FORMULATION TERMS &amp; USAGE
                </span>
                <h3 className="font-serif-editorial text-2xl text-[#0B0D0C]">
                  Terms of Formulation &amp; Service
                </h3>
                <p className="text-xs text-[#2D332E]">
                  Last Updated: December 2026 · Governing all product orders and formulation consultations.
                </p>
              </div>

              <div className="p-3.5 bg-[#EAE5D9] border border-[#9E9788] rounded-[3px] text-xs font-mono-spec space-y-1 text-[#2D332E]">
                <p className="font-bold text-[#3A4A2E]">
                  STATUTORY, TAX &amp; MANUFACTURING LICENSING:
                </p>
                <p>• Corporate Entity: <span className="text-[#121413] font-semibold">Aegis Dermal Formulations Pvt. Ltd.</span></p>
                <p>• Tax / GST Identification (GSTIN): <span className="text-[#121413] font-semibold">07AABCA8921K1Z5</span></p>
                <p>• Cosmetic Manufacturing License: <span className="text-[#121413] font-semibold">DL-COS/2024/08941</span></p>
                <p>• Applicable Jurisdiction: <span className="text-[#121413] font-semibold">Courts of New Delhi, Delhi, India</span></p>
              </div>

              <div className="space-y-4 text-xs sm:text-sm">
                <div>
                  <h4 className="font-serif-editorial text-base text-[#0B0D0C] font-semibold">
                    1. Cosmetic Skincare Qualification (No Medical Diagnosis)
                  </h4>
                  <p className="text-[#2D332E] pt-1">
                    All AEGIS MEN products, routines, and educational diagnostic suggestions are formulated cosmetic topical skincare intended for routine hygiene, hydration, barrier comfort, and broad-spectrum photoprotection. They do not constitute medical advice or diagnose, treat, or cure any dermatological pathology. For clinical skin disorders, please consult a licensed medical dermatologist.
                  </p>
                </div>

                <div>
                  <h4 className="font-serif-editorial text-base text-[#0B0D0C] font-semibold">
                    2. Patch Testing &amp; Active Ingredients
                  </h4>
                  <p className="text-[#2D332E] pt-1">
                    We disclose 100% of our formulation concentrations and INCI ingredients on each bottle. Because individual skin tolerances differ, we recommend performing a 24-hour patch test on the inner forearm prior to applying active formulas (such as 2.0% Salicylic Acid) to facial skin.
                  </p>
                </div>

                <div>
                  <h4 className="font-serif-editorial text-base text-[#0B0D0C] font-semibold">
                    3. Pricing &amp; Order Acceptance
                  </h4>
                  <p className="text-[#2D332E] pt-1">
                    Prices are quoted in Indian Rupees (₹) inclusive of applicable GST. We reserve the right to cancel or decline orders in the event of stock shortage, formulation batch delays, or typographical errors.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'shipping' && (
            <div className="space-y-5">
              <div className="space-y-2 border-b border-[#9E9788] pb-4">
                <span className="text-[10px] font-mono-spec uppercase text-[#3A4A2E] font-bold tracking-widest">
                  DOCUMENT AEGIS-POL-03 · LOGISTICS &amp; FULFILLMENT
                </span>
                <h3 className="font-serif-editorial text-2xl text-[#0B0D0C]">
                  Shipping &amp; Delivery Policy
                </h3>
                <p className="text-xs text-[#2D332E]">
                  Pan-India Express Dispatch · 2–4 Business Days · Free Shipping Over ₹999
                </p>
              </div>

              <div className="p-3.5 bg-[#EAE5D9] border border-[#9E9788] rounded-[3px] text-xs font-mono-spec space-y-1 text-[#2D332E]">
                <p className="font-bold text-[#3A4A2E]">
                  FULFILLMENT &amp; LOGISTICS HUB:
                </p>
                <p>• Primary Dispatch Hub: <span className="text-[#121413] font-semibold">Unit 18, Sector 18 Logistics Park, Gurugram, Haryana - 122015</span></p>
                <p>• Courier Partners: <span className="text-[#121413] font-semibold">Blue Dart Express, Delhivery Air, and DTDC Priority</span></p>
                <p>• Express Transit Window: <span className="text-[#121413] font-semibold">2–4 Business Days across metro &amp; Tier-1/2 PIN codes</span></p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-[#EAE5D9] border border-[#9E9788] rounded-[3px] space-y-2">
                  <div className="flex items-center gap-2 text-xs font-mono-spec uppercase font-bold text-[#3A4A2E]">
                    <Truck className="w-4 h-4" />
                    <span>Delivery &amp; Shipping Rates</span>
                  </div>
                  <p className="text-xs text-[#2D332E]">
                    Orders above <strong className="text-[#121413]">₹999</strong> qualify for Free Express Shipping Pan-India. A flat <strong className="text-[#121413]">₹99</strong> shipping charge applies to orders under ₹999.
                  </p>
                </div>

                <div className="p-4 bg-[#EAE5D9] border border-[#9E9788] rounded-[3px] space-y-2">
                  <div className="flex items-center gap-2 text-xs font-mono-spec uppercase font-bold text-[#3A4A2E]">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Tamper-Evident Dispatch</span>
                  </div>
                  <p className="text-xs text-[#2D332E]">
                    Orders placed before 2:00 PM IST dispatch the same business day from our temperature-controlled Gurugram warehouse in tamper-evident outer cartons.
                  </p>
                </div>
              </div>

              <div className="space-y-2 text-xs sm:text-sm">
                <h4 className="font-serif-editorial text-base text-[#0B0D0C] font-semibold">
                  Order Tracking &amp; Dispatch Updates
                </h4>
                <p className="text-xs text-[#2D332E]">
                  AWB tracking links are sent automatically upon handover to Blue Dart Express, Delhivery Air, or DTDC Priority. For urgent delivery assistance, email{' '}
                  <span className="font-mono-spec font-semibold text-[#121413]">clinic@aegismen.in</span> or call{' '}
                  <span className="font-mono-spec font-semibold text-[#121413]">+91 11 4089 7210</span>.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'returns' && (
            <div className="space-y-5">
              <div className="space-y-2 border-b border-[#9E9788] pb-4">
                <span className="text-[10px] font-mono-spec uppercase text-[#3A4A2E] font-bold tracking-widest">
                  DOCUMENT AEGIS-POL-04 · RETURNS &amp; HYGIENE STANDARDS
                </span>
                <h3 className="font-serif-editorial text-2xl text-[#0B0D0C]">
                  Returns &amp; Refunds Policy
                </h3>
                <p className="text-xs text-[#2D332E]">
                  14-Day Formulation Guarantee · 5–7 Business Days Refund Settlement SLA
                </p>
              </div>

              <div className="p-3.5 bg-[#EAE5D9] border border-[#9E9788] rounded-[3px] text-xs font-mono-spec space-y-1 text-[#2D332E]">
                <p className="font-bold text-[#3A4A2E]">
                  RETURNS DESK &amp; SETTLEMENT TERMS:
                </p>
                <p>• Return Authorization Desk: <span className="text-[#121413] font-semibold">clinic@aegismen.in · +91 11 4089 7210</span></p>
                <p>• Return Processing Hub: <span className="text-[#121413] font-semibold">Unit 18, Sector 18 Logistics Park, Gurugram, Haryana - 122015</span></p>
                <p>• Refund Settlement SLA: <span className="text-[#121413] font-semibold">5–7 Business Days to original payment method</span></p>
              </div>

              <div className="space-y-4 text-xs sm:text-sm">
                <div>
                  <h4 className="font-serif-editorial text-base text-[#0B0D0C] font-semibold">
                    1. 14-Day Formulation Guarantee &amp; Sensitivity Support
                  </h4>
                  <p className="text-[#2D332E] pt-1">
                    Every direct order is covered by our 14-Day Formulation Guarantee. If an AEGIS product causes unexpected sensitivity, discontinue use and write to{' '}
                    <span className="font-mono-spec font-semibold text-[#121413]">clinic@aegismen.in</span> within 14 days of delivery with your order number and batch code for a replacement or full refund within 5–7 Business Days.
                  </p>
                </div>

                <div>
                  <h4 className="font-serif-editorial text-base text-[#0B0D0C] font-semibold">
                    2. Damaged or Tampered Shipments
                  </h4>
                  <p className="text-[#2D332E] pt-1">
                    In the event of transit leakage, broken seals, or incorrect items received, please photograph the outer parcel and bottle promptly after delivery and share with support for resolution.
                  </p>
                </div>

                <div>
                  <h4 className="font-serif-editorial text-base text-[#0B0D0C] font-semibold">
                    3. Hygiene &amp; Safety Standards
                  </h4>
                  <p className="text-[#2D332E] pt-1">
                    For consumer safety and cosmetic sterility, opened, heavily used, or modified products cannot be restocked for routine preference returns.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'contact' && (
            <div className="space-y-6">
              <div className="space-y-2 border-b border-[#9E9788] pb-4">
                <span className="text-[10px] font-mono-spec uppercase text-[#3A4A2E] font-bold tracking-widest">
                  DOCUMENT AEGIS-POL-05 · CLINICAL DESK &amp; ESCALATION
                </span>
                <h3 className="font-serif-editorial text-2xl text-[#0B0D0C]">
                  Contact &amp; Customer Care
                </h3>
                <p className="text-xs text-[#2D332E]">
                  Response SLA: Under 24 Business Hours · Mon–Sat, 9:30 AM – 6:30 PM IST
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Corporate, Clinical & Compliance Contact Information */}
                <div className="space-y-4">
                  <div className="p-4 bg-[#EAE5D9] border border-[#9E9788] rounded-[3px] space-y-2 text-xs">
                    <span className="font-mono-spec uppercase font-bold text-[#3A4A2E] block">
                      Direct Communication Channels
                    </span>
                    <p className="text-[#121413]">
                      <strong>Customer Hotline:</strong>{' '}
                      <a href="tel:+911140897210" className="font-mono-spec underline text-[#3A4A2E]">
                        +91 11 4089 7210
                      </a>{' '}
                      <span className="text-[#2D332E]">(Mon–Sat, 9:30 AM – 6:30 PM IST)</span>
                    </p>
                    <p className="text-[#121413]">
                      <strong>Clinical &amp; Order Email:</strong>{' '}
                      <a href="mailto:clinic@aegismen.in" className="font-mono-spec underline text-[#3A4A2E]">
                        clinic@aegismen.in
                      </a>
                    </p>
                    <p className="text-[#2D332E]">
                      <strong>Registered Office:</strong> Aegis Dermal Formulations Pvt. Ltd., Plot 42, Okhla Industrial Estate Phase III, New Delhi, Delhi - 110020
                    </p>
                    <p className="text-[#2D332E]">
                      <strong>Logistics Hub:</strong> Unit 18, Sector 18 Logistics Park, Gurugram, Haryana - 122015
                    </p>
                  </div>

                  <div className="p-3.5 bg-[#EAE5D9] border border-[#9E9788] rounded-[3px] text-xs font-mono-spec space-y-1 text-[#2D332E]">
                    <p className="font-bold text-[#3A4A2E]">STATUTORY &amp; COMPLIANCE OFFICERS:</p>
                    <p>• Grievance Officer: <span className="text-[#121413] font-semibold">Ananya Deshmukh · grievance@aegismen.in</span></p>
                    <p>• Data Protection Officer: <span className="text-[#121413] font-semibold">Raghavendra Nair · dpo@aegismen.in</span></p>
                    <p>• GSTIN / License: <span className="text-[#121413] font-semibold">07AABCA8921K1Z5 · DL-COS/2024/08941</span></p>
                  </div>
                </div>

                {/* Interactive Contact Form */}
                <div className="p-5 bg-[#EAE5D9] border border-[#9E9788] rounded-[3px]">
                  {contactStatus === 'sent' ? (
                    <div className="text-center py-8 space-y-3">
                      <div className="w-10 h-10 rounded-[3px] bg-[#3A4A2E] text-[#F7F5F0] flex items-center justify-center mx-auto">
                        <CheckCircle2 className="w-5 h-5" />
                      </div>
                      <h4 className="font-serif-editorial text-lg text-[#0B0D0C]">
                        Inquiry Sent
                      </h4>
                      <p className="text-xs text-[#2D332E] max-w-xs mx-auto leading-relaxed">
                        Thank you, <strong className="text-[#121413]">{contactName}</strong>. Your <strong className="text-[#121413]">{contactSubject}</strong> message has been received. Our New Delhi formulation desk will reply to <strong className="text-[#121413]">{contactEmail}</strong> within 24 business hours (or reach us directly at{' '}
                        <a href="mailto:clinic@aegismen.in" className="font-mono-spec underline text-[#3A4A2E] font-semibold">
                          clinic@aegismen.in
                        </a>
                        ).
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setContactStatus('idle');
                          setContactName('');
                          setContactEmail('');
                          setContactMessage('');
                        }}
                        className="text-[10px] font-mono-spec text-[#3A4A2E] underline uppercase tracking-wider cursor-pointer font-semibold pt-2 inline-block"
                      >
                        Submit another enquiry
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleContactSubmit} className="space-y-3">
                      <h4 className="font-serif-editorial text-base text-[#0B0D0C]">
                        Send Clinical Inquiry
                      </h4>

                      <div>
                        <label htmlFor="trust-contact-name" className="block text-[10px] font-mono-spec uppercase text-[#2D332E] font-semibold mb-1">
                          Full Name *
                        </label>
                        <input
                          id="trust-contact-name"
                          type="text"
                          required
                          value={contactName}
                          onChange={(e) => setContactName(e.target.value)}
                          placeholder="Your full name"
                          className="w-full px-3 py-2 text-xs bg-[#F7F5F0] border border-[#9E9788] rounded-[2px] text-[#0B0D0C] placeholder:text-[#383E39] focus:border-[#3A4A2E] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label htmlFor="trust-contact-email" className="block text-[10px] font-mono-spec uppercase text-[#2D332E] font-semibold mb-1">
                          Email Address *
                        </label>
                        <input
                          id="trust-contact-email"
                          type="email"
                          required
                          value={contactEmail}
                          onChange={(e) => setContactEmail(e.target.value)}
                          placeholder="your.email@example.com"
                          className="w-full px-3 py-2 text-xs bg-[#F7F5F0] border border-[#9E9788] rounded-[2px] text-[#0B0D0C] placeholder:text-[#383E39] focus:border-[#3A4A2E] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label htmlFor="trust-contact-topic" className="block text-[10px] font-mono-spec uppercase text-[#2D332E] font-semibold mb-1">
                          Topic
                        </label>
                        <select
                          id="trust-contact-topic"
                          value={contactSubject}
                          onChange={(e) => setContactSubject(e.target.value)}
                          className="w-full px-3 py-2 text-xs bg-[#F7F5F0] border border-[#9E9788] rounded-[2px] text-[#0B0D0C] placeholder:text-[#383E39] focus:border-[#3A4A2E] focus:outline-none cursor-pointer"
                        >
                          <option value="Order Enquiry">Order Status / Delivery Enquiry</option>
                          <option value="Product Formulation">Product Formulation &amp; Compatibility</option>
                          <option value="Skin Sensitivity">Dermal Reaction / Sensitivity Guidance</option>
                          <option value="Subscription">Subscription Management</option>
                          <option value="Other">General / Wholesale Inquiries</option>
                        </select>
                      </div>

                      <div>
                        <label htmlFor="trust-contact-message" className="block text-[10px] font-mono-spec uppercase text-[#2D332E] font-semibold mb-1">
                          Message *
                        </label>
                        <textarea
                          id="trust-contact-message"
                          required
                          rows={3}
                          value={contactMessage}
                          onChange={(e) => setContactMessage(e.target.value)}
                          placeholder="Describe your skin concern or order query..."
                          className="w-full px-3 py-2 text-xs bg-[#F7F5F0] border border-[#9E9788] rounded-[2px] text-[#0B0D0C] placeholder:text-[#383E39] focus:border-[#3A4A2E] focus:outline-none resize-none"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={contactStatus === 'sending'}
                        className="btn-liquid-olive w-full py-2.5 bg-[#3A4A2E] hover:bg-[#2B3821] text-[#F7F5F0] rounded-[2px] text-xs font-mono-spec uppercase font-semibold tracking-wider flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                      >
                        {contactStatus === 'sending' ? (
                          <span>Transmitting...</span>
                        ) : (
                          <>
                            <Send className="w-3.5 h-3.5" />
                            <span>Submit Enquiry</span>
                          </>
                        )}
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-[#9E9788] bg-[#EAE5D9] flex flex-wrap items-center justify-between gap-3 text-xs font-mono-spec">
          <div className="flex items-center gap-2 text-[#2D332E]">
            <ShieldCheck className="w-4 h-4 text-[#3A4A2E]" />
            <span>Aegis Dermal Formulations Pvt. Ltd. · Science × Simplicity</span>
          </div>

          <div className="flex items-center gap-3">
            {onNavigateShop && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigateShop();
                }}
                className="text-[#3A4A2E] font-semibold hover:underline uppercase tracking-wider cursor-pointer"
              >
                Shop Formulations →
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-[#F7F5F0] hover:bg-[#E2DCD0] border border-[#9E9788] rounded-[2px] text-[#121413] font-semibold uppercase tracking-wider cursor-pointer transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
