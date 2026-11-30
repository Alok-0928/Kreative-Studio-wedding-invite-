import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin } from 'lucide-react';
import Reveal from './Reveal';

/* Bento grid — each tile has a tiny live illustration of the feature. */
export default function Features() {
  return (
    <section id="features" className="relative py-20 sm:py-28">
      <div className="wrap">
        <Reveal className="mx-auto max-w-[680px] text-center">
          <span className="eyebrow">Inside every invite</span>
          <h2 className="h2 mt-4">Everything your guests need, <em className="text-maroon">in one link</em></h2>
          <p className="lead mt-4">No more forwarding five PDFs and a location pin. One link holds the whole celebration.</p>
        </Reveal>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          <Tile className="lg:col-span-3" delay={0} title="Opens like a gift" text="A cinematic opening — a book, doors or a seal — before the names appear letter by letter.">
            <BookDemo />
          </Tile>
          <Tile className="lg:col-span-3" delay={0.05} title="Live countdown" text="Days, hours and minutes to the pheras, ticking for every guest.">
            <CountdownDemo />
          </Tile>
          <Tile className="lg:col-span-2" delay={0.1} title="Directions in one tap" text="An illustrated map that opens Google Maps.">
            <MapDemo />
          </Tile>
          <Tile className="lg:col-span-2" delay={0.15} title="Every function" text="Haldi to reception, with dress codes and colours.">
            <EventsDemo />
          </Tile>
          <Tile className="lg:col-span-2" delay={0.2} title="Your song" text="Soft background music with a play/pause button.">
            <MusicDemo />
          </Tile>
        </div>
      </div>
    </section>
  );
}

function Tile({ className = '', title, text, children, delay }) {
  return (
    <Reveal delay={delay} className={className}>
      <div className="card group flex h-full flex-col overflow-hidden p-6 transition-shadow duration-500 hover:shadow-lift">
        <div className="relative mb-6 grid h-[170px] place-items-center overflow-hidden rounded-[20px] bg-gradient-to-br from-cream to-blush/70">{children}</div>
        <h3 className="font-serif text-[22px] text-ink">{title}</h3>
        <p className="mt-1.5 text-[14px] leading-relaxed text-muted">{text}</p>
      </div>
    </Reveal>
  );
}

function BookDemo() {
  return (
    <div className="relative h-[120px] w-[90px]" style={{ perspective: 600 }}>
      <div className="absolute inset-0 rounded-r-md rounded-l-sm bg-[#fffaf2] shadow-md">
        <p className="pt-9 text-center font-serif text-[13px] italic text-maroon">A &amp; D</p>
      </div>
      <motion.div
        className="absolute inset-0 origin-left rounded-r-md rounded-l-sm bg-gradient-to-br from-maroon to-[#5b1a30] shadow-lg"
        animate={{ rotateY: [0, -150, -150, 0, 0] }}
        transition={{ duration: 5, times: [0, 0.3, 0.6, 0.85, 1], repeat: Infinity, ease: 'easeInOut' }}
        style={{ backfaceVisibility: 'hidden' }}
      >
        <div className="absolute inset-2 rounded border border-gold/60" />
        <div className="absolute left-1/2 top-1/2 h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full border border-gold/80" />
      </motion.div>
    </div>
  );
}

function CountdownDemo() {
  const [n, setN] = useState(59);
  useEffect(() => { const t = setInterval(() => setN((v) => (v === 0 ? 59 : v - 1)), 1000); return () => clearInterval(t); }, []);
  return (
    <div className="flex gap-2">
      {[['74', 'days'], ['09', 'hrs'], ['26', 'min'], [String(n).padStart(2, '0'), 'sec']].map(([v, l], i) => (
        <div key={l} className="min-w-[58px] rounded-2xl bg-white px-2 py-3 text-center shadow-soft">
          <motion.p key={i === 3 ? v : l} initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="font-serif text-[26px] leading-none text-maroon tabular-nums">
            {v}
          </motion.p>
          <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-muted">{l}</p>
        </div>
      ))}
    </div>
  );
}

function MapDemo() {
  return (
    <svg viewBox="0 0 220 140" className="h-full w-full">
      <rect width="220" height="140" fill="#f3ece1" />
      <path d="M0 96 C60 80 90 120 150 104 S210 90 220 86 V140 H0Z" fill="#cfe1dc" />
      <path d="M20 30 H200 M60 0 V140 M150 0 V140" stroke="#fff" strokeWidth="7" />
      <motion.path
        d="M30 118 C60 96 70 60 104 60 S150 50 168 34"
        fill="none" stroke="#8a2846" strokeWidth="3" strokeLinecap="round" strokeDasharray="1 8"
        initial={{ pathLength: 0 }} animate={{ pathLength: [0, 1, 1] }} transition={{ duration: 4, times: [0, 0.6, 1], repeat: Infinity }}
      />
      <foreignObject x="156" y="10" width="26" height="28">
        <MapPin className="h-6 w-6 fill-maroon text-white" />
      </foreignObject>
    </svg>
  );
}

function EventsDemo() {
  const ev = [['Haldi', '#e0a92c'], ['Mehendi', '#7d8f6a'], ['Sangeet', '#a45a8e'], ['Pheras', '#8a2846']];
  return (
    <div className="flex w-[78%] flex-col gap-2">
      {ev.map(([n, c], i) => (
        <motion.div
          key={n}
          animate={{ x: [16, 0, 0, 16], opacity: [0, 1, 1, 0] }}
          transition={{ duration: 5, times: [0, 0.15, 0.85, 1], delay: i * 0.25, repeat: Infinity, repeatDelay: 0.6 }}
          className="flex items-center gap-2.5 rounded-xl bg-white px-3 py-2 shadow-soft"
        >
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: c }} />
          <span className="text-[12.5px] font-bold text-ink">{n}</span>
          <span className="ml-auto text-[10.5px] text-muted">{['Wed', 'Wed', 'Thu', 'Fri'][i]}</span>
        </motion.div>
      ))}
    </div>
  );
}

function MusicDemo() {
  return (
    <div className="flex items-center gap-4 rounded-2xl bg-white px-4 py-3 shadow-soft">
      <span className="grid h-10 w-10 place-items-center rounded-full bg-maroon text-white">
        <span className="ml-0.5 h-0 w-0 border-y-[6px] border-l-[10px] border-y-transparent border-l-white" />
      </span>
      <div>
        <p className="text-[12.5px] font-bold text-ink">Our song</p>
        <div className="mt-1.5 flex h-5 items-end gap-[3px]">
          {[...Array(12)].map((_, i) => (
            <span key={i} className="w-[3px] origin-bottom animate-eq rounded-full bg-gold" style={{ height: '100%', animationDelay: `${(i % 5) * -0.18}s` }} />
          ))}
        </div>
      </div>
    </div>
  );
}
