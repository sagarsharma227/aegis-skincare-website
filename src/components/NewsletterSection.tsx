import React, { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { AegisMonogram } from './AegisMonogram';
import { Check, AlertCircle, ArrowRight } from 'lucide-react';

interface NewsletterSectionProps {
  onSuccessToast?: (msg: string) => void;
}

const EDITORIAL_EASE = [0.16, 1, 0.3, 1] as const;

export const NewsletterSection: React.FC<NewsletterSectionProps> = ({ onSuccessToast }) => {
  const prefersReducedMotion = !!useReducedMotion();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [dispatchedEmail, setDispatchedEmail] = useState('');

  const validateEmail = (val: string): string => {
    const trimmed = val.trim();
    if (!trimmed) {
      return 'Email address is required.';
    }
    const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
    if (!emailRegex.test(trimmed)) {
      return 'Please enter a valid email format (e.g. name@domain.com).';
    }
    return '';
  };

  const handleBlur = () => {
    if (email.trim()) {
      setErrorMessage(validateEmail(email));
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setEmail(val);
    if (errorMessage) {
      setErrorMessage(validateEmail(val));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validationError = validateEmail(email);
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    setErrorMessage('');
    setStatus('loading');
    const cleanEmail = email.trim();

    try {
      const response = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail })
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        const msg =
          (data && typeof data.error === 'string' && data.error) ||
          'Could not subscribe right now. Please try again shortly.';
        setErrorMessage(msg);
        setStatus('error');
        return;
      }

      setDispatchedEmail(cleanEmail);
      setStatus('success');

      try {
        const stored = JSON.parse(localStorage.getItem('aegis_subscribers') || '[]');
        if (!stored.includes(cleanEmail)) {
          stored.push(cleanEmail);
          localStorage.setItem('aegis_subscribers', JSON.stringify(stored));
        }
      } catch {}

      if (onSuccessToast) {
        onSuccessToast(`Enrolled! Welcome dispatch sent to ${cleanEmail}`);
      }
    } catch {
      setErrorMessage('Network error. Please check your connection and try again.');
      setStatus('error');
    }
  };

  const handleReset = () => {
    setEmail('');
    setStatus('idle');
    setErrorMessage('');
    setDispatchedEmail('');
  };

  const isInvalid = Boolean(errorMessage);

  return (
    <motion.section
      id="aegis-newsletter-subscription"
      initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: prefersReducedMotion ? 0 : 0.3, ease: EDITORIAL_EASE }}
      className="bg-transparent py-20 lg:py-24 text-left relative overflow-hidden"
    >

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto bg-[#F7F5F0] border border-[#9E9788] rounded-[4px] p-8 sm:p-12 text-center space-y-6 shadow-[0_18px_44px_-24px_rgba(18,20,19,0.22)]">
          <div className="inline-flex items-center gap-2 text-[#314026] text-[10px] font-mono-spec tracking-[0.25em] uppercase font-semibold">
            <AegisMonogram size={14} showWordmark={false} color="#314026" decorative={true} />
            <span>MONTHLY SKINCARE NOTES</span>
          </div>

          <div className="space-y-3">
            <h2 className="text-3xl sm:text-4xl font-serif-editorial font-normal text-[#121413] leading-tight">
              Monthly Field Notes.
            </h2>
            <p className="text-xs sm:text-sm text-[#2D332E] leading-relaxed max-w-lg mx-auto">
              Practical skin guides, small-batch release updates, and clear ingredient breakdowns. Zero marketing noise.
            </p>
          </div>

          <AnimatePresence mode="wait">
            {status === 'success' ? (
              <motion.div
                key="subscribed"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
                className="p-6 sm:p-7 bg-[#EAE5D9] border border-[#3A4A2E] rounded-[4px] space-y-3 max-w-md mx-auto text-center"
              >
                <div className="w-9 h-9 rounded-[3px] bg-[#3A4A2E] text-[#F7F5F0] flex items-center justify-center mx-auto">
                  <Check className="w-4 h-4" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-base font-serif-editorial text-[#121413] font-medium">
                    Welcome Dispatch Sent
                  </h3>
                  <p className="text-xs font-mono-spec text-[#3A4A2E] font-semibold break-all">
                    ✓ Enrolled &amp; dispatched to {dispatchedEmail}
                  </p>
                  <p className="text-[11px] text-[#2D332E] pt-1 leading-relaxed">
                    Vol. 01 (Daily Barrier Care &amp; Simple Routines) has been delivered to your inbox.
                  </p>
                </div>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="text-[10px] font-mono-spec text-[#3A4A2E] hover:text-[#121413] underline uppercase tracking-wider cursor-pointer font-semibold inline-block"
                  >
                    Subscribe another email address
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.form
                key="form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onSubmit={handleSubmit}
                className="max-w-md mx-auto space-y-2 text-left"
                noValidate
              >
                <div className="flex flex-col sm:flex-row items-stretch gap-2.5">
                  <div className="relative flex-1">
                    <label htmlFor="newsletter-email" className="sr-only">
                      Email address
                    </label>
                    <div className="relative">
                      <input
                        id="newsletter-email"
                        type="email"
                        value={email}
                        onBlur={handleBlur}
                        onChange={handleChange}
                        placeholder="Enter your email address"
                        required
                        disabled={status === 'loading'}
                        aria-invalid={isInvalid}
                        aria-describedby={isInvalid ? 'newsletter-email-error' : undefined}
                        className={`w-full px-4 py-3 bg-[#EAE5D9] text-xs font-mono-spec text-[#0B0D0C] placeholder:text-[#383E39] rounded-[3px] transition-colors disabled:opacity-50 ${
                          isInvalid
                            ? 'border-2 border-[#9E382B] focus:border-[#9E382B] focus:outline-none'
                            : 'border border-[#9E9788] focus:outline-none focus:border-[#2B3821]'
                        }`}
                      />
                      {isInvalid && (
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9E382B] pointer-events-none">
                          <AlertCircle className="w-4 h-4" />
                        </div>
                      )}
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={status === 'loading'}
                    className="btn-liquid-olive px-6 py-3 bg-[#3A4A2E] hover:bg-[#2B3821] text-[#F7F5F0] font-mono-spec text-xs uppercase tracking-widest font-semibold rounded-[3px] transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50 inline-flex items-center justify-center gap-1.5"
                  >
                    {status === 'loading' ? (
                      <span className="inline-block w-3.5 h-3.5 border-2 border-[#F7F5F0] border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <span>Join</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </div>

                {isInvalid && (
                  <motion.div
                    id="newsletter-email-error"
                    role="alert"
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-1.5 text-[11px] font-mono-spec text-[#9E382B] pt-1 pl-0.5"
                  >
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span className="font-semibold">{errorMessage}</span>
                  </motion.div>
                )}

                <div className="flex items-center justify-between text-[10px] font-mono-spec text-[#2D332E] pt-2 px-1">
                  <span>Frequency: 1–2 dispatches monthly</span>
                  <span>Unsubscribe anytime</span>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.section>
  );
};
