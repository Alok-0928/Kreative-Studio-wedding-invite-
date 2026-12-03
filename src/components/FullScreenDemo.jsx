import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ChevronLeft, ChevronRight, Monitor, ShoppingBag, Smartphone, X } from 'lucide-react';
import TemplatePreview from './TemplatePreview';
import { TEMPLATES } from '../data/templates';
import { getPreviewUrl, prefetchPreviewUrl } from '../lib/previewCache';
import { trackDemoView } from '../lib/metaPixel';
import { useLockScroll } from '../lib/utils';

/*
  Live demo viewer.
  • Uses cached/prefetched short-lived signed preview URLs from /api/preview-token.
  • Keeps a single iframe mounted when toggling Mobile <-> Desktop so switching views is instant.
*/
export default function FullScreenDemo({ template, onClose, onBuy }) {
  useLockScroll();
  const [t, setT] = useState(template);
  const [view, setView] = useState('mobile');
  const [previewSrc, setPreviewSrc] = useState('');
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [previewError, setPreviewError] = useState(false);
  const idx = TEMPLATES.findIndex((x) => x.id === t.id);
  const step = (d) => setT(TEMPLATES[(idx + d + TEMPLATES.length) % TEMPLATES.length]);

  useEffect(() => {
    let cancelled = false;
    setPreviewSrc('');
    setIframeLoaded(false);
    setPreviewError(false);
    if (!t?.demoUrl) return undefined;

    trackDemoView(t);
    getPreviewUrl(t.id)
      .then((url) => {
        if (!cancelled) setPreviewSrc(url);
      })
      .catch(() => {
        if (!cancelled) setPreviewError(true);
      });

    // Warm adjacent templates for instant Next/Prev arrow navigation
    const prevT = TEMPLATES[(idx - 1 + TEMPLATES.length) % TEMPLATES.length];
    const nextT = TEMPLATES[(idx + 1) % TEMPLATES.length];
    if (prevT?.demoUrl) prefetchPreviewUrl(prevT.id);
    if (nextT?.demoUrl) prefetchPreviewUrl(nextT.id);

    return () => {
      cancelled = true;
    };
  }, [t?.id, t?.demoUrl, idx]);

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
  const isDesktop = live && view === 'desktop';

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
        <div
          className={
            isDesktop
              ? 'relative h-full w-full max-w-[1100px] overflow-hidden rounded-[20px] border border-ink/10 bg-white shadow-lift transition-all duration-300'
              : 'relative h-full max-h-[780px] transition-all duration-300'
          }
          style={isDesktop ? undefined : { aspectRatio: '9 / 19' }}
        >
          <div className={isDesktop ? 'h-full w-full' : 'relative h-full rounded-[44px] bg-[#16110e] p-[9px] shadow-phone'}>
            {!isDesktop && (
              <div className="pointer-events-none absolute left-1/2 top-[14px] z-20 h-[22px] w-[90px] -translate-x-1/2 rounded-full bg-[#16110e]" />
            )}
            <div className={isDesktop ? 'relative h-full w-full overflow-hidden' : 'relative h-full overflow-hidden rounded-[36px]'} style={{ background: t.theme.bg }}>
              {live && previewSrc ? (
                <>
                  <iframe
                    key={t.id}
                    src={previewSrc}
                    title={t.title}
                    allow="autoplay"
                    onLoad={() => setIframeLoaded(true)}
                    className={`h-full w-full border-0 transition-opacity duration-200 ${iframeLoaded ? 'opacity-100' : 'opacity-0'}`}
                  />
                  {!iframeLoaded && (
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3">
                      <span className="h-7 w-7 animate-spin rounded-full border-2 border-maroon/25 border-t-maroon" />
                      <span className="text-[12px] font-semibold text-muted">Opening live invite...</span>
                    </div>
                  )}
                </>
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
        </div>
      </div>
    </motion.div>
  );
}
