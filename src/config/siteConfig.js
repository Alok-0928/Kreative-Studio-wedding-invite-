// ─────────────────────────────────────────────────────────────
// Kreative Studio – site settings. Change these values only.
// ─────────────────────────────────────────────────────────────
export const SITE_CONFIG = {
  brandName: 'Kreative Studio',
  tagline: 'Interactive wedding invitation websites',
  supportEmail: 'kreative.studio004@gmail.com',

  // Business WhatsApp number (set VITE_WHATSAPP_NUMBER in .env / Vercel env vars, digits only e.g. 919876543210)
  // Old hardcoded placeholder removed: whatsappNumber: '919876543210',
  whatsappNumber: (import.meta.env.VITE_WHATSAPP_NUMBER || '').replace(/[^0-9]/g, ''),

  // Old price: defaultPrice: '₹3,999',
  defaultPrice: '₹599',

  // Social links (leave '' to hide an icon)
  instagram: 'https://www.instagram.com/kreative._.studio/',
  youtube: '',

  // Online payment – set VITE_ENABLE_ONLINE_PAYMENT=true and VITE_RAZORPAY_KEY_ID in Vercel env vars
  // Old static flags replaced by env-driven config for Vercel deploy:
  // enableOnlinePayment: false,
  // razorpayKeyId: '', // e.g. rzp_live_xxxxxxxx
  enableOnlinePayment: import.meta.env.VITE_ENABLE_ONLINE_PAYMENT === 'true',
  razorpayKeyId: import.meta.env.VITE_RAZORPAY_KEY_ID || '',
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || '/api',
};

// Couple testimonials migrated from previous version.
// Old empty list: export const REVIEWS = [];
export const REVIEWS = [
  {
    quote: "We ditched the boring video invite — and our guests couldn't stop sharing ours.",
    couple: 'Rohan & Ananya',
    city: 'Mumbai',
    image: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=240&q=80',
  },
  {
    quote: 'Our parents wanted traditional. We wanted modern. This gave us both.',
    couple: 'Varun & Sanjana',
    city: 'Jaipur',
    image: 'https://images.unsplash.com/photo-1610173827043-9db50e0d8ef9?auto=format&fit=crop&w=240&q=80',
  },
  {
    quote: "We thought it'd be complicated. It was easier than ordering food on Zomato.",
    couple: 'Aditya & Meera',
    city: 'Delhi NCR',
    image: 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=240&q=80',
  },
  {
    quote: 'This invite got more attention than our engagement photos.',
    couple: 'Kunal & Natasha',
    city: 'Udaipur',
    image: 'https://images.unsplash.com/photo-1623091411395-09e79fdbfcf3?auto=format&fit=crop&w=240&q=80',
  },
  {
    quote: 'We spent less on this template than on one mehendi outfit — and it impressed more people.',
    couple: 'Siddharth & Rhea',
    city: 'Bengaluru',
    image: 'https://images.unsplash.com/photo-1604335399105-a0c585fd81a1?auto=format&fit=crop&w=240&q=80',
  },
  {
    quote: "Finally — an invite people actually remember (and don't just skip).",
    couple: 'Kabir & Tanya',
    city: 'Chandigarh',
    image: 'https://images.unsplash.com/photo-1591604466107-ec97de577aff?auto=format&fit=crop&w=240&q=80',
  },
];

export const FAQS = [
  {
    q: 'Do I need any technical skills?',
    a: 'None at all. Pick a design, send us your names, dates, venues and photos on WhatsApp, and we set everything up for you.',
  },
  {
    q: 'How do I place an order?',
    a: 'Tap "Get template" on any design and complete the payment. You are then taken to WhatsApp with your order already filled in, where you send us your details.',
  },
  {
    q: 'How long does it take?',
    a: 'Your invite is ready within 12 hours of receiving all your details on WhatsApp. If you need it sooner, just tell us.',
  },
  {
    q: 'What details do you need from us?',
    a: "Couple and parents' names, the date and time of every function, venue names and Google Maps links, dress codes, your photos and (optionally) a song you love.",
  },
  {
    q: 'Can we change details after the invite goes live?',
    a: 'Yes. Plans change before weddings — message us on WhatsApp and we update the same link, so guests always see the latest details.',
  },
  {
    q: 'Will it work for our older relatives?',
    a: 'Every design is built for phones first, with large readable text, one-tap directions and no app or login needed. It opens straight from WhatsApp.',
  },
  {
    q: 'Can we use our own domain name?',
    a: 'Yes, you can connect a custom domain like aaravweddsdiya.com. Tell us on WhatsApp and we will guide you.',
  },
];
