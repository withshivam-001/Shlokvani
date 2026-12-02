'use client';

import React from 'react';
import { CheckCircle } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { getTranslation } from '@/lib/i18n';

export default function AboutClient() {
  const { language } = useStore();
  const t = getTranslation(language);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <span className="text-xs font-bold uppercase tracking-wider text-saffron-700 bg-saffron-50 px-3 py-1 rounded-full border border-saffron-100">
          {t.about_badge}
        </span>
        <h1 className="text-3xl sm:text-5xl font-bold font-devanagari text-gray-900 mt-3">
          {t.about_title}
        </h1>
        <p className="text-base text-gray-600 mt-3 font-devanagari">
          {t.tagline}
        </p>
      </div>

      <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-google border border-gray-100 space-y-6 text-gray-700 font-devanagari text-sm sm:text-base leading-relaxed mb-12">
        <h2 className="text-2xl font-bold text-gray-900">
          {t.about_vision_title}
        </h2>
        <p>{t.about_vision_p1}</p>
        <p>{t.about_vision_p2}</p>

        <h3 className="text-xl font-bold text-gray-900 pt-4">
          {t.about_features_title}
        </h3>
        <ul className="space-y-3">
          <li className="flex items-start gap-2.5">
            <CheckCircle className="w-5 h-5 text-saffron-600 shrink-0 mt-0.5" />
            <span><strong>{t.about_feat1_title}</strong> {t.about_feat1_desc}</span>
          </li>
          <li className="flex items-start gap-2.5">
            <CheckCircle className="w-5 h-5 text-saffron-600 shrink-0 mt-0.5" />
            <span><strong>{t.about_feat2_title}</strong> {t.about_feat2_desc}</span>
          </li>
          <li className="flex items-start gap-2.5">
            <CheckCircle className="w-5 h-5 text-saffron-600 shrink-0 mt-0.5" />
            <span><strong>{t.about_feat3_title}</strong> {t.about_feat3_desc}</span>
          </li>
          <li className="flex items-start gap-2.5">
            <CheckCircle className="w-5 h-5 text-saffron-600 shrink-0 mt-0.5" />
            <span><strong>{t.about_feat4_title}</strong> {t.about_feat4_desc}</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
