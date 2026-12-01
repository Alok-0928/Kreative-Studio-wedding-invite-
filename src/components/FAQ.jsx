import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import Reveal from './Reveal';
import { FAQS } from '../config/siteConfig';

export default function FAQ() {
  const [open, setOpen] = useState(0);
  return (
    <section id="faq" className="relative py-20 sm:py-28">
      <div className="wrap grid gap-10 lg:grid-cols-[.8fr_1.2fr] lg:gap-16">
        <Reveal className="text-center lg:text-left">
          <span className="eyebrow">FAQ</span>
          <h2 className="h2 mt-4">Questions, <em className="text-maroon">answered</em></h2>
          {/* Old text: Still unsure? Message us on WhatsApp and we will help you pick. */}
          <p className="lead mt-4">Still unsure? Email us at hello@kreativestudio.com and we will help you pick.</p>
        </Reveal>

        <div className="flex flex-col gap-3">
          {FAQS.map((f, i) => {
            const isOpen = open === i;
            return (
              <Reveal key={f.q} delay={i * 0.05}>
                <div className={`card overflow-hidden transition-shadow ${isOpen ? 'shadow-lift' : ''}`}>
                  <button onClick={() => setOpen(isOpen ? -1 : i)} className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left" aria-expanded={isOpen}>
                    <span className="text-[15.5px] font-bold text-ink">{f.q}</span>
                    <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border border-ink/10 transition-transform duration-300 ${isOpen ? 'rotate-45 bg-ink text-white' : 'bg-white'}`}>
                      <Plus className="h-4 w-4" />
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}>
                        <p className="px-6 pb-6 text-[14.5px] leading-relaxed text-muted">{f.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
