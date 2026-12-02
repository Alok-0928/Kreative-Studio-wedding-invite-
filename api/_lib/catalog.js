/**
 * Authoritative server-side template catalog.
 * Payment routes derive prices strictly from this map, never from client requests.
 */

export const TEMPLATE_CATALOG = Object.freeze({
  'padharo-mhare-des': { id: 'padharo-mhare-des', title: 'Padharo Mhare Des', amountPaise: 199900, currency: 'INR' },
  'ayodhya-shubh-vivah': { id: 'ayodhya-shubh-vivah', title: 'Shubh Vivah Ayodhya', amountPaise: 199900, currency: 'INR' },
  'wine-blush-book': { id: 'wine-blush-book', title: 'Wine & Blush', amountPaise: 59900, currency: 'INR' },
  'rajasthani-palace': { id: 'rajasthani-palace', title: 'Rajasthani Palace', amountPaise: 59900, currency: 'INR' },
  'mughal-emerald': { id: 'mughal-emerald', title: 'Mughal Emerald', amountPaise: 59900, currency: 'INR' },
  'south-indian-temple': { id: 'south-indian-temple', title: 'South Indian Temple', amountPaise: 59900, currency: 'INR' },
  'pastel-floral': { id: 'pastel-floral', title: 'Pastel Floral', amountPaise: 59900, currency: 'INR' },
  'celestial-night': { id: 'celestial-night', title: 'Celestial Night', amountPaise: 59900, currency: 'INR' },
  'pichwai-lotus': { id: 'pichwai-lotus', title: 'Pichwai Lotus', amountPaise: 59900, currency: 'INR' },
  'henna-art': { id: 'henna-art', title: 'Henna Art', amountPaise: 59900, currency: 'INR' },
  'marigold-sunshine': { id: 'marigold-sunshine', title: 'Marigold Sunshine', amountPaise: 59900, currency: 'INR' },
  'ivory-pearl': { id: 'ivory-pearl', title: 'Ivory Pearl', amountPaise: 59900, currency: 'INR' },
  madhubani: { id: 'madhubani', title: 'Madhubani', amountPaise: 59900, currency: 'INR' },
  'art-deco-noir': { id: 'art-deco-noir', title: 'Art Deco Noir', amountPaise: 59900, currency: 'INR' },
  'lavender-watercolour': { id: 'lavender-watercolour', title: 'Lavender Watercolour', amountPaise: 59900, currency: 'INR' },
  'bandhani-mirror': { id: 'bandhani-mirror', title: 'Bandhani Mirror', amountPaise: 59900, currency: 'INR' },
  'peacock-royale': { id: 'peacock-royale', title: 'Peacock Royale', amountPaise: 59900, currency: 'INR' },
  'vintage-wax-seal': { id: 'vintage-wax-seal', title: 'Vintage Wax Seal', amountPaise: 59900, currency: 'INR' },
  'tropical-beach': { id: 'tropical-beach', title: 'Tropical Beach', amountPaise: 59900, currency: 'INR' },
});

/**
 * Looks up a template by strict allowlist ID.
 * @param {unknown} templateId
 */
export function getCatalogTemplate(templateId) {
  if (typeof templateId !== 'string') return null;
  const clean = templateId.trim();
  if (!Object.prototype.hasOwnProperty.call(TEMPLATE_CATALOG, clean)) return null;
  return TEMPLATE_CATALOG[clean];
}
