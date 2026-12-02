'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { getTranslation } from '@/lib/i18n';

export default function BhagavadGitaClient() {
  const { language } = useStore();
  const t = getTranslation(language);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
      {/* Hero Badge & Heading */}
      <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
        <span className="text-xs font-bold uppercase tracking-wider text-saffron-700 bg-saffron-50 px-3.5 py-1.5 rounded-full border border-saffron-100">
          {t.gita_intro_badge}
        </span>
        <h1 className="text-3xl sm:text-5xl font-extrabold font-devanagari text-gray-900 tracking-tight mt-4">
          {t.gita_intro_title}
        </h1>
        <p className="text-base sm:text-lg text-gray-600 mt-4 font-devanagari leading-relaxed">
          {t.gita_intro_sub}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/bhagavad-gita/chapter/1/verse/1"
            className="px-6 py-3 rounded-full bg-saffron-600 hover:bg-saffron-700 text-white font-semibold text-sm shadow-md hover:shadow-lg transition-all flex items-center space-x-2"
          >
            <span>{t.start_from_first_verse}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/bhagavad-gita/chapters"
            className="px-6 py-3 rounded-full bg-white hover:bg-gray-50 border border-gray-300 text-gray-700 font-semibold text-sm transition-all"
          >
            {t.view_all_chapters}
          </Link>
        </div>
      </div>

      {/* Narrative Section */}
      <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-google border border-gray-100 mb-12 space-y-6 text-gray-700 font-devanagari leading-relaxed text-sm sm:text-base">
        <h2 className="text-2xl font-bold text-gray-900">
          {t.gita_intro_what_title}
        </h2>
        <p>{t.gita_intro_what_p1}</p>
        <p>{t.gita_intro_what_p2}</p>
      </div>

      {/* The 3 Pillars (Three Shatkas) */}
      <div className="mb-12">
        <h3 className="text-xl font-bold text-gray-900 font-devanagari text-center mb-8">
          {t.gita_pillars_title}
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
            <span className="w-8 h-8 rounded-lg bg-orange-100 text-saffron-700 font-bold flex items-center justify-center text-sm mb-4">
              1
            </span>
            <h4 className="text-lg font-bold text-gray-900 font-devanagari mb-2">
              {t.gita_pillar1_title}
            </h4>
            <p className="text-xs sm:text-sm text-gray-600 font-devanagari leading-relaxed">
              {t.gita_pillar1_desc}
            </p>
            <Link href="/bhagavad-gita/chapter/3" className="inline-block mt-4 text-xs font-semibold text-saffron-600 hover:underline">
              {t.gita_pillar1_cta} →
            </Link>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
            <span className="w-8 h-8 rounded-lg bg-rose-100 text-rose-700 font-bold flex items-center justify-center text-sm mb-4">
              2
            </span>
            <h4 className="text-lg font-bold text-gray-900 font-devanagari mb-2">
              {t.gita_pillar2_title}
            </h4>
            <p className="text-xs sm:text-sm text-gray-600 font-devanagari leading-relaxed">
              {t.gita_pillar2_desc}
            </p>
            <Link href="/bhagavad-gita/chapter/12" className="inline-block mt-4 text-xs font-semibold text-saffron-600 hover:underline">
              {t.gita_pillar2_cta} →
            </Link>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
            <span className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center text-sm mb-4">
              3
            </span>
            <h4 className="text-lg font-bold text-gray-900 font-devanagari mb-2">
              {t.gita_pillar3_title}
            </h4>
            <p className="text-xs sm:text-sm text-gray-600 font-devanagari leading-relaxed">
              {t.gita_pillar3_desc}
            </p>
            <Link href="/bhagavad-gita/chapter/18" className="inline-block mt-4 text-xs font-semibold text-saffron-600 hover:underline">
              {t.gita_pillar3_cta} →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
