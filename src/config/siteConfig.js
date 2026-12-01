// ─────────────────────────────────────────────────────────────
// Kreative Studio – site settings. Change these values only.
// ─────────────────────────────────────────────────────────────
export const SITE_CONFIG = {
  brandName: 'Kreative Studio',
  tagline: 'Interactive wedding invitation websites',
  supportEmail: 'hello@kreativestudio.com',

  // Your business WhatsApp number with country code, no + or spaces (e.g. 919876543210)
  whatsappNumber: '919876543210',

  // Old price: defaultPrice: '₹3,999',
  defaultPrice: '₹599',

  // Social links (leave '' to hide an icon)
  instagram: 'https://instagram.com',
  youtube: '',

  // Online payment – keep false until Razorpay is ready. When false, "Get template"
  // sends the order straight to WhatsApp.
  enableOnlinePayment: false,
  razorpayKeyId: '', // e.g. rzp_live_xxxxxxxx
};

// Real reviews only. Add them here after customers send feedback, e.g.
// { quote: 'Our relatives loved it!', couple: 'Rohan & Ananya', city: 'Mumbai' }
// The reviews section stays hidden while this list is empty.
export const REVIEWS = [];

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
