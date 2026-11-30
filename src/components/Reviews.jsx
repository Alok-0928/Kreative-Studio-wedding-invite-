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
              <figure className="card h-full p-7">
                <Heart className="h-5 w-5 fill-maroon text-maroon" />
                <blockquote className="mt-4 font-serif text-[20px] leading-snug text-ink">“{r.quote}”</blockquote>
                <figcaption className="mt-5 text-[13px] font-bold text-muted">
                  {r.couple}{r.city ? ` · ${r.city}` : ''}
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
