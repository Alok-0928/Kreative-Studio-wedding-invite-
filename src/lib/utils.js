import { useEffect, useRef, useState } from 'react';
import { SITE_CONFIG } from '../config/siteConfig';

/** wa.me link with a pre-filled message (uses VITE_WHATSAPP_NUMBER when set) */
export const waLink = (text) => {
  const num = String(SITE_CONFIG.whatsappNumber || '').replace(/[^0-9]/g, '');
  return num
    ? `https://wa.me/${num}?text=${encodeURIComponent(text)}`
    : `https://wa.me/?text=${encodeURIComponent(text)}`;
};

/** true when a hex colour is dark (used to pick readable text colours) */
export const isDarkHex = (hex = '#ffffff') => {
  const n = parseInt(hex.replace('#', ''), 16);
  const r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  return (r * 299 + g * 587 + b * 114) / 1000 < 110;
};

/** measures an element's width (for scaling the drawn previews) */
export function useWidth() {
  const ref = useRef(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return [ref, w];
}

/** locks page scroll while a modal is open */
export function useLockScroll() {
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, []);
}
