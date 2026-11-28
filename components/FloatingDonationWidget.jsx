'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, X, Sparkles, ChevronDown, ArrowRight, ShieldCheck } from 'lucide-react';
import { usePathname } from 'next/navigation';

export default function FloatingDonationWidget() {
  const pathname = usePathname();
  const [isMinimized, setIsMinimized] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  // Hide on donate page itself to avoid duplication
  const isDonatePage = pathname?.startsWith('/donate');

  // Check localStorage for minimized preference
  useEffect(() => {
    try {
      const stored = localStorage.getItem('shlokvani_donation_widget_minimized');
      if (stored === 'true') {
        setIsMinimized(true);
      }
    } catch (e) {
      console.warn(e);
    }
  }, []);

  const toggleMinimize = () => {
    const nextState = !isMinimized;
    setIsMinimized(nextState);
    try {
      localStorage.setItem('shlokvani_donation_widget_minimized', String(nextState));
    } catch (e) {
      console.warn(e);
    }
  };

  if (isDonatePage || !isVisible) return null;

  return (
    <div className="fixed bottom-20 sm:bottom-6 left-3 sm:left-6 z-40 select-none">
      <AnimatePresence mode="wait">
        {isMinimized ? (
          /* Minimized Floating Pill Button */
          <motion.button
            key="minimized"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={toggleMinimize}
            className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-gradient-to-r from-amber-500 via-saffron-600 to-orange-600 text-white shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 transition-all text-xs font-semibold border border-white/30 backdrop-blur-md group"
            title="श्लोकवाणी धर्म सेवा में दान करें"
          >
            <Heart className="w-4 h-4 fill-white text-white group-hover:scale-110 transition-transform" />
            <span className="font-devanagari font-bold">दान सेवा</span>
            <span className="w-2 h-2 rounded-full bg-amber-300 animate-pulse" />
          </motion.button>
        ) : (
          /* Expanded Floating Donation Small Card */
          <motion.div
            key="expanded"
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="w-72 sm:w-80 bg-white/98 backdrop-blur-md rounded-2xl p-4 sm:p-5 border border-amber-200/90 shadow-2xl relative overflow-hidden"
          >
            {/* Top decorative gradient bar */}
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-400 via-saffron-500 to-orange-500" />

            {/* Header with Close / Minimize button */}
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-1.5">
                <span className="w-6 h-6 rounded-full bg-saffron-100 text-saffron-600 flex items-center justify-center text-xs font-devanagari font-bold">
                  ॐ
                </span>
                <span className="text-xs font-bold text-gray-900 font-devanagari">
                  श्लोकवाणी धर्म सेवा
                </span>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={toggleMinimize}
                  className="p-1 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
                  title="छोटा करें (Minimize)"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setIsVisible(false)}
                  className="p-1 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
                  title="बंद करें"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Content text */}
            <p className="text-xs text-gray-600 leading-relaxed font-devanagari mb-3">
              विज्ञापन-मुक्त गीता ज्ञान व हिंदी ऑडियो सेवा को निरंतर रखने में अपना पावन सहयोग दें।
            </p>

            {/* Quick Amount Options */}
            <div className="grid grid-cols-3 gap-2 mb-3">
              {[51, 101, 501].map((amt) => (
                <Link
                  key={amt}
                  href={`/donate`}
                  className="py-1.5 px-2 rounded-xl border border-gray-200 hover:border-saffron-400 hover:bg-saffron-50/50 text-center text-xs font-bold text-gray-800 transition-all flex flex-col items-center"
                >
                  <span className="text-saffron-700">₹{amt}</span>
                  <span className="text-[10px] text-gray-400 font-normal">सहयोग</span>
                </Link>
              ))}
            </div>

            {/* Call to action button */}
            <Link
              href="/donate"
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-saffron-600 to-amber-600 hover:from-saffron-700 hover:to-amber-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md hover:shadow-lg transition-all group"
            >
              <Heart className="w-3.5 h-3.5 fill-white text-white group-hover:scale-110 transition-transform" />
              <span>सहयोग दान करें (Donate via Razorpay)</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </Link>

            {/* Security badge footer */}
            <div className="flex items-center justify-center gap-1 mt-2.5 text-[10px] text-gray-400">
              <ShieldCheck className="w-3 h-3 text-emerald-600" />
              <span>100% सुरक्षित • UPI व कार्ड द्वारा</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
