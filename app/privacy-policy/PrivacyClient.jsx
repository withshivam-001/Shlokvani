'use client';

import React from 'react';
import { useStore } from '@/store/useStore';
import { getTranslation } from '@/lib/i18n';

export default function PrivacyClient() {
  const { language } = useStore();
  const t = getTranslation(language);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
      <h1 className="text-3xl font-bold font-devanagari text-gray-900 mb-6">
        {t.privacy_title}
      </h1>
      <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-google border border-gray-100 text-sm text-gray-700 font-devanagari leading-relaxed space-y-4">
        <p>{t.privacy_p1}</p>
        <h3 className="text-base font-bold text-gray-900 pt-2">{t.privacy_h1}</h3>
        <p>{t.privacy_p2}</p>
        <h3 className="text-base font-bold text-gray-900 pt-2">{t.privacy_h2}</h3>
        <p>{t.privacy_p3}</p>
      </div>
    </div>
  );
}
