import React from 'react';

const ITEMS = ['Ready in 12 hours', 'Background music', 'Live countdown', 'Every function, one link', 'Google Maps directions', 'Photo story', 'Dress codes', 'Hindi & English', 'Works on every phone'];

export default function Marquee() {
  const row = [...ITEMS, ...ITEMS];
  return (
    <div className="relative overflow-hidden border-y border-ink/[.06] bg-white/50 py-4 [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
      <div className="flex w-max animate-marquee items-center gap-8 hover:[animation-play-state:paused]">
        {row.map((t, i) => (
          <span key={i} className="flex items-center gap-8 whitespace-nowrap font-serif text-[18px] italic text-ink/70 sm:text-[20px]">
            {t}
            <svg viewBox="0 0 20 20" className="h-3.5 w-3.5 text-gold" fill="currentColor"><path d="M10 0l2.4 7.6L20 10l-7.6 2.4L10 20l-2.4-7.6L0 10l7.6-2.4z" /></svg>
          </span>
        ))}
      </div>
    </div>
  );
}
