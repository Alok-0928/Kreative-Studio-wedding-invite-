import React from 'react';
import { isDarkHex, useWidth } from '../lib/utils';

/*
  A drawn, scalable mini-invite made from a template's theme colours.
  It is two "screens" tall:  [hero screen]  +  [events screen].
  mode="hover"  → scrolls to the 2nd screen while the parent `.group` is hovered
  mode="auto"   → scrolls up and down on its own (product page / demo)
  If template.image is set, that screenshot is shown instead.
*/
export default function TemplatePreview({ template, mode = 'hover', className = '' }) {
  const [ref, w] = useWidth();
  const { primary, accent, bg } = template.theme;
  const dark = isDarkHex(bg);
  const ink = dark ? '#f5efe2' : '#2a2320';
  const sub = dark ? 'rgba(245,239,226,.68)' : 'rgba(42,35,32,.58)';
  const card = dark ? 'rgba(255,255,255,.06)' : 'rgba(255,255,255,.72)';
  const [a = 'Aarav', b = 'Diya'] = (template.couple || '').split('&').map((s) => s.trim());
  const scroll =
    mode === 'auto' ? 'animate-autoscroll' : mode === 'hover' ? 'transition-transform duration-[2400ms] ease-in-out group-hover:-translate-y-1/2' : '';

  if (template.id === 'ayodhya-shubh-vivah') {
    return (
      <div ref={ref} className={`relative overflow-hidden ${className}`} style={{ background: bg, fontSize: Math.max(5, w / 18) }}>
        <div className={`absolute inset-x-0 top-0 h-[200%] ${scroll}`}>
          {/* Screen 1: Ayodhya Temple Hero */}
          <div className="relative h-1/2 w-full overflow-hidden">
            <img
              src={template.image}
              alt={`${template.title} wedding invite preview`}
              className="block h-full w-full select-none object-cover"
              decoding="async"
              draggable="false"
            />
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              {[
                { left: '22%', top: '34%', rot: '-25deg', size: '0.65em' },
                { left: '54%', top: '37%', rot: '35deg', size: '0.75em' },
                { left: '60%', top: '53%', rot: '-18deg', size: '0.8em' },
                { left: '51%', top: '58%', rot: '22deg', size: '0.7em' },
                { left: '30%', top: '63%', rot: '-40deg', size: '0.6em' },
              ].map((p, idx) => (
                <span
                  key={idx}
                  className="absolute rounded-full bg-[#e88799]/80"
                  style={{ left: p.left, top: p.top, width: p.size, height: `calc(${p.size} * 0.7)`, transform: `rotate(${p.rot})` }}
                />
              ))}
            </div>
            <div className="pointer-events-none absolute inset-x-0 top-[11%] flex flex-col items-center px-[8%] text-center">
              <p className="font-serif text-[2.1em] leading-[1.02] tracking-tight text-[#9e3b24]">Akash</p>
              <p className="my-[0.12em] font-serif text-[0.82em] italic text-[#9e4c36]">weds</p>
              <p className="font-serif text-[2.1em] leading-[1.02] tracking-tight text-[#9e3b24]">Drashti</p>
              <p className="mt-[0.7em] text-[0.44em] font-semibold uppercase tracking-[0.22em] text-[#7a5a48]">
                14 February 2027 · Ayodhya
              </p>
            </div>
            <p className="pointer-events-none absolute inset-x-0 bottom-[7%] text-center text-[0.42em] font-semibold uppercase tracking-[0.28em] text-white/90 drop-shadow">
              Scroll
            </p>
          </div>
          {/* Screen 2: Celebrations Itinerary */}
          <div className="relative flex h-1/2 w-full flex-col items-center justify-center px-[9%] text-center" style={{ background: bg }}>
            <p className="text-[0.5em] font-bold uppercase tracking-[0.25em]" style={{ color: sub }}>Shubh Vivah</p>
            <p className="mb-[0.8em] font-serif text-[1.4em]" style={{ color: primary }}>Celebrations</p>
            {[['Haldi', '13 Feb · 10 AM'], ['Sangeet', '13 Feb · 7 PM'], ['Baraat', '14 Feb · 4 PM'], ['Vivah', '14 Feb · 8 PM']].map(([n, t], i) => (
              <div key={n} className="mb-[0.45em] flex w-full items-center gap-[0.55em] rounded-[0.55em] px-[0.65em] py-[0.5em] text-left" style={{ background: card }}>
                <span className="h-[0.65em] w-[0.65em] shrink-0 rounded-full" style={{ background: [accent, '#e39a2d', primary, '#7aa36a'][i] }} />
                <span className="flex-1 text-[0.72em] font-bold" style={{ color: ink }}>{n}</span>
                <span className="text-[0.56em]" style={{ color: sub }}>{t}</span>
              </div>
            ))}
            <div className="mt-[0.7em] rounded-full px-[1.3em] py-[0.5em] text-[0.65em] font-bold text-white" style={{ background: primary }}>
              RSVP &amp; Directions
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (template.id === 'padharo-mhare-des') {
    return (
      <div ref={ref} className={`relative overflow-hidden ${className}`} style={{ background: bg, fontSize: Math.max(5, w / 18) }}>
        <div className={`absolute inset-x-0 top-0 h-[200%] ${scroll}`}>
          {/* Screen 1: Carved Palace Door */}
          <div className="relative h-1/2 w-full overflow-hidden">
            <img
              src="/previews/padharo-mhare-des-door.jpg"
              alt={`${template.title} wedding invite preview`}
              className="block h-full w-full select-none object-cover"
              decoding="async"
              draggable="false"
            />
          </div>
          {/* Screen 2: Royal Itinerary */}
          <div className="relative flex h-1/2 w-full flex-col items-center justify-center px-[9%] text-center" style={{ background: bg }}>
            <p className="text-[0.5em] font-bold uppercase tracking-[0.25em]" style={{ color: sub }}>Padharo Mhare Des</p>
            <p className="mb-[0.8em] font-serif text-[1.4em]" style={{ color: primary }}>Royal Events</p>
            {[['Mehendi', '13 Feb · 11 AM'], ['Sangeet', '13 Feb · 7 PM'], ['Baraat', '14 Feb · 4 PM'], ['Pheras', '14 Feb · 8 PM']].map(([n, t], i) => (
              <div key={n} className="mb-[0.45em] flex w-full items-center gap-[0.55em] rounded-[0.55em] px-[0.65em] py-[0.5em] text-left" style={{ background: card }}>
                <span className="h-[0.65em] w-[0.65em] shrink-0 rounded-full" style={{ background: [accent, '#7aa36a', primary, '#b8893e'][i] }} />
                <span className="flex-1 text-[0.72em] font-bold" style={{ color: ink }}>{n}</span>
                <span className="text-[0.56em]" style={{ color: sub }}>{t}</span>
              </div>
            ))}
            <div className="mt-[0.7em] rounded-full px-[1.3em] py-[0.5em] text-[0.65em] font-bold text-white" style={{ background: primary }}>
              RSVP &amp; Directions
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (template.image) {
    return (
      <div ref={ref} className={`relative overflow-hidden ${className}`} style={{ background: bg }}>
        <div className={`absolute inset-x-0 top-0 ${scroll}`}>
          <img src={template.image} alt={`${template.title} wedding invite preview`} className="block w-full select-none" loading="lazy" decoding="async" draggable="false" />
        </div>
      </div>
    );
  }

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`} style={{ background: bg, fontSize: Math.max(5, w / 22) }}>
      <div className={`absolute inset-x-0 top-0 ${scroll}`}>
        {/* ── screen 1 ── */}
        <div className="relative flex aspect-[9/16] w-full flex-col items-center justify-center text-center">
          <Corner color={accent} className="absolute left-[3%] top-[2%] w-[34%]" />
          <Corner color={accent} className="absolute bottom-[2%] right-[3%] w-[34%] rotate-180" />
          <svg viewBox="0 0 100 160" className="absolute inset-[6%] h-[88%] w-[88%]" preserveAspectRatio="none">
            <path d="M4 158 V40 Q4 4 50 4 Q96 4 96 40 V158 Z" fill="none" stroke={accent} strokeWidth=".7" vectorEffect="non-scaling-stroke" />
            <path d="M8 154 V42 Q8 9 50 9 Q92 9 92 42 V154 Z" fill="none" stroke={accent} strokeWidth=".4" opacity=".6" vectorEffect="non-scaling-stroke" />
          </svg>
          <Medallion color={accent} ink={primary} className="mb-[.8em] w-[3.6em]" />
          <p className="mb-[.6em] text-[.58em] font-bold uppercase tracking-[.25em]" style={{ color: sub }}>Together with their families</p>
          <p className="font-serif text-[2.05em] leading-[1.05]" style={{ color: dark ? accent : primary }}>{a}</p>
          <p className="my-[.15em] font-serif text-[1.2em] italic" style={{ color: accent }}>&amp;</p>
          <p className="font-serif text-[2.05em] leading-[1.05]" style={{ color: dark ? accent : primary }}>{b}</p>
          <div className="my-[.9em] h-px w-[40%]" style={{ background: accent, opacity: 0.6 }} />
          <p className="text-[.85em] font-bold tracking-[.18em]" style={{ color: ink }}>{template.weddingDate}</p>
          <p className="mt-[.25em] text-[.7em]" style={{ color: sub }}>{template.venue}</p>
          <div className="mt-[1.1em] flex gap-[.45em]">
            {[['42', 'days'], ['14', 'hrs'], ['36', 'min']].map(([n, l]) => (
              <div key={l} className="rounded-[.5em] px-[.6em] py-[.35em]" style={{ background: card }}>
                <p className="font-serif text-[1em] leading-none" style={{ color: dark ? accent : primary }}>{n}</p>
                <p className="mt-[.2em] text-[.5em] uppercase tracking-wider" style={{ color: sub }}>{l}</p>
              </div>
            ))}
          </div>
        </div>
        {/* ── screen 2 ── */}
        <div className="relative flex aspect-[9/16] w-full flex-col items-center px-[9%] pt-[14%] text-center">
          <p className="text-[.58em] font-bold uppercase tracking-[.25em]" style={{ color: sub }}>Celebrations</p>
          <p className="mb-[.9em] font-serif text-[1.5em]" style={{ color: dark ? accent : primary }}>Join us</p>
          {[['Haldi', 'Wed · 10 AM'], ['Mehendi', 'Wed · 4 PM'], ['Sangeet', 'Thu · 7 PM'], ['Pheras', 'Fri · 8 PM']].map(([n, t], i) => (
            <div key={n} className="mb-[.5em] flex w-full items-center gap-[.6em] rounded-[.6em] px-[.7em] py-[.55em] text-left" style={{ background: card }}>
              <span className="h-[.7em] w-[.7em] shrink-0 rounded-full" style={{ background: [accent, '#7aa36a', '#b0609c', primary][i] }} />
              <span className="flex-1 text-[.78em] font-bold" style={{ color: ink }}>{n}</span>
              <span className="text-[.62em]" style={{ color: sub }}>{t}</span>
            </div>
          ))}
          <div className="mt-[.5em] w-full overflow-hidden rounded-[.7em]" style={{ background: card }}>
            <svg viewBox="0 0 100 44" className="block w-full">
              <path d="M8 36 C30 30 34 12 56 16 S84 10 90 8" fill="none" stroke={accent} strokeWidth="1.6" strokeDasharray="3 3" />
              <circle cx="90" cy="8" r="3.4" fill={dark ? accent : primary} />
            </svg>
          </div>
          <div className="mt-[.8em] rounded-full px-[1.4em] py-[.55em] text-[.7em] font-bold" style={{ background: dark ? accent : primary, color: dark ? bg : '#fff' }}>
            RSVP
          </div>
        </div>
      </div>
    </div>
  );
}

function Corner({ color, className }) {
  return (
    <svg viewBox="0 0 60 60" className={className} fill="none" stroke={color} strokeWidth="1.2" strokeLinecap="round">
      <path d="M2 40 C2 18 18 2 40 2" opacity=".8" />
      <path d="M8 40 C10 24 22 10 40 8" opacity=".5" />
      <path d="M14 22 c-4 -6 2 -12 8 -8 c4 3 0 9 -4 7" />
      <circle cx="26" cy="14" r="2.2" fill={color} stroke="none" />
      <circle cx="12" cy="30" r="1.6" fill={color} stroke="none" />
    </svg>
  );
}

function Medallion({ color, ink, className }) {
  return (
    <svg viewBox="0 0 40 40" className={className}>
      <circle cx="20" cy="20" r="18" fill="none" stroke={color} strokeWidth="1" />
      <circle cx="20" cy="20" r="14.5" fill="none" stroke={color} strokeWidth=".6" strokeDasharray="1.4 1.6" />
      {[...Array(8)].map((_, i) => (
        <ellipse key={i} cx="20" cy="11.5" rx="2.2" ry="4.2" fill={color} opacity=".85" transform={`rotate(${i * 45} 20 20)`} />
      ))}
      <circle cx="20" cy="20" r="3.4" fill={ink} />
    </svg>
  );
}
