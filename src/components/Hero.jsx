import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import HeroStage from './HeroStage';

const ease = [0.22, 1, 0.36, 1];
const words = ['Invites', 'your', 'guests', "won't", 'stop'];

export default function Hero() {
  return (
    <section id="top" className="relative overflow-hidden pb-10 pt-6 sm:pt-10 lg:pb-20">
      <div className="wrap grid items-center gap-6 lg:grid-cols-[1.02fr_1fr] lg:gap-4">
        <div className="relative z-10 text-center lg:text-left">
          <motion.span initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }} className="eyebrow">
            <Sparkles className="h-3.5 w-3.5 text-gold" />
            Interactive wedding invitation websites
          </motion.span>

          <h1 className="mt-5 font-serif text-[42px] leading-[1.02] tracking-[-0.02em] text-ink sm:text-[64px] lg:text-[72px]">
            {words.map((w, i) => (
              <motion.span
                key={i}
                initial={{ opacity: 0, y: 28, filter: 'blur(8px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{ duration: 0.8, delay: 0.1 + i * 0.08, ease }}
                className="mr-[.22em] inline-block"
              >
                {w}
              </motion.span>
            ))}
            <motion.span
              initial={{ opacity: 0, y: 28, filter: 'blur(8px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 0.8, delay: 0.55, ease }}
              className="relative inline-block italic text-maroon"
            >
              opening.
              <svg viewBox="0 0 200 14" className="absolute -bottom-1 left-0 w-full" preserveAspectRatio="none">
                <motion.path
                  d="M2 9 C50 2 120 2 198 8"
                  fill="none"
                  stroke="#c29a3a"
                  strokeWidth="3"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.9, delay: 1.2, ease: 'easeInOut' }}
                />
              </svg>
            </motion.span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.7, ease }}
            className="lead mx-auto mt-6 max-w-[520px] lg:mx-0"
          >
            A beautiful, animated wedding website for every function — music, countdown, maps and RSVP in one link.
            Pick a design, share your details on WhatsApp, and your invite is ready within 12 hours.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.85, ease }}
            className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start"
          >
            <a href="#templates" className="btn-dark group w-full sm:w-auto">
              Browse templates
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </a>
            <a href="#how" className="btn-light w-full sm:w-auto">How it works</a>
          </motion.div>

          <motion.ul
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 1.1 }}
            className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[13px] font-semibold text-muted lg:justify-start"
          >
            {/* Old price: 'One-time ₹3,999' */}
            {['Ready in 12 hours', 'One-time ₹599', 'Opens from WhatsApp'].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                {t}
              </li>
            ))}
          </motion.ul>
        </div>

        <HeroStage />
      </div>
    </section>
  );
}
