'use client';

import React from 'react';
import { useStore } from '@/store/useStore';
import { getTranslation } from '@/lib/i18n';

export default function DailyVerseHeader({ date }) {
  const { language } = useStore();
  const t = getTranslation(language);

  return (
    <div className="max-w-4xl mx-auto px-4 mb-4 text-center">
      <span className="text-xs font-bold uppercase tracking-wider text-saffron-700 bg-saffron-50 px-3 py-1 rounded-full border border-saffron-100">
        {t.daily_verse_badge} • {date}
      </span>
      <h1 className="text-2xl sm:text-4xl font-bold font-devanagari text-gray-900 mt-2">
        {t.daily_verse_page_title}
      </h1>
    </div>
  );
}
