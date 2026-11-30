import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { CheckCircle2, MapPin, Music, Timer } from 'lucide-react';
import TemplatePreview from './TemplatePreview';
import { TEMPLATES } from '../data/templates';

/*
  The hero animation, played once on load (~3s), then it keeps gently floating:
   1. an ivory envelope opens its flap (wax seal on top)
   2. a phone rises out of it — the invite draws itself on screen
   3. the envelope sinks away and three template cards fan out behind the phone
   4. little "feature" chips pop in around it and bob
  Everything moves with transform/opacity only.  Mouse movement tilts the scene.
*/
const ease = [0.22, 1, 0.36, 1];
const FAN = [TEMPLATES[14], TEMPLATES[0], TEMPLATES[10]];

export default function HeroStage() {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [6, -6]), { stiffness: 120, damping: 20 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-8, 8]), { stiffness: 120, damping: 20 });

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };

  return (
    <div
      onMouseMove={onMove}
      onMouseLeave={() => { mx.set(0); my.set(0); }}
      className="relative mx-auto h-[470px] w-full max-w-[520px] sm:h-[560px]"
      style={{ perspective: 1200 }}
    >
      {/* soft glow */}
      <div className="absolute left-1/2 top-[46%] h-[340px] w-[340px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-[#f4d9d0] via-[#f7e9d6] to-[#e9efe2] blur-3xl sm:h-[440px] sm:w-[440px]" />

      <motion.div style={{ rotateX: rx, rotateY: ry, transformStyle: 'preserve-3d' }} className="absolute inset-0">
        {/* fanned template cards */}
        {FAN.map((t, i) => {
          const side = i - 1;
          return (
            <div key={t.id} className="absolute left-1/2 top-[7%] w-[132px] -translate-x-1/2 sm:top-[8%] sm:w-[168px]">
              <motion.div
                initial={{ opacity: 0, x: 0, y: 70, rotate: 0, scale: 0.85 }}
                animate={{ opacity: side === 0 ? 0 : 1, x: side * 118, y: side === 0 ? 0 : 26, rotate: side * 12, scale: 1 }}
                transition={{ duration: 1.1, delay: 2.0, ease }}
               
              >
                <div className="animate-float overflow-hidden rounded-[20px] border-[3px] border-white shadow-lift" style={{ animationDelay: `${i * -2}s` }}>
                  <TemplatePreview template={t} mode="none" className="aspect-[9/17] w-full" />
                </div>
              </motion.div>
            </div>
          );
        })}

        {/* envelope back + flap */}
        <motion.div
          initial={{ opacity: 1, y: 0 }}
          animate={{ opacity: 0, y: 90 }}
          transition={{ duration: 0.8, delay: 1.9, ease }}
          className="absolute bottom-[4%] left-1/2 -ml-[150px] h-[170px] w-[300px] sm:-ml-[170px] sm:h-[190px] sm:w-[340px]"
          style={{ perspective: 800 }}
        >
          <div className="absolute inset-0 rounded-[14px] bg-gradient-to-b from-[#efe4d3] to-[#e7d9c4] shadow-lift" />
          <motion.div
            initial={{ rotateX: 0 }}
            animate={{ rotateX: 178 }}
            transition={{ duration: 0.8, delay: 0.35, ease: [0.6, 0, 0.3, 1] }}
            className="absolute inset-x-0 top-0 h-[62%] origin-top"
            style={{ transformStyle: 'preserve-3d' }}
          >
            <div className="absolute inset-0 bg-gradient-to-b from-[#f3e9da] to-[#e9dcc6]" style={{ clipPath: 'polygon(0 0,100% 0,50% 100%)', backfaceVisibility: 'hidden' }} />
            <div className="absolute inset-0 bg-[#d9c6a8]" style={{ clipPath: 'polygon(0 0,100% 0,50% 100%)', transform: 'rotateX(180deg)', backfaceVisibility: 'hidden' }} />
            <div className="absolute left-1/2 top-[70%] grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-maroon font-serif text-[15px] italic text-[#f3d9c8] shadow-md" style={{ backfaceVisibility: 'hidden' }}>
              ks
            </div>
          </motion.div>
        </motion.div>

        {/* phone rising out of the envelope */}
        <div className="absolute bottom-[6%] left-1/2 -ml-[105px] w-[210px] sm:-ml-[122px] sm:w-[244px]">
          <motion.div
            initial={{ y: 150, opacity: 0, rotate: -2 }}
            animate={{ y: 0, opacity: 1, rotate: 0 }}
            transition={{ duration: 1.1, delay: 0.95, ease }}
          >
            <Phone />
          </motion.div>
        </div>

        {/* envelope front pocket (covers the phone while it rises) */}
        <motion.div
          initial={{ opacity: 1, y: 0 }}
          animate={{ opacity: 0, y: 90 }}
          transition={{ duration: 0.8, delay: 1.9, ease }}
          className="pointer-events-none absolute bottom-[4%] left-1/2 -ml-[150px] h-[170px] w-[300px] sm:-ml-[170px] sm:h-[190px] sm:w-[340px]"
        >
          <div className="absolute inset-0 rounded-[14px] bg-gradient-to-t from-[#efe3d1] to-[#f6eee2]" style={{ clipPath: 'polygon(0 22%,50% 64%,100% 22%,100% 100%,0 100%)' }} />
          <div className="absolute inset-x-[10%] bottom-[18%] text-center font-serif text-[13px] italic text-[#a08a6c]">You're invited</div>
        </motion.div>

        {/* floating feature chips */}
        <Chip className="left-[0%] top-[18%] sm:left-[-2%]" delay={2.5} icon={<Music className="h-3.5 w-3.5 text-maroon" />} text="Your song plays" sub="Soft fade-in" float={0} />
        <Chip className="right-[0%] top-[30%] sm:right-[-3%]" delay={2.7} icon={<CheckCircle2 className="h-3.5 w-3.5 text-sage" />} text="RSVP received" sub="Joyfully accepts" float={-1.5} />
        <Chip className="bottom-[22%] left-[0%] sm:left-[2%]" delay={2.9} icon={<MapPin className="h-3.5 w-3.5 text-gold" />} text="One-tap directions" sub="Opens Google Maps" float={-3} />
        <Chip className="bottom-[8%] right-[2%] hidden sm:flex" delay={3.1} icon={<Timer className="h-3.5 w-3.5 text-maroon" />} text="Live countdown" sub="Days · hrs · min" float={-4.5} />
      </motion.div>
    </div>
  );
}

