import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';

const LINKS = [
  { href: '#templates', label: 'Templates' },
  { href: '#features', label: 'Features' },
  { href: '#how', label: 'How it works' },
  { href: '#pricing', label: 'Pricing' },
  { href: '#faq', label: 'FAQ' },
];

export default function Navbar({ onHome }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  const go = (e, href) => {
    setOpen(false);
    if (onHome) {
      e.preventDefault();
      onHome(href);
    }
  };

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        scrolled || open ? 'border-b border-ink/[.06] bg-ivory/85 backdrop-blur-xl' : 'bg-transparent'
      }`}
    >
      <div className="wrap flex h-[68px] items-center justify-between sm:h-[76px]">
        <a href="#top" onClick={(e) => go(e, '#top')} className="flex items-center" aria-label={SITE_CONFIG.brandName}>
          <img src="/logo.png" alt={SITE_CONFIG.brandName} className="h-9 w-auto sm:h-10" />
        </a>

        <nav className="hidden items-center gap-1 lg:flex">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={(e) => go(e, l.href)}
              className="rounded-full px-4 py-2 text-[14px] font-semibold text-muted transition-colors hover:bg-white/70 hover:text-ink"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a href="#templates" onClick={(e) => go(e, '#templates')} className="btn-dark !px-5 !py-2.5 text-[13px]">
            Browse templates
          </a>
          <button
            onClick={() => setOpen((v) => !v)}
            className="grid h-10 w-10 place-items-center rounded-full border border-ink/15 bg-white/70 lg:hidden"
            aria-label="Menu"
            aria-expanded={open}
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden lg:hidden"
          >
            <div className="wrap flex flex-col pb-5">
              {LINKS.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={(e) => go(e, l.href)}
                  className="border-b border-ink/[.06] py-3.5 font-serif text-[22px] text-ink"
                >
                  {l.label}
                </a>
              ))}
              <a href={`mailto:${SITE_CONFIG.supportEmail}`} className="pt-4 text-[14px] text-muted">
                {SITE_CONFIG.supportEmail}
              </a>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
