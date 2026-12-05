// ─────────────────────────────────────────────────────────────
// Template catalogue (19 designs).
//  • image   → card preview (two screens stacked: opening + first page) in /public/previews/
//  • demoUrl → protected live demo served via /api/preview
//  • price   → change per template if needed
// ─────────────────────────────────────────────────────────────
export const CATEGORIES = [
  { id: null, label: 'All' },
  { id: 'royal-heritage', label: 'Royal & Heritage' },
  { id: 'traditional-art', label: 'Traditional Art' },
  { id: 'floral-pastel', label: 'Floral & Pastel' },
  { id: 'modern-luxe', label: 'Modern Luxe' },
  { id: 'south-indian', label: 'South Indian' },
];

export const TEMPLATES = [
  {
    id: 'padharo-mhare-des', title: 'Padharo Mhare Des', price: '₹1,499',
    category: 'royal-heritage', categoryLabel: 'Royal & Heritage',
    description: 'A painted old-city Jaipur street unfolds on khadi cloth — decorated rickshaw rides, palace jharokhas, and royal Rajasthani storytelling.',
    image: '/previews/padharo-mhare-des.webp', demoUrl: '/demos/padharo-mhare-des.html',
    theme: { primary: '#7a2230', accent: '#b8893e', bg: '#fdf6ea' },
  },
  {
    id: 'ayodhya-shubh-vivah', title: 'Shubh Vivah Ayodhya', price: '₹1,499',
    category: 'royal-heritage', categoryLabel: 'Royal & Heritage',
    description: 'Carved temple doors open to painted scenes of Ayodhya at dawn, peacock gardens, sacred mandap, and a lotus-lake finale.',
    image: '/previews/ayodhya-shubh-vivah.webp', demoUrl: '/demos/ayodhya-shubh-vivah.html',
    theme: { primary: '#b5452a', accent: '#b8893e', bg: '#fdf6ea' },
  },
  {
    id: 'wine-blush-book', title: 'Wine & Blush', price: '₹599',
    category: 'royal-heritage', categoryLabel: 'Royal & Heritage',
    description: 'A wine-velvet book opens on blush pages, with roses, gold detailing and a scroll that unrolls the date.',
    image: '/previews/wine-blush-book.jpg', demoUrl: '/demos/wine-blush-book.html',
    theme: { primary: '#6b1d2e', accent: '#c9a227', bg: '#f8ede9' },
  },
  {
    id: 'rajasthani-palace', title: 'Rajasthani Palace', price: '₹599',
    category: 'royal-heritage', categoryLabel: 'Royal & Heritage',
    description: 'Carved palace doors swing open to a courtyard of lanterns, jharokhas and marigold strings.',
    image: '/previews/rajasthani-palace.jpg', demoUrl: '/demos/rajasthani-palace.html',
    theme: { primary: '#8c1c13', accent: '#c8962e', bg: '#fbefdc' },
  },
  {
    id: 'mughal-emerald', title: 'Mughal Emerald', price: '₹599',
    category: 'royal-heritage', categoryLabel: 'Royal & Heritage',
    description: 'An emerald jaali box lifts open to reveal Mughal arches, gold inlay and garden blooms.',
    image: '/previews/mughal-emerald.jpg', demoUrl: '/demos/mughal-emerald.html',
    theme: { primary: '#0b4a3a', accent: '#c9a227', bg: '#e9f2ec' },
  },
  {
    id: 'south-indian-temple', title: 'South Indian Temple', price: '₹599',
    category: 'south-indian', categoryLabel: 'South Indian',
    description: 'Ring the temple bell and the gopuram doors open — banana leaves, kolam and temple gold.',
    image: '/previews/south-indian-temple.jpg', demoUrl: '/demos/south-indian-temple.html',
    theme: { primary: '#8f1d1d', accent: '#d39b45', bg: '#fbf1df' },
  },
  {
    id: 'pastel-floral', title: 'Pastel Floral', price: '₹599',
    category: 'floral-pastel', categoryLabel: 'Floral & Pastel',
    description: 'A sage-green book of blush roses and wildflowers, soft and romantic from the first tap.',
    image: '/previews/pastel-floral.jpg', demoUrl: '/demos/pastel-floral.html',
    theme: { primary: '#b3476b', accent: '#e59bb2', bg: '#fcf0f3' },
  },
  {
    id: 'celestial-night', title: 'Celestial Night', price: '₹599',
    category: 'modern-luxe', categoryLabel: 'Modern Luxe',
    description: 'Midnight blue and gold constellations — the stars light up as your story unfolds.',
    image: '/previews/celestial-night.jpg', demoUrl: '/demos/celestial-night.html',
    theme: { primary: '#f1d58a', accent: '#d9b25a', bg: '#121a33' },
  },
  {
    id: 'pichwai-lotus', title: 'Pichwai Lotus', price: '₹599',
    category: 'traditional-art', categoryLabel: 'Traditional Art',
    description: 'Lotus ponds, sacred cows and temple greens painted in the Pichwai tradition.',
    image: '/previews/pichwai-lotus.jpg', demoUrl: '/demos/pichwai-lotus.html',
    theme: { primary: '#0f5c55', accent: '#e39a2d', bg: '#e7f1ec' },
  },
  {
    id: 'henna-art', title: 'Henna Art', price: '₹599',
    category: 'traditional-art', categoryLabel: 'Traditional Art',
    description: 'Mehendi mandalas and paisleys that draw themselves, line by line, as guests scroll.',
    image: '/previews/henna-art.jpg', demoUrl: '/demos/henna-art.html',
    theme: { primary: '#6b3416', accent: '#b5733a', bg: '#f6ecdc' },
  },
  {
    id: 'marigold-sunshine', title: 'Marigold Sunshine', price: '₹599',
    category: 'floral-pastel', categoryLabel: 'Floral & Pastel',
    description: 'Haldi-yellow cheer with genda phool garlands, rickshaw maps and a petal shower.',
    image: '/previews/marigold-sunshine.jpg', demoUrl: '/demos/marigold-sunshine.html',
    theme: { primary: '#b8520a', accent: '#f2a81d', bg: '#fff5dc' },
  },
  {
    id: 'ivory-pearl', title: 'Ivory Pearl', price: '₹599',
    category: 'modern-luxe', categoryLabel: 'Modern Luxe',
    description: 'Minimal ivory and pearl strands with a soft shimmer — quiet, timeless luxury.',
    image: '/previews/ivory-pearl.jpg', demoUrl: '/demos/ivory-pearl.html',
    theme: { primary: '#4a423c', accent: '#b9a173', bg: '#f8f5f0' },
  },
  {
    id: 'madhubani', title: 'Madhubani', price: '₹599',
    category: 'traditional-art', categoryLabel: 'Traditional Art',
    description: 'Hand-painted Mithila fish, peacocks and suns in bold red, turmeric and leaf green.',
    image: '/previews/madhubani.jpg', demoUrl: '/demos/madhubani.html',
    theme: { primary: '#b22222', accent: '#f2b705', bg: '#f8efdc' },
  },
  {
    id: 'art-deco-noir', title: 'Art Deco Noir', price: '₹599',
    category: 'modern-luxe', categoryLabel: 'Modern Luxe',
    description: 'Black lacquer and champagne gold — fans, sunbursts and gold lines racing across the screen.',
    image: '/previews/art-deco-noir.jpg', demoUrl: '/demos/art-deco-noir.html',
    theme: { primary: '#ecd08a', accent: '#d4af37', bg: '#141414' },
  },
  {
    id: 'lavender-watercolour', title: 'Lavender Watercolour', price: '₹599',
    category: 'floral-pastel', categoryLabel: 'Floral & Pastel',
    description: 'Dreamy lavender washes, wildflowers and dried-lavender bunches in soft watercolour.',
    image: '/previews/lavender-watercolour.jpg', demoUrl: '/demos/lavender-watercolour.html',
    theme: { primary: '#5b4570', accent: '#b8a1d9', bg: '#f3eef8' },
  },
  {
    id: 'bandhani-mirror', title: 'Bandhani Mirror', price: '₹599',
    category: 'traditional-art', categoryLabel: 'Traditional Art',
    description: 'Red bandhani with Kutch mirror-work, a toran of tassels and a garba-night glow.',
    image: '/previews/bandhani-mirror.jpg', demoUrl: '/demos/bandhani-mirror.html',
    theme: { primary: '#c1121f', accent: '#f4a300', bg: '#fbf5e9' },
  },
  {
    id: 'peacock-royale', title: 'Peacock Royale', price: '₹599',
    category: 'royal-heritage', categoryLabel: 'Royal & Heritage',
    description: 'Peacock teal and gold — a tail fans open behind the page and a peacock struts to the venue.',
    image: '/previews/peacock-royale.jpg', demoUrl: '/demos/peacock-royale.html',
    theme: { primary: '#0a3d62', accent: '#d4af37', bg: '#e6f3f1' },
  },
  {
    id: 'vintage-wax-seal', title: 'Vintage Wax Seal', price: '₹599',
    category: 'royal-heritage', categoryLabel: 'Royal & Heritage',
    description: 'An aged-leather book closed with a wax seal that cracks open onto parchment and dried roses.',
    image: '/previews/vintage-wax-seal.jpg', demoUrl: '/demos/vintage-wax-seal.html',
    theme: { primary: '#6b1d1d', accent: '#a67c2e', bg: '#efe3c8' },
  },
  {
    id: 'tropical-beach', title: 'Tropical Beach', price: '₹599',
    category: 'floral-pastel', categoryLabel: 'Floral & Pastel',
    description: 'A rattan book behind palm leaves, frangipani, polaroids on a rope and a sunset by the sea.',
    image: '/previews/tropical-beach.jpg', demoUrl: '/demos/tropical-beach.html',
    theme: { primary: '#0f5257', accent: '#7cc6b8', bg: '#f6ead0' },
  },
];
