'use client';

import React, { useEffect } from 'react';
import { useStore } from '@/store/useStore';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import FloatingAudioPlayer from '@/components/FloatingAudioPlayer';
import VerseOfDayWidget from '@/components/VerseOfDayWidget';
import FloatingDonationWidget from '@/components/FloatingDonationWidget';
import SearchModal from '@/components/SearchModal';
import CinematicIntro from '@/components/CinematicIntro';

export default function ClientProviders({ children, initialDailyVerse }) {
  const { initUserData, language } = useStore();

  useEffect(() => {
    initUserData();
  }, [initUserData]);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language || 'hi';
      document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    }
  }, [language]);

  return (
    <>
      <CinematicIntro />
      <Navbar />
      <main className="flex-grow min-h-screen">
        {children}
      </main>
      <Footer />
      <FloatingAudioPlayer />
      <VerseOfDayWidget initialVerse={initialDailyVerse} />
      <FloatingDonationWidget />
      <SearchModal />
    </>
  );
}
