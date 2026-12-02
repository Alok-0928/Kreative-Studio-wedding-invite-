import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Eye, ShoppingBag } from 'lucide-react';
import TemplatePreview from './TemplatePreview';
import { prefetchPreviewUrl } from '../lib/previewCache';

/* Compact 2-up card on phones, roomy card from tablet upwards. */
export default function TemplateCard({ template, onOpen, onDemo, onBuy }) {
  const { bg, accent } = template.theme;
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="group flex flex-col rounded-[20px] border border-ink/[.06] bg-white/80 p-1.5 shadow-soft backdrop-blur transition-shadow duration-500 hover:shadow-lift sm:rounded-[28px] sm:p-2.5"
    >
      <button
        onClick={() => onOpen(template)}
        className="relative block aspect-[4/5.4] w-full overflow-hidden rounded-[15px] text-left sm:rounded-[22px]"
        style={{ background: `radial-gradient(120% 90% at 50% 0%, ${bg}, ${accent}44)` }}
        aria-label={`View ${template.title}`}
      >
        <div className="absolute left-1/2 top-[7%] w-[64%] -translate-x-1/2 transition-transform duration-700 ease-out group-hover:-translate-y-1 group-hover:scale-[1.03] sm:w-[58%]">
          <div className="rotate-[-3deg] rounded-[16px] bg-[#16110e] p-[3px] shadow-phone transition-transform duration-700 group-hover:rotate-0 sm:rounded-[22px] sm:p-[5px]">
            <TemplatePreview template={template} mode="hover" className="aspect-[9/19.5] w-full rounded-[13px] sm:rounded-[18px]" />
          </div>
        </div>
        <span className="absolute left-3 top-3 hidden rounded-full bg-white/85 px-3 py-1 text-[10.5px] font-bold uppercase tracking-wider text-ink/70 backdrop-blur sm:inline-block">
          {template.categoryLabel}
        </span>
      </button>

      <div className="flex flex-1 flex-col px-1.5 pb-1 pt-3 sm:px-2.5 sm:pb-1.5 sm:pt-4">
        <div className="flex flex-col gap-0.5 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
          <h3 className="font-serif text-[15.5px] leading-tight text-ink sm:text-[21px]">{template.title}</h3>
          <span className="shrink-0 text-[12.5px] font-extrabold text-ink sm:pt-1 sm:text-[14px]">{template.price}</span>
        </div>
        <p className="mt-1.5 hidden text-[13.5px] leading-relaxed text-muted sm:line-clamp-2">{template.description}</p>

        {/* phone: icon buttons */}
        <div className="mt-auto flex items-center gap-1.5 pt-2.5 sm:hidden">
          <button
            onClick={() => onDemo(template)}
            onTouchStart={() => template.demoUrl && prefetchPreviewUrl(template.id)}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-ink/15 bg-white"
            aria-label={`Live demo of ${template.title}`}
          >
            <Eye className="h-4 w-4" />
          </button>
          <button onClick={() => onBuy(template)} className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full bg-ink text-[12px] font-bold text-white active:scale-[.97]">
            <ShoppingBag className="h-3.5 w-3.5" /> Order
          </button>
        </div>
        {/* tablet / desktop */}
        <div className="mt-auto hidden items-center gap-2 pt-4 sm:flex">
          <button
            onClick={() => onDemo(template)}
            onMouseEnter={() => template.demoUrl && prefetchPreviewUrl(template.id)}
            onFocus={() => template.demoUrl && prefetchPreviewUrl(template.id)}
            className="btn-light flex-1 !px-4 !py-2.5 text-[13px]"
          >
            <Eye className="h-4 w-4" /> Live demo
          </button>
          <button onClick={() => onBuy(template)} className="btn-dark flex-1 !px-4 !py-2.5 text-[13px]">
            Get template <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
