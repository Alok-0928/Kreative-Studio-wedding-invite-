import React from 'react';
import { motion } from 'framer-motion';
import { Palette, MessageCircle, Send } from 'lucide-react';
import Reveal from './Reveal';

const STEPS = [
  { icon: Palette, title: 'Pick your design', text: 'Browse the collection and open the live demo to see exactly how it feels on a phone.' },
  { icon: MessageCircle, title: 'Pay & share details', text: 'Order your design, then send us your names, dates, venues, photos and song on WhatsApp.' },
  { icon: Send, title: 'Get it in 12 hours', text: 'Your invite link is ready within 12 hours of receiving your details. Share it on WhatsApp, Instagram or SMS.' },
];

export default function HowItWorks() {
  return (
    <section id="how" className="relative py-20 sm:py-28">
      <div className="wrap">
        <Reveal className="mx-auto max-w-[640px] text-center">
          <span className="eyebrow">How it works</span>
          <h2 className="h2 mt-4">From “we’re engaged” to <em className="text-maroon">“link sent”</em></h2>
        </Reveal>

        <div className="relative mt-14 grid gap-10 md:grid-cols-3 md:gap-6">
          {/* connecting line (desktop) */}
          <div className="absolute left-[16.6%] right-[16.6%] top-[34px] hidden h-px bg-ink/10 md:block">
            <motion.div
              className="h-full origin-left bg-gradient-to-r from-gold to-maroon"
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, margin: '-120px' }}
              transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>

          {STEPS.map((s, i) => (
            <Reveal key={s.title} delay={0.15 + i * 0.2} className="relative text-center">
              <div className="relative mx-auto grid h-[68px] w-[68px] place-items-center rounded-full border border-ink/10 bg-white shadow-soft">
                <s.icon className="h-6 w-6 text-maroon" />
                <span className="absolute -right-1 -top-1 grid h-6 w-6 place-items-center rounded-full bg-ink text-[11px] font-bold text-white">{i + 1}</span>
              </div>
              <h3 className="mt-5 font-serif text-[24px] text-ink">{s.title}</h3>
              <p className="mx-auto mt-2 max-w-[300px] text-[14.5px] leading-relaxed text-muted">{s.text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