function Chip({ className, icon, text, sub, delay, float }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.6, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.6, delay, ease: [0.3, 1.5, 0.5, 1] }}
      className={`absolute z-20 flex ${className}`}
    >
      <div className="flex animate-float items-center gap-2.5 rounded-2xl border border-ink/[.06] bg-white/90 py-2 pl-2 pr-3.5 shadow-lift backdrop-blur" style={{ animationDelay: `${float}s` }}>
        <span className="grid h-7 w-7 place-items-center rounded-xl bg-cream">{icon}</span>
        <span className="leading-tight">
          <span className="block text-[12px] font-bold text-ink">{text}</span>
          <span className="block text-[10.5px] text-muted">{sub}</span>
        </span>
      </div>
    </motion.div>
  );
}

/* ---------- the phone with a self-drawing invite ---------- */
const TARGET = new Date('2027-02-12T19:30:00+05:30').getTime();
function useCountdown() {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const s = Math.max(0, Math.floor((TARGET - now) / 1000));
  return [Math.floor(s / 86400), Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60), s % 60];
}

function Phone() {
  const [d, h, m, s] = useCountdown();
  const pad = (n) => String(n).padStart(2, '0');
  const t0 = 1.6;
  const line = (i) => ({ initial: { opacity: 0, y: 8, filter: 'blur(6px)' }, animate: { opacity: 1, y: 0, filter: 'blur(0px)' }, transition: { duration: 0.7, delay: t0 + i * 0.18, ease } });

  return (
    <div className="relative rounded-[38px] bg-[#16110e] p-[7px] shadow-phone">
      <div className="absolute left-1/2 top-[11px] z-20 h-[18px] w-[74px] -translate-x-1/2 rounded-full bg-[#16110e]" />
      <div className="relative aspect-[9/19] overflow-hidden rounded-[31px] bg-[#fbf3ea]">
        {/* falling petals */}
        {[...Array(9)].map((_, i) => (
          <span
            key={i}
            className="absolute top-0 h-[9px] w-[7px] animate-petal rounded-[60%_0_60%_0] bg-[#e7a3a0]"
            style={{ left: `${(i * 11 + 4) % 92}%`, animationDelay: `${t0 + i * 0.8}s`, animationDuration: `${6 + (i % 4)}s`, opacity: 0 }}
          />
        ))}
        {/* arch frame drawing itself */}
        <svg viewBox="0 0 100 200" className="absolute inset-[6%] h-[88%] w-[88%]" preserveAspectRatio="none">
          <motion.path
            d="M4 196 V46 Q4 4 50 4 Q96 4 96 46 V196 Z"
            fill="none"
            stroke="#c29a3a"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.6, delay: t0 - 0.3, ease: 'easeInOut' }}
          />
        </svg>
        <div className="relative flex h-full flex-col items-center justify-center px-5 text-center">
          <motion.svg viewBox="0 0 40 40" className="mb-3 w-12" {...line(0)}>
            <circle cx="20" cy="20" r="18" fill="none" stroke="#c29a3a" strokeWidth="1" />
            {[...Array(8)].map((_, i) => (
              <ellipse key={i} cx="20" cy="11.5" rx="2.2" ry="4.2" fill="#c29a3a" transform={`rotate(${i * 45} 20 20)`} />
            ))}
            <circle cx="20" cy="20" r="3.4" fill="#8a2846" />
          </motion.svg>
          <motion.p {...line(1)} className="mb-2 text-[8.5px] font-bold uppercase tracking-[.25em] text-[#8c7b6c]">Together with their families</motion.p>
          <motion.p {...line(2)} className="font-serif text-[30px] leading-none text-maroon">Aarav</motion.p>
          <motion.p {...line(3)} className="my-0.5 font-serif text-[18px] italic text-gold">&amp;</motion.p>
          <motion.p {...line(4)} className="font-serif text-[30px] leading-none text-maroon">Diya</motion.p>
          <motion.div {...line(5)} className="my-3 h-px w-16 bg-gold/70" />
          <motion.p {...line(5)} className="text-[11px] font-bold tracking-[.2em] text-ink">12 · 02 · 2027</motion.p>
          <motion.p {...line(6)} className="mt-1 text-[9.5px] text-[#8c7b6c]">The Mithila Courtyard</motion.p>
          <motion.div {...line(7)} className="mt-4 flex gap-1.5">
            {[[d, 'days'], [pad(h), 'hrs'], [pad(m), 'min'], [pad(s), 'sec']].map(([n, l]) => (
              <div key={l} className="min-w-[38px] rounded-lg bg-white/80 px-1.5 py-1.5 shadow-sm">
                <p className="font-serif text-[14px] leading-none text-maroon tabular-nums">{n}</p>
                <p className="mt-0.5 text-[7px] uppercase tracking-wider text-[#8c7b6c]">{l}</p>
              </div>
            ))}
          </motion.div>
          <motion.div {...line(8)} className="mt-4 rounded-full bg-maroon px-4 py-1.5 text-[9.5px] font-bold text-white">
            View celebrations
          </motion.div>
        </div>
      </div>
    </div>
  );
}
