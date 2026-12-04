import React from 'react';
import { ArrowRight, Instagram, Mail, MessageCircle, Youtube } from 'lucide-react';
import Reveal from './Reveal';
import { SITE_CONFIG } from '../config/siteConfig';
import { trackContact } from '../lib/metaPixel';
import { waLink } from '../lib/utils';

export default function Footer({ onHome, onTerms, onPrivacy }) {
  const nav = (e, h) => { if (onHome) { e.preventDefault(); onHome(h); } };
  const year = new Date().getFullYear();
  return (
    <footer className="relative pt-10">
      {/* closing call-to-action */}
      <div className="wrap">
        <Reveal>
          <div className="relative overflow-hidden rounded-[36px] bg-gradient-to-br from-[#fbeee8] via-[#f8efe3] to-[#eef1e6] px-6 py-16 text-center shadow-soft sm:px-12 sm:py-20">
            <svg viewBox="0 0 400 400" className="pointer-events-none absolute -left-24 -top-24 w-[340px] text-gold/30" fill="none" stroke="currentColor">
              {[...Array(6)].map((_, i) => <circle key={i} cx="200" cy="200" r={60 + i * 26} />)}
            </svg>
            <h2 className="h2 relative mx-auto max-w-[680px]">Your wedding deserves more than a <em className="text-maroon">forwarded PDF.</em></h2>
            <p className="lead relative mx-auto mt-4 max-w-[480px]">Pick a design today — your guests will be talking about it before the haldi.</p>
            <div className="relative mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <a href="#templates" onClick={(e) => nav(e, '#templates')} className="btn-dark group w-full sm:w-auto">
                Browse templates <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </a>
              {/* Pre-payment WhatsApp chat button removed; WhatsApp opens automatically after payment */}
              {/* <a href={waLink(`Hi ${SITE_CONFIG.brandName}! I have a question about your wedding invite websites.`)} target="_blank" rel="noopener noreferrer" className="btn-light w-full sm:w-auto">
                <MessageCircle className="h-4 w-4 text-[#1fa855]" /> Chat on WhatsApp
              </a> */}
            </div>
          </div>
        </Reveal>
      </div>

      <div className="wrap mt-16 grid gap-10 border-t border-ink/[.07] py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <img src="/logo.png" alt={SITE_CONFIG.brandName} className="h-10 w-auto" />
          <p className="mt-4 max-w-[300px] text-[14px] leading-relaxed text-muted">
            Interactive wedding invitation websites, designed in India and made for every phone in the family.
          </p>
          <div className="mt-5 flex gap-2">
            {SITE_CONFIG.instagram && (
              <a href={SITE_CONFIG.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="grid h-10 w-10 place-items-center rounded-full border border-ink/10 bg-white/70 hover:border-ink/30"><Instagram className="h-4 w-4" /></a>
            )}
            {SITE_CONFIG.youtube && (
              <a href={SITE_CONFIG.youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="grid h-10 w-10 place-items-center rounded-full border border-ink/10 bg-white/70 hover:border-ink/30"><Youtube className="h-4 w-4" /></a>
            )}
            <a
              href={waLink(`Hi ${SITE_CONFIG.brandName}! I have a question about your wedding invite websites.`)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              onClick={() => trackContact()}
              className="grid h-10 w-10 place-items-center rounded-full border border-ink/10 bg-white/70 hover:border-ink/30"
            >
              <MessageCircle className="h-4 w-4 text-[#1fa855]" />
            </a>
            <a href={`mailto:${SITE_CONFIG.supportEmail}`} aria-label="Email" className="grid h-10 w-10 place-items-center rounded-full border border-ink/10 bg-white/70 hover:border-ink/30"><Mail className="h-4 w-4" /></a>
          </div>
        </div>
        <div>
          <p className="text-[13px] font-bold uppercase tracking-wider text-ink">Explore</p>
          <ul className="mt-4 space-y-2.5 text-[14px] text-muted">
            {[['#templates', 'Templates'], ['#features', 'Features'], ['#how', 'How it works'], ['#pricing', 'Pricing'], ['#faq', 'FAQ']].map(([h, l]) => (
              <li key={h}><a href={h} onClick={(e) => nav(e, h)} className="hover:text-ink">{l}</a></li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-[13px] font-bold uppercase tracking-wider text-ink">Help</p>
          <ul className="mt-4 space-y-2.5 text-[14px] text-muted">
            <li><a href={`mailto:${SITE_CONFIG.supportEmail}`} className="hover:text-ink">{SITE_CONFIG.supportEmail}</a></li>
            {/* Pre-payment WhatsApp support link removed */}
            {/* <li><a href={waLink('Hi! I need help with my wedding invite.')} target="_blank" rel="noopener noreferrer" className="hover:text-ink">WhatsApp support</a></li> */}
            <li>
              <a
                href="#privacy"
                onClick={(e) => {
                  if (onPrivacy) {
                    e.preventDefault();
                    onPrivacy();
                  }
                }}
                className="hover:text-ink"
              >
                Privacy policy
              </a>
            </li>
            <li>
              <a
                href="#terms"
                onClick={(e) => {
                  if (onTerms) {
                    e.preventDefault();
                    onTerms();
                  }
                }}
                className="hover:text-ink"
              >
                Terms &amp; Conditions
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="wrap flex flex-col items-center justify-between gap-2 border-t border-ink/[.07] py-6 text-[12.5px] text-muted sm:flex-row">
        <p>© {year} {SITE_CONFIG.brandName}. All rights reserved.</p>
        <p>Made with love in India</p>
      </div>
    </footer>
  );
}
