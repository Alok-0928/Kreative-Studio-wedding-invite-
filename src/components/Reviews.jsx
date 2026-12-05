import React from 'react';
import { Heart } from 'lucide-react';
import Reveal from './Reveal';
import { REVIEWS } from '../config/siteConfig';

/* Shows real reviews from siteConfig.REVIEWS. Hidden while the list is empty. */
export default function Reviews() {
  if (!REVIEWS.length) return null;
  return (
    <section id="reviews" className="relative py-20 sm:py-28">
      <div className="wrap">
        <Reveal className="mx-auto max-w-[640px] text-center">
          <span className="eyebrow">Kind words</span>
          <h2 className="h2 mt-4">From our couples</h2>
        </Reveal>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {REVIEWS.map((r, i) => (
            <Reveal key={i} delay={i * 0.08}>
              <figure className="card flex h-full flex-col justify-between p-7">
                <div>
                  <Heart className="h-5 w-5 fill-maroon text-maroon" />
                  <blockquote className="mt-4 font-serif text-[20px] leading-snug text-ink">“{r.quote}”</blockquote>
                </div>
                <figcaption className="mt-6 flex items-center gap-3.5 border-t border-ink/[.06] pt-4">
                  {r.image && (
                    <img
                      src={r.image}
                      alt={r.couple}
                      loading="lazy"
                      decoding="async"
                      className="h-11 w-11 shrink-0 rounded-full border border-maroon/20 object-cover"
                    />
                  )}
                  <div className="text-[13px] leading-tight">
                    <p className="font-bold text-ink">{r.couple}</p>
                    {r.city && <p className="mt-0.5 text-[12px] text-muted">{r.city}</p>}
                  </div>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
