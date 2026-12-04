import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { trackEvent } from './lib/metaPixel';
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

// Lazy-loaded interactive views so initial landing bundle stays small and fast
const TemplateProductPage = lazy(() => import('./components/TemplateProductPage'));
const FullScreenDemo = lazy(() => import('./components/FullScreenDemo'));
const CheckoutModal = lazy(() => import('./components/CheckoutModal'));
const TermsPage = lazy(() => import('./components/TermsPage'));
const PrivacyPage = lazy(() => import('./components/PrivacyPage'));

export default function App() {
  const [page, setPage] = useState(null); // template shown on its own page
  const [legalPage, setLegalPage] = useState(null); // 'terms' | 'privacy' | null
  const [demo, setDemo] = useState(null); // template open in the live demo
  const [order, setOrder] = useState(null); // template in the order popup
  const firstView = useRef(true);

  useEffect(() => {
    if (firstView.current) {
      firstView.current = false;
      return;
    }
    trackEvent('PageView');
  }, [page?.id, legalPage]);

  const openPage = (t) => { setLegalPage(null); setPage(t); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const openTerms = () => { setPage(null); setLegalPage('terms'); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const openPrivacy = () => { setPage(null); setLegalPage('privacy'); window.scrollTo({ top: 0, behavior: 'smooth' }); };

  // When on a template/legal page, nav links first return to the home page, then scroll.
  const goHome = (hash) => {
    setPage(null);
    setLegalPage(null);
    requestAnimationFrame(() => {
      const el = hash && hash !== '#top' ? document.querySelector(hash) : null;
      if (el) el.scrollIntoView({ behavior: 'smooth' });
      else window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  };

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip">
      <Navbar onHome={page || legalPage ? goHome : null} />
      <main className="flex-1">
        {legalPage === 'terms' ? (
          <Suspense fallback={<div className="wrap py-20 text-center text-sm text-muted">Loading...</div>}>
            <TermsPage onBack={() => goHome('#top')} />
          </Suspense>
        ) : legalPage === 'privacy' ? (
          <Suspense fallback={<div className="wrap py-20 text-center text-sm text-muted">Loading...</div>}>
            <PrivacyPage onBack={() => goHome('#top')} />
          </Suspense>
        ) : page ? (
          <Suspense fallback={<div className="wrap py-20 text-center text-sm text-muted">Loading template...</div>}>
            <TemplateProductPage template={page} onBack={() => goHome('#templates')} onOpen={openPage} onDemo={setDemo} onBuy={setOrder} />
          </Suspense>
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
      <Footer onHome={page || legalPage ? goHome : null} onTerms={openTerms} onPrivacy={openPrivacy} />

      <Suspense fallback={null}>
        <AnimatePresence>{demo && <FullScreenDemo template={demo} onClose={() => setDemo(null)} onBuy={setOrder} />}</AnimatePresence>
        <AnimatePresence>{order && <CheckoutModal template={order} onClose={() => setOrder(null)} />}</AnimatePresence>
      </Suspense>
    </div>
  );
}
