import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ChevronLeft, ChevronRight, Monitor, ShoppingBag, Smartphone, X } from 'lucide-react';
import TemplatePreview from './TemplatePreview';
import { TEMPLATES } from '../data/templates';
import { SITE_CONFIG } from '../config/siteConfig';
import { useLockScroll } from '../lib/utils';

/*
  Live demo viewer.
  • If a template has `demoUrl`, fetches a short-lived signed preview URL from /api/preview-token.
  • Otherwise a drawn preview plays, with a "demo coming soon" note.
*/
export default function FullScreenDemo({ template, onClose, onBuy }) {
  useLockScroll();
  const [t, setT] = useState(template);
  const [view, setView] = useState('mobile');
  const [previewSrc, setPreviewSrc] = useState('');
  const [previewError, setPreviewError] = useState(false);
  const idx = TEMPLATES.findIndex((x) => x.id === t.id);
  const step = (d) => setT(TEMPLATES[(idx + d + TEMPLATES.length) % TEMPLATES.length]);

  useEffect(() => {
    let cancelled = false;
    setPreviewSrc('');
    setPreviewError(false);
    if (!t?.demoUrl) return undefined;

    // Old direct static path replaced by short-lived signed /api/preview token:
    // src={t.demoUrl}
    fetch(`${SITE_CONFIG.apiBaseUrl}/preview-token?id=${encodeURIComponent(t.id)}`)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Preview unavailable'))))
      .then((data) => {
        if (!cancelled && data?.token) {
          setPreviewSrc(`${SITE_CONFIG.apiBaseUrl}/preview?id=${encodeURIComponent(t.id)}&t=${encodeURIComponent(data.token)}`);
        } else if (!cancelled && data?.url) {
          setPreviewSrc(data.url);
        }
      })
      .catch(() => {
        if (!cancelled) setPreviewError(true);
      });

    return () => {
      cancelled = true;
    };
  }, [t?.id, t?.demoUrl]);

  useEffect(() => {
    const k = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'ArrowRight') step(1);
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });

  const live = Boolean(t.demoUrl);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[60] flex flex-col bg-ivory">
      <header className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-ink/[.07] bg-white/80 px-3 backdrop-blur sm:px-6">
        <button onClick={onClose} className="flex items-center gap-2 rounded-full bg-cream px-3.5 py-2 text-[13px] font-bold text-ink">
          <ArrowLeft className="h-4 w-4" /> <span className="hidden sm:inline">Back</span>
        </button>

        <div className="flex min-w-0 items-center gap-1 rounded-full border border-ink/[.07] bg-white px-1.5 py-1">
          <button onClick={() => step(-1)} className="grid h-8 w-8 place-items-center rounded-full hover:bg-cream" aria-label="Previous design"><ChevronLeft className="h-4 w-4" /></button>
          <span className="truncate px-1 font-serif text-[16px] text-ink">{t.title}</span>
          <button onClick={() => step(1)} className="grid h-8 w-8 place-items-center rounded-full hover:bg-cream" aria-label="Next design"><ChevronRight className="h-4 w-4" /></button>
        </div>

        <div className="flex items-center gap-2">
          {live && (
            <div className="hidden items-center rounded-full border border-ink/[.07] bg-cream p-1 md:flex">
              {[['mobile', Smartphone], ['desktop', Monitor]].map(([v, I]) => (
                <button key={v} onClick={() => setView(v)} className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-bold capitalize ${view === v ? 'bg-white shadow-soft' : 'text-muted'}`}>
                  <I className="h-3.5 w-3.5" /> {v}
                </button>
              ))}
            </div>
          )}
          <button onClick={() => onBuy(t)} className="btn-dark !px-4 !py-2.5 text-[13px]">
            <ShoppingBag className="h-4 w-4" /> <span className="hidden sm:inline">Get template ·</span> {t.price}
          </button>
          <button onClick={onClose} className="hidden h-10 w-10 place-items-center rounded-full bg-cream sm:grid" aria-label="Close"><X className="h-4 w-4" /></button>
        </div>
      </header>

      <div className="relative flex flex-1 items-center justify-center overflow-hidden p-4 sm:p-8" style={{ background: `radial-gradient(80% 70% at 50% 30%, ${t.theme.bg}, #fbf8f3)` }}>
        {live && view === 'desktop' ? (
          previewSrc ? (
            <iframe key={`d-${t.id}`} src={previewSrc} title={t.title} allow="autoplay" className="h-full w-full max-w-[1100px] rounded-[20px] border border-ink/10 bg-white shadow-lift" />
          ) : (
            <div className="flex h-full w-full max-w-[1100px] items-center justify-center rounded-[20px] border border-ink/10 bg-white shadow-lift">
              <TemplatePreview template={t} mode="auto" className="h-full max-h-[680px] aspect-[9/19.5]" />
            </div>
          )
        ) : (
          <motion.div key={t.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="relative h-full max-h-[780px]" style={{ aspectRatio: '9 / 19' }}>
            <div className="relative h-full rounded-[44px] bg-[#16110e] p-[9px] shadow-phone">
              <div className="absolute left-1/2 top-[14px] z-20 h-[22px] w-[90px] -translate-x-1/2 rounded-full bg-[#16110e]" />
              <div className="relative h-full overflow-hidden rounded-[36px]" style={{ background: t.theme.bg }}>
                {live && previewSrc ? (
                  <iframe key={`m-${t.id}`} src={previewSrc} title={t.title} allow="autoplay" className="h-full w-full border-0" />
                ) : (
                  <TemplatePreview template={t} mode="auto" className="h-full w-full" />
                )}
              </div>
            </div>
            {(!live || previewError) && (
              <p className="absolute -bottom-1 left-1/2 w-max -translate-x-1/2 translate-y-full rounded-full bg-white/90 px-4 py-1.5 text-[12px] font-semibold text-muted shadow-soft">
                {previewError ? 'Interactive preview offline' : 'Interactive demo coming soon'}
              </p>
            )}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
