/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Manrope', 'system-ui', 'sans-serif'],
        serif: ['Fraunces', 'Georgia', 'serif'],
      },
      colors: {
        ivory: '#fbf8f3',
        cream: '#f5efe6',
        blush: '#f6e6e0',
        ink: '#1f1a17',
        muted: '#6b625b',
        maroon: '#8a2846',
        gold: '#c29a3a',
        sage: '#7d8f6a',
      },
      boxShadow: {
        soft: '0 1px 2px rgba(31,26,23,.04), 0 8px 24px -12px rgba(31,26,23,.12)',
        lift: '0 2px 4px rgba(31,26,23,.04), 0 24px 48px -20px rgba(31,26,23,.28)',
        phone: '0 30px 60px -20px rgba(31,26,23,.45), 0 0 0 1px rgba(31,26,23,.06)',
      },
      keyframes: {
        marquee: { to: { transform: 'translateX(-50%)' } },
        float: { '50%': { transform: 'translateY(-10px)' } },
        petal: {
          '0%': { transform: 'translate3d(0,-20px,0) rotate(0deg)', opacity: '0' },
          '10%': { opacity: '1' },
          '100%': { transform: 'translate3d(30px,560px,0) rotate(260deg)', opacity: '0' },
        },
        autoscroll: { '0%,12%': { transform: 'translateY(0)' }, '45%,62%': { transform: 'translateY(-50%)' }, '95%,100%': { transform: 'translateY(0)' } },
        eq: { '0%,100%': { transform: 'scaleY(.35)' }, '50%': { transform: 'scaleY(1)' } },
      },
      animation: {
        marquee: 'marquee 38s linear infinite',
        float: 'float 6s ease-in-out infinite',
        autoscroll: 'autoscroll 11s ease-in-out infinite',
        eq: 'eq 1s ease-in-out infinite',
        petal: 'petal 7s linear infinite',
      },
    },
  },
  plugins: [],
};
