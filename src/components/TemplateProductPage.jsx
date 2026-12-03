import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Check, Eye, Link2, ShoppingBag } from 'lucide-react';
import TemplatePreview from './TemplatePreview';
import TemplateCard from './TemplateCard';
import { TEMPLATES } from '../data/templates';
import { prefetchPreviewUrl } from '../lib/previewCache';
import { trackDemoView } from '../lib/metaPixel';

const ease = [0.22, 1, 0.36, 1];

export default function TemplateProductPage({ template: t, onBack, onOpen, onDemo, onBuy }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    trackDemoView(t);
  }, [t?.id]);
  const more = TEMPLATES.filter((x) => x.id !== t.id && x.category === t.category).concat(TEMPLATES.filter((x) => x.category !== t.category)).slice(0, 4);

  const share = async () => {
    try { await navigator.clipboard.writeText(window.location.href); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch (e) { /* ignore */ }
  };

  return (
    <div key={t.id}>
      <section className="wrap pb-16 pt-6 sm:pt-8">
        <div className="mb-8 flex items-center justify-between">
          <button onClick={onBack} className="flex items-center gap-2 text-[14px] font-bold text-muted hover:text-ink">
            <ArrowLeft className="h-4 w-4" /> All templates
          </button>
          <button onClick={share} className="flex items-center gap-1.5 rounded-full border border-ink/10 bg-white/70 px-3.5 py-1.5 text-[12.5px] font-semibold text-muted hover:text-ink">
            <Link2 className="h-3.5 w-3.5" /> {copied ? 'Link copied' : 'Copy link'}
          </button>
        </div>

        <div className="grid items-center gap-12 lg:grid-cols-2">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }}
            className="relative grid place-items-center overflow-hidden rounded-[36px] px-6 py-12"
            style={{ background: `radial-gradient(120% 90% at 50% 0%, ${t.theme.bg}, ${t.theme.accent}40)` }}
          >
            <div className="w-[240px] rounded-[38px] bg-[#16110e] p-[8px] shadow-phone sm:w-[280px]">
              <TemplatePreview template={t} mode="auto" className="aspect-[9/19.5] w-full rounded-[31px]" />
            </div>
            <button
              onClick={() => onDemo(t)}
              onMouseEnter={() => t.demoUrl && prefetchPreviewUrl(t.id)}
              onFocus={() => t.demoUrl && prefetchPreviewUrl(t.id)}
              className="absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-white/95 px-5 py-2.5 text-[13px] font-bold text-ink shadow-lift"
            >
              <Eye className="h-4 w-4" /> Open live demo
            </button>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.1, ease }}>
            <span className="eyebrow">{t.categoryLabel}</span>
            <h1 className="mt-4 font-serif text-[42px] leading-[1.05] text-ink sm:text-[56px]">{t.title}</h1>
            <p className="lead mt-4">{t.description}</p>

            <div className="mt-7 flex items-end justify-between rounded-[24px] border border-ink/[.07] bg-white/80 p-6">
              <div>
                <p className="text-[12px] font-bold uppercase tracking-[.2em] text-muted">One-time price</p>
                <p className="mt-1 font-serif text-[44px] leading-none text-ink">{t.price}</p>
              </div>
              <p className="max-w-[170px] text-right text-[12.5px] text-muted">Personalised for you · ready within 12 hours</p>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button onClick={() => onBuy(t)} className="btn-dark flex-1"><ShoppingBag className="h-4 w-4" /> Get this template</button>
              <button
                onClick={() => onDemo(t)}
                onMouseEnter={() => t.demoUrl && prefetchPreviewUrl(t.id)}
                onFocus={() => t.demoUrl && prefetchPreviewUrl(t.id)}
                className="btn-light flex-1"
              >
                <Eye className="h-4 w-4" /> Live demo
              </button>
            </div>

            <ul className="mt-8 grid gap-3 border-t border-ink/[.07] pt-6 sm:grid-cols-2">
              {['Ready within 12 hours', 'Every function, one link', 'Music, countdown & maps', 'Changes on WhatsApp'].map((x) => (
                <li key={x} className="flex items-center gap-2.5 text-[14px] text-ink">
                  <Check className="h-4 w-4 text-maroon" /> {x}
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </section>

      <section className="wrap pb-10">
        <h2 className="font-serif text-[30px] text-ink">You may also like</h2>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {more.map((x) => <TemplateCard key={x.id} template={x} onOpen={onOpen} onDemo={onDemo} onBuy={onBuy} />)}
        </div>
      </section>
    </div>
  );
}
