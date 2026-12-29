'use client';

import { useState, useCallback, useSyncExternalStore } from 'react';
import { AnimatePresence } from 'framer-motion';
import Header from '@/components/common/Header';
import Footer from '@/components/common/Footer';
import Hero from '@/components/sections/Hero';
import AiDemo from '@/components/sections/AiDemo';
import Features from '@/components/sections/Features';
import HowItWorks from '@/components/sections/HowItWorks';
import WhyDubFlow from '@/components/sections/WhyDubFlow';
import Languages from '@/components/sections/Languages';
import FAQ from '@/components/sections/FAQ';
import FinalCTA from '@/components/sections/FinalCTA';
import LoginModal from '@/components/auth/LoginModal';
import SignupModal from '@/components/auth/SignupModal';

const subscribeTheme = (callback) => {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class'],
  });
  return () => observer.disconnect();
};

const getThemeSnapshot = () => document.documentElement.classList.contains('dark');
const getServerThemeSnapshot = () => undefined;

export default function Home() {
  const isDark = useSyncExternalStore(subscribeTheme, getThemeSnapshot, getServerThemeSnapshot);
  const [activeModal, setActiveModal] = useState(null);

  const toggleTheme = useCallback(() => {
    const newDark = !document.documentElement.classList.contains('dark');
    document.documentElement.classList.toggle('dark', newDark);
    try {
      localStorage.setItem('dubflow-theme', newDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors (e.g., restricted browsing contexts).
    }
  }, []);

  const openLogin = useCallback(() => setActiveModal('login'), []);
  const openSignup = useCallback(() => setActiveModal('signup'), []);
  const closeModals = useCallback(() => setActiveModal(null), []);

  return (
    <div className="min-h-screen theme-bg-main theme-text-primary transition-colors duration-200">
      <Header
        isDark={isDark}
        onToggleTheme={toggleTheme}
        onOpenLogin={openLogin}
        onOpenSignup={openSignup}
      />
      <main>
        <Hero onOpenSignup={openSignup} />
        <AiDemo />
        <WhyDubFlow />
        <Languages />
        <Features />
        <HowItWorks />
        <FAQ />
        <FinalCTA onOpenSignup={openSignup} />
      </main>
      <Footer />

      <AnimatePresence>
        {activeModal === 'login' && (
          <LoginModal
            key="login-modal"
            onClose={closeModals}
            onSwitchToSignup={openSignup}
          />
        )}
        {activeModal === 'signup' && (
          <SignupModal
            key="signup-modal"
            onClose={closeModals}
            onSwitchToLogin={openLogin}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
