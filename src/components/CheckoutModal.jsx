import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, CreditCard, MessageCircle, X } from 'lucide-react';
import TemplatePreview from './TemplatePreview';
import DatePickerField from './DatePickerField';
import { SITE_CONFIG } from '../config/siteConfig';
import { trackContact, trackInitiateCheckout, trackPurchase } from '../lib/metaPixel';
import { useLockScroll, waLink } from '../lib/utils';

function validateName(raw) {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return 'Please enter your full name.';
  const letters = (trimmed.match(/[a-zA-Z\u0900-\u097F]/g) || []).length;
  if (letters < 2 || !/^[a-zA-Z\u0900-\u097F\s&.'-]+$/.test(trimmed)) {
    return 'Enter a valid name (letters only, min 2 characters).';
  }
  if (trimmed.length > 80) return 'Name must be 80 characters or fewer.';
  return '';
}

function validatePhone(raw) {
  let digits = String(raw || '').replace(/[^0-9]/g, '').replace(/^0+/, '');
  if (!digits) return 'Please enter your WhatsApp mobile number.';
  if (digits.length === 10) {
    if (!/^[6-9][0-9]{9}$/.test(digits)) {
      return 'Enter a valid 10-digit Indian mobile number starting with 6-9.';
    }
    if (/^(\d)\1{9}$/.test(digits)) {
      return 'Please enter a real WhatsApp mobile number.';
    }
    return '';
  }
  if (digits.startsWith('91') && digits.length === 12) {
    const local = digits.slice(2);
    if (!/^[6-9][0-9]{9}$/.test(local) || /^(\d)\1{9}$/.test(local)) {
      return 'Enter a valid 10-digit Indian WhatsApp number.';
    }
    return '';
  }
  if (digits.length < 11 || digits.length > 15 || /^(\d)\1{7,}$/.test(digits)) {
    return 'Enter a valid WhatsApp number with country code (10-15 digits).';
  }
  return '';
}

/*
  Order flow
  • enableOnlinePayment = false → the order goes straight to WhatsApp.
  • enableOnlinePayment = true  → Razorpay first, then "Send details on WhatsApp".
*/
export default function CheckoutModal({ template, onClose }) {
  useLockScroll();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState('');
  const [paidId, setPaidId] = useState('');
  const [orderId, setOrderId] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({ name: '', phone: '' });
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const k = (e) => {
      if (e.key === 'Escape' && !paidId && !isVerifying) onClose();
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose, paidId, isVerifying]);

  const message = (pid = paidId, oid = orderId) =>
    pid
      // Old emoji message replaced with clean ASCII-safe formatting:
      // ? `Hi ${SITE_CONFIG.brandName}! 👋\n\nI've paid for the *${template.title}* wedding invite (${template.price}).\nOrder ID: ${oid || '—'}\nPayment ID: ${pid}\n\nName: ${name || '—'}\nWhatsApp: ${phone || '—'}\nWedding date: ${date || '—'}\n\nSending my details now.`
      ? `Hello *${SITE_CONFIG.brandName}*,\n\nI have completed the payment for my wedding invitation website.\n\n*Order Summary*\n- Template: *${template.title}* (${template.price})\n- Order ID: ${oid || '-'}\n- Payment ID: ${pid}\n- Name: ${name || '-'}\n- WhatsApp: ${phone || '-'}\n- Wedding Date: ${date || 'To be shared'}\n\nPlease share the next steps so I can send our wedding details.`
      : `Hello *${SITE_CONFIG.brandName}*,\n\nI would like to order the *${template.title}* wedding invitation (${template.price}).\n\nName: ${name || '-'}\nWhatsApp: ${phone || '-'}\nWedding Date: ${date || 'To be shared'}`;

  // Unused direct popup helper replaced by manual WhatsApp link on the verified card:
  // const openWhatsApp = () => window.open(waLink(message()), '_blank', 'noopener');

  const payOnline = () => {
    setErrorMsg('');
    const nameErr = validateName(name);
    const phoneErr = validatePhone(phone);
    setFieldErrors({ name: nameErr, phone: phoneErr });
    if (nameErr || phoneErr) {
      return;
    }
    const cleanDigits = phone.replace(/[^0-9]/g, '').replace(/^0+/, '');

    setIsProcessing(true);

    const start = async () => {
      try {
        // Old client-only Razorpay launch (replaced by server order creation + HMAC verification):
        // const amount = (parseInt(template.price.replace(/[^0-9]/g, ''), 10) || 3999) * 100;
        // const rzp = new window.Razorpay({ key: SITE_CONFIG.razorpayKeyId, amount, ... });
        const orderRes = await fetch(`${SITE_CONFIG.apiBaseUrl}/payment/create-order`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            templateId: template.id,
            customerName: name.trim(),
            customerPhone: phone.trim(),
            weddingDate: date || '',
          }),
        });
        const orderData = await orderRes.json().catch(() => ({}));
        if (!orderRes.ok || !orderData.orderId) {
          throw new Error(orderData.error || 'Could not initiate payment order.');
        }

        // Old: trackLead(template);
        trackInitiateCheckout(template);
        setOrderId(orderData.orderId);

        const rzp = new window.Razorpay({
          key: orderData.keyId || SITE_CONFIG.razorpayKeyId,
          order_id: orderData.orderId,
          amount: orderData.amount,
          currency: orderData.currency || 'INR',
          name: SITE_CONFIG.brandName,
          description: `${template.title} – wedding invite website`,
          image: `${window.location.origin}/logo.png`,
          prefill: { name: name.trim(), contact: cleanDigits },
          notes: { template_id: template.id },
          theme: { color: '#8a2846' },
          modal: {
            ondismiss: () => setIsProcessing(false),
          },
          handler: async (res) => {
            setIsVerifying(true);
            try {
              const verifyRes = await fetch(`${SITE_CONFIG.apiBaseUrl}/payment/verify`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  razorpay_order_id: res.razorpay_order_id || orderData.orderId,
                  razorpay_payment_id: res.razorpay_payment_id,
                  razorpay_signature: res.razorpay_signature,
                }),
              });
              const verifyData = await verifyRes.json().catch(() => ({}));
              if (!verifyRes.ok || !verifyData.success) {
                throw new Error(verifyData.error || 'Payment verification failed.');
              }
              const pid = res.razorpay_payment_id || 'verified';
              const oid = res.razorpay_order_id || orderData.orderId;
              if (oid) setOrderId(oid);
              trackPurchase(template, oid, orderData.amount);
              setPaidId(pid);
              // Auto-popup removed; customer clicks the WhatsApp link on the popped confirmation card:
              // window.open(waLink(message(pid, oid)), '_blank', 'noopener');
            } catch (err) {
              setErrorMsg(err.message || 'Verification failed. Contact support with your payment ID.');
            } finally {
              setIsProcessing(false);
              setIsVerifying(false);
            }
          },
        });

        rzp.on('payment.failed', (resp) => {
          setIsProcessing(false);
          setErrorMsg(resp?.error?.description || 'Payment failed. Please try again.');
        });
        rzp.open();
      } catch (err) {
        setIsProcessing(false);
        setErrorMsg(err.message || 'Unable to start checkout.');
      }
    };

    if (window.Razorpay) {
      start();
      return;
    }
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = start;
    s.onerror = () => {
      setIsProcessing(false);
      setErrorMsg('Unable to load Razorpay checkout. Please check your connection and try again.');
    };
    document.body.appendChild(s);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[70] flex items-end justify-center bg-ink/40 backdrop-blur-sm sm:items-center sm:p-6" onClick={paidId || isVerifying ? undefined : onClose}>
      <motion.div
        initial={{ y: 40, opacity: 0, scale: 0.98 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 40, opacity: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        className="relative max-h-[92vh] w-full max-w-[860px] overflow-y-auto rounded-t-[32px] bg-ivory shadow-lift sm:rounded-[32px]"
      >
        {!paidId && !isVerifying && (
          <button onClick={onClose} className="absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full bg-white shadow-soft" aria-label="Close">
            <X className="h-4 w-4" />
          </button>
        )}

        <div className="grid md:grid-cols-[.9fr_1.1fr]">
          <div className="hidden items-center justify-center p-8 md:flex" style={{ background: `radial-gradient(120% 90% at 50% 0%, ${template.theme.bg}, ${template.theme.accent}33)` }}>
            <div className="w-[200px] rounded-[26px] bg-[#16110e] p-[6px] shadow-phone">
              <TemplatePreview template={template} mode="auto" className="aspect-[9/19.5] w-full rounded-[21px]" />
            </div>
          </div>

          <div className="p-7 sm:p-9">
            {isVerifying ? (
              <div className="py-10 text-center">
                <span className="mx-auto block h-10 w-10 animate-spin rounded-full border-[3px] border-maroon/20 border-t-maroon" />
                <h3 className="mt-5 font-serif text-[26px] text-ink">Confirming your payment...</h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-muted">
                  Please wait while your WhatsApp order link is being generated. Do not close or refresh this page.
                </p>
              </div>
            ) : paidId ? (
              <div className="py-6 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-sage" />
                <h3 className="mt-4 font-serif text-[30px] text-ink">Payment verified</h3>
                <div className="mt-3 rounded-2xl border border-amber-300/60 bg-amber-50/90 px-4 py-3 text-[13.5px] leading-relaxed text-amber-950">
                  <strong>Important:</strong> Please wait and do not close this page — your WhatsApp link is ready below. Tap it to send your wedding details so we can prepare your invite within 12 hours.
                </div>
                <p className="mt-3 rounded-xl border border-ink/[.07] bg-white px-4 py-2 text-[12px] font-mono text-muted">
                  Order: {orderId || '—'} · Payment: {paidId}
                </p>
                <a
                  href={waLink(message())}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackContact(template)}
                  className="btn mt-5 w-full bg-[#1fa855] text-white hover:bg-[#178a45]"
                >
                  <MessageCircle className="h-4 w-4" /> Share details on WhatsApp →
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-4 inline-block text-[12.5px] font-semibold text-muted underline underline-offset-4 hover:text-ink"
                >
                  Done? Return to templates
                </button>
              </div>
            ) : (
              <>
                <p className="text-[12px] font-bold uppercase tracking-[.2em] text-muted">Your order</p>
                <h3 className="mt-2 pr-10 font-serif text-[30px] leading-tight text-ink">{template.title}</h3>
                <p className="mt-1 text-[14px] text-muted">{template.categoryLabel}</p>

                <div className="mt-6 flex items-center justify-between rounded-2xl border border-ink/[.07] bg-white px-5 py-4">
                  <span className="text-[14px] font-semibold text-muted">One-time price</span>
                  <span className="font-serif text-[28px] text-ink">{template.price}</span>
                </div>

                <div className="mt-6 grid gap-3">
                  <label className="block">
                    <span className="text-[13px] font-bold text-ink">Your name</span>
                    <input
                      value={name}
                      maxLength={80}
                      onChange={(e) => {
                        const val = e.target.value;
                        setName(val);
                        if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: validateName(val) }));
                      }}
                      onBlur={() => setFieldErrors((p) => ({ ...p, name: validateName(name) }))}
                      placeholder="e.g. Priya Sharma"
                      aria-invalid={Boolean(fieldErrors.name)}
                      className={`mt-1.5 w-full rounded-xl border bg-white px-4 py-3 text-[15px] outline-none transition focus:ring-4 ${
                        fieldErrors.name
                          ? 'border-red-400 focus:border-red-500 focus:ring-red-500/10'
                          : 'border-ink/10 focus:border-maroon/50 focus:ring-maroon/10'
                      }`}
                    />
                    {fieldErrors.name && (
                      <span className="mt-1 block text-[12px] font-medium text-red-600">{fieldErrors.name}</span>
                    )}
                  </label>
                  <label className="block">
                    <span className="text-[13px] font-bold text-ink">WhatsApp number</span>
                    <input
                      type="tel"
                      inputMode="tel"
                      maxLength={18}
                      value={phone}
                      onChange={(e) => {
                        const val = e.target.value.replace(/[^0-9+\-\s()]/g, '');
                        setPhone(val);
                        if (fieldErrors.phone) setFieldErrors((p) => ({ ...p, phone: validatePhone(val) }));
                      }}
                      onBlur={() => setFieldErrors((p) => ({ ...p, phone: validatePhone(phone) }))}
                      placeholder="e.g. +91 98765 43210"
                      aria-invalid={Boolean(fieldErrors.phone)}
                      className={`mt-1.5 w-full rounded-xl border bg-white px-4 py-3 text-[15px] outline-none transition focus:ring-4 ${
                        fieldErrors.phone
                          ? 'border-red-400 focus:border-red-500 focus:ring-red-500/10'
                          : 'border-ink/10 focus:border-maroon/50 focus:ring-maroon/10'
                      }`}
                    />
                    {fieldErrors.phone && (
                      <span className="mt-1 block text-[12px] font-medium text-red-600">{fieldErrors.phone}</span>
                    )}
                  </label>
                  <div className="block">
                    <span className="text-[13px] font-bold text-ink">Wedding date <span className="font-normal text-muted">(optional)</span></span>
                    {/* Old native browser date input replaced by theme-matched DatePickerField */}
                    {/* <input type="date" value={date} onChange={(e) => setDate(e.target.value)} ... /> */}
                    <DatePickerField value={date} onChange={setDate} />
                  </div>
                </div>

                {errorMsg && (
                  <p className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] font-medium text-red-700">
                    {errorMsg}
                  </p>
                )}

                {SITE_CONFIG.enableOnlinePayment && SITE_CONFIG.razorpayKeyId ? (
                  <>
                    <button onClick={payOnline} disabled={isProcessing} className="btn-dark mt-6 w-full disabled:cursor-not-allowed disabled:opacity-60">
                      <CreditCard className="h-4 w-4" /> {isProcessing ? 'Starting secure checkout...' : `Pay ${template.price} securely`}
                    </button>
                    {/* Pre-payment WhatsApp chat removed per flow; WhatsApp triggers automatically after verified payment */}
                    {/* <button onClick={openWhatsApp} disabled={isProcessing} className="btn-light mt-3 w-full"><MessageCircle className="h-4 w-4 text-[#1fa855]" /> Ask a question first</button> */}
                  </>
                ) : (
                  <a href={`mailto:${SITE_CONFIG.supportEmail}?subject=${encodeURIComponent(`Order inquiry: ${template.title}`)}`} className="btn-dark mt-6 w-full">
                    Contact {SITE_CONFIG.supportEmail}
                  </a>
                )}
                <p className="mt-4 text-center text-[12.5px] leading-relaxed text-muted">
                  {SITE_CONFIG.enableOnlinePayment && SITE_CONFIG.razorpayKeyId
                    ? 'After payment, a WhatsApp link appears right here so you can share your wedding details. Your invite is ready within 12 hours.'
                    : 'Online checkout is currently unavailable. Please email us to complete your order.'}
                </p>
              </>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
