import React, { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Marquee from './components/Marquee';
import TemplateGrid from './components/TemplateGrid';
import Features from './components/Features';
import HowItWorks from './components/HowItWorks';
import Pricing from './components/Pricing';
import Reviews from './components/Reviews';
import FAQ from './components/FAQ';
import Footer from './components/Footer';
import TemplateProductPage from './components/TemplateProductPage';
import FullScreenDemo from './components/FullScreenDemo';
import CheckoutModal from './components/CheckoutModal';

export default function App() {
  const [page, setPage] = useState(null); // template shown on its own page
  const [demo, setDemo] = useState(null); // template open in the live demo
  const [order, setOrder] = useState(null); // template in the order popup

  const openPage = (t) => { setPage(t); window.scrollTo({ top: 0, behavior: 'smooth' }); };

  // When on a template page, nav links first return to the home page, then scroll.
  const goHome = (hash) => {
    setPage(null);
    requestAnimationFrame(() => {
      const el = hash && hash !== '#top' ? document.querySelector(hash) : null;
      if (el) el.scrollIntoView({ behavior: 'smooth' });
      else window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  };

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip">
      <Navbar onHome={page ? goHome : null} />
      <main className="flex-1">
        {page ? (
          <TemplateProductPage template={page} onBack={() => goHome('#templates')} onOpen={openPage} onDemo={setDemo} onBuy={setOrder} />
        ) : (
          <>
            <Hero />
            <Marquee />
            <TemplateGrid onOpen={openPage} onDemo={setDemo} onBuy={setOrder} />
            <Features />
            <HowItWorks />
            <Pricing />
            <Reviews />
            <FAQ />
          </>
        )}
      </main>
      <Footer onHome={page ? goHome : null} />

      <AnimatePresence>{demo && <FullScreenDemo template={demo} onClose={() => setDemo(null)} onBuy={setOrder} />}</AnimatePresence>
      <AnimatePresence>{order && <CheckoutModal template={order} onClose={() => setOrder(null)} />}</AnimatePresence>
    </div>
  );
}
