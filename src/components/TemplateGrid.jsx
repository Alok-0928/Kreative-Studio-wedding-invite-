import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import TemplateCard from './TemplateCard';
import Reveal from './Reveal';
import { CATEGORIES, TEMPLATES } from '../data/templates';

const PAGE = 9;

export default function TemplateGrid({ onOpen, onDemo, onBuy }) {
  const [cat, setCat] = useState(null);
  const [count, setCount] = useState(PAGE);

  const list = TEMPLATES.filter((t) => !cat || t.category === cat);
  const shown = list.slice(0, count);

  return (
    <section id="templates" className="relative py-20 sm:py-28">
      <div className="wrap">
        <Reveal className="mx-auto max-w-[640px] text-center">
          <span className="eyebrow">The collection</span>
          <h2 className="h2 mt-4">Find the invite that feels like <em className="text-maroon">you</em></h2>
          <p className="lead mt-4">Hover or tap a design to peek inside, and open the live demo to try it on a phone.</p>
        </Reveal>

        <Reveal delay={0.1} className="-mx-5 mt-10 sm:mx-0">
          <div className="no-scrollbar flex gap-2 overflow-x-auto px-5 pb-1 sm:flex-wrap sm:justify-center sm:px-0">
            {CATEGORIES.map((c) => {
              const active = cat === c.id;
              return (
                <button
                  key={c.label}
                  onClick={() => { setCat(c.id); setCount(PAGE); }}
                  className={`relative shrink-0 rounded-full px-5 py-2.5 text-[13.5px] font-semibold transition-colors ${
                    active ? 'text-white' : 'border border-ink/10 bg-white/70 text-muted hover:text-ink'
                  }`}
                >
                  {active && <motion.span layoutId="catPill" className="absolute inset-0 rounded-full bg-ink" transition={{ type: 'spring', stiffness: 380, damping: 30 }} />}
                  <span className="relative">{c.label}</span>
                </button>
              );
            })}
          </div>
        </Reveal>

        <motion.div layout className="mt-10 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {shown.map((t) => (
              <TemplateCard key={t.id} template={t} onOpen={onOpen} onDemo={onDemo} onBuy={onBuy} />
            ))}
          </AnimatePresence>
        </motion.div>

        {count < list.length && (
          <div className="mt-10 text-center">
            <button onClick={() => setCount((c) => c + PAGE)} className="btn-light">
              Show more designs
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
