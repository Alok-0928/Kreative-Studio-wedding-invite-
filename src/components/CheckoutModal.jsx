import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, CreditCard, MessageCircle, X } from 'lucide-react';
import TemplatePreview from './TemplatePreview';
import { SITE_CONFIG } from '../config/siteConfig';
import { useLockScroll, waLink } from '../lib/utils';

/*
  Order flow
  • enableOnlinePayment = false → the order goes straight to WhatsApp.
  • enableOnlinePayment = true  → Razorpay first, then "Send details on WhatsApp".
*/
export default function CheckoutModal({ template, onClose }) {
  useLockScroll();
  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [paidId, setPaidId] = useState('');

  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);

  const message = (pid = paidId) =>
    pid
      ? `Hi ${SITE_CONFIG.brandName}! 👋\n\nI've paid for the *${template.title}* wedding invite (${template.price}).\nPayment ID: ${pid}\n\nName: ${name || '—'}\nWedding date: ${date || '—'}\n\nSending my details now.`
      : `Hi ${SITE_CONFIG.brandName}! 👋\n\nI'd like the *${template.title}* wedding invite (${template.price}).\n\nName: ${name || '—'}\nWedding date: ${date || '—'}\n\nPlease share the next steps.`;

  const openWhatsApp = () => window.open(waLink(message()), '_blank', 'noopener');

  const payOnline = () => {
    const start = () => {
      // Old fallback: 3999
      const amount = (parseInt(template.price.replace(/[^0-9]/g, ''), 10) || 599) * 100;
      const rzp = new window.Razorpay({
        key: SITE_CONFIG.razorpayKeyId,
        amount,
        currency: 'INR',
        name: SITE_CONFIG.brandName,
        description: `${template.title} – wedding invite website`,
        image: `${window.location.origin}/logo.png`,
        prefill: { name },
        notes: { template_id: template.id },
        theme: { color: '#8a2846' },
        handler: (res) => {
          const pid = res.razorpay_payment_id || 'paid';
          setPaidId(pid);
          // after payment, take the customer straight to WhatsApp
          setTimeout(() => { window.location.href = waLink(message(pid)); }, 1400);
        },
      });
      rzp.open();
    };
    if (window.Razorpay) return start();
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = start;
    document.body.appendChild(s);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[70] flex items-end justify-center bg-ink/40 backdrop-blur-sm sm:items-center sm:p-6" onClick={onClose}>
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
        <button onClick={onClose} className="absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full bg-white shadow-soft" aria-label="Close">
          <X className="h-4 w-4" />
        </button>

        <div className="grid md:grid-cols-[.9fr_1.1fr]">
          <div className="hidden items-center justify-center p-8 md:flex" style={{ background: `radial-gradient(120% 90% at 50% 0%, ${template.theme.bg}, ${template.theme.accent}33)` }}>
            <div className="w-[200px] rounded-[26px] bg-[#16110e] p-[6px] shadow-phone">
              <TemplatePreview template={template} mode="auto" className="aspect-[9/19.5] w-full rounded-[21px]" />
            </div>
          </div>

          <div className="p-7 sm:p-9">
            {paidId ? (
              <div className="py-6 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-sage" />
                <h3 className="mt-4 font-serif text-[30px] text-ink">Payment received</h3>
                <p className="mt-2 text-[14.5px] text-muted">Thank you! Taking you to WhatsApp to share your details — your invite will be ready within 12 hours.</p>
                <button onClick={openWhatsApp} className="btn mt-6 w-full bg-[#1fa855] text-white hover:bg-[#178a45]">
                  <MessageCircle className="h-4 w-4" /> Send details on WhatsApp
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
                    <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Priya Sharma" className="mt-1.5 w-full rounded-xl border border-ink/10 bg-white px-4 py-3 text-[15px] outline-none transition focus:border-maroon/50 focus:ring-4 focus:ring-maroon/10" />
                  </label>
                  <label className="block">
                    <span className="text-[13px] font-bold text-ink">Wedding date <span className="font-normal text-muted">(optional)</span></span>
                    <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="mt-1.5 w-full rounded-xl border border-ink/10 bg-white px-4 py-3 text-[15px] outline-none transition focus:border-maroon/50 focus:ring-4 focus:ring-maroon/10" />
                  </label>
                </div>

                {SITE_CONFIG.enableOnlinePayment && SITE_CONFIG.razorpayKeyId ? (
                  <>
                    <button onClick={payOnline} className="btn-dark mt-6 w-full"><CreditCard className="h-4 w-4" /> Pay {template.price} securely</button>
                    <button onClick={openWhatsApp} className="btn-light mt-3 w-full"><MessageCircle className="h-4 w-4 text-[#1fa855]" /> Ask a question first</button>
                  </>
                ) : (
                  <button onClick={openWhatsApp} className="btn mt-6 w-full bg-[#1fa855] text-white hover:bg-[#178a45]">
                    <MessageCircle className="h-4 w-4" /> Continue on WhatsApp
                  </button>
                )}
                <p className="mt-4 text-center text-[12.5px] leading-relaxed text-muted">
                  {SITE_CONFIG.enableOnlinePayment && SITE_CONFIG.razorpayKeyId
                    ? 'After payment you go straight to WhatsApp to share your details. Your invite is ready within 12 hours.'
                    : 'Your order opens in WhatsApp with this design filled in. Your invite is ready within 12 hours of receiving your details.'}
                </p>
              </>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
