import React from 'react';
import { Check, ArrowRight } from 'lucide-react';
import Reveal from './Reveal';
import { SITE_CONFIG } from '../config/siteConfig';

const INCLUDED = [
  'Your chosen design, personalised with your details',
  'Every function with timings, venues and dress codes',
  'Photo story and your own background music',
  'Live countdown, maps and one-tap directions',
  'Ready within 12 hours of receiving your details',
  'Hosting included — one shareable link',
  'Detail changes on WhatsApp before the wedding',
];

export default function Pricing() {
  return (
    <section id="pricing" className="relative py-20 sm:py-28">
      <div className="wrap">
        <Reveal className="mx-auto max-w-[640px] text-center">
          <span className="eyebrow">Pricing</span>
          <h2 className="h2 mt-4">One simple price. <em className="text-maroon">No surprises.</em></h2>
        </Reveal>

        <Reveal delay={0.1} className="mx-auto mt-12 max-w-[920px]">
          <div className="card grid overflow-hidden md:grid-cols-[1fr_1.15fr]">
            <div className="relative flex flex-col justify-between gap-8 bg-gradient-to-br from-maroon to-[#5b1a30] p-8 text-white sm:p-10">
              <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full border border-white/10" />
              <div className="pointer-events-none absolute -right-6 -top-6 h-36 w-36 rounded-full border border-white/10" />
              <div>
                <p className="text-[13px] font-bold uppercase tracking-[.2em] text-[#f3d9c8]/80">Any template</p>
                <p className="mt-3 font-serif text-[64px] leading-none">{SITE_CONFIG.defaultPrice}</p>
                <p className="mt-2 text-[14px] text-white/75">One-time payment · no subscription</p>
              </div>
              <a href="#templates" className="btn group bg-white text-ink hover:bg-[#fff6ef]">
                Choose your design <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </a>
            </div>
            <ul className="grid gap-4 p-8 sm:p-10">
              {INCLUDED.map((t) => (
                <li key={t} className="flex items-start gap-3 text-[15px] text-ink">
                  <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-cream">
                    <Check className="h-3.5 w-3.5 text-maroon" />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
