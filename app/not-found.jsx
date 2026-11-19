import React from 'react';
import Link from 'next/link';
import { Home, Compass, BookOpen } from 'lucide-react';

export const metadata = {
  title: '404 - पृष्ठ नहीं मिला | Shlokvani (श्लोकवाणी)',
  description: 'क्षमा करें, जिस पृष्ठ को आप खोज रहे हैं वह उपलब्ध नहीं है।',
};

export default function NotFound() {
  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-16 bg-gradient-to-b from-saffron-50/30 via-white to-amber-50/20">
      <div className="max-w-lg w-full text-center space-y-6 bg-white p-8 sm:p-10 rounded-3xl border border-gray-100 shadow-xl">
        <div className="w-16 h-16 rounded-2xl bg-saffron-50 text-saffron-600 flex items-center justify-center mx-auto text-3xl font-devanagari font-bold shadow-sm">
          ॐ
        </div>

        <span className="inline-block px-3.5 py-1 rounded-full bg-saffron-100 text-saffron-700 text-xs font-semibold uppercase tracking-wider">
          त्रुटि ४०४ (404 Page Not Found)
        </span>

        <h1 className="text-2xl sm:text-3xl font-bold font-devanagari text-gray-900">
          मार्ग भटकाव (Page Not Found)
        </h1>

        <blockquote className="text-sm font-devanagari text-gray-600 italic bg-amber-50/60 p-4 rounded-2xl border border-amber-100 leading-relaxed">
          "असंशयं महाबाहो मनो दुर्निग्रहं चलम्।<br />
          अभ्यासेन तु कौन्तेय वैराग्येण च गृह्यते॥"
          <span className="block mt-2 text-xs text-gray-500 not-italic font-sans">
            — श्रीमद्भगवद्गीता (६.३५)
          </span>
        </blockquote>

        <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">
          क्षमा करें, जिस ज्ञान या पृष्ठ की आप खोज कर रहे हैं वह इस पते पर उपलब्ध नहीं है। कृपया मुख्य पृष्ठ या गीता के अध्यायों पर लौटें।
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-saffron-600 hover:bg-saffron-700 text-white text-xs sm:text-sm font-semibold shadow-md transition-all"
          >
            <Home className="w-4 h-4" />
            <span>मुख्य पृष्ठ (Home)</span>
          </Link>

          <Link
            href="/bhagavad-gita/chapters"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border border-gray-300 hover:bg-gray-50 text-gray-700 text-xs sm:text-sm font-semibold transition-all"
          >
            <BookOpen className="w-4 h-4 text-saffron-600" />
            <span>सभी १८ अध्याय</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
