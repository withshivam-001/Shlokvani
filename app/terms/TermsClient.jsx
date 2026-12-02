'use client';

import React from 'react';
import { useStore } from '@/store/useStore';
import { getTranslation } from '@/lib/i18n';

export default function TermsClient() {
  const { language } = useStore();
  const t = getTranslation(language);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
      <h1 className="text-3xl font-bold font-devanagari text-gray-900 mb-6">
        {t.terms_title}
      </h1>
      <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-google border border-gray-100 text-sm text-gray-700 font-devanagari leading-relaxed space-y-4">
        <p>{t.terms_p1}</p>
        <h3 className="text-base font-bold text-gray-900 pt-2">{t.terms_h1}</h3>
        <p>{t.terms_p2}</p>
        <p>{t.terms_p3}</p>
      </div>
    </div>
  );
}
