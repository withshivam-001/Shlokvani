'use client';

import React from 'react';
import Link from 'next/link';
import { HelpCircle } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { getTranslation, isDevanagariLang } from '@/lib/i18n';

const QNA_HI = [
  {
    q: "जब मन अत्यधिक अशांत और विचलित हो, तो क्या करना चाहिए?",
    a: "भगवान श्रीकृष्ण अध्याय 6, श्लोक 35 में कहते हैं: 'असंशयं महाबाहो मनो दुर्निग्रहं चलम्। अभ्यासेन तु कौन्तेय वैराग्येण च गृह्यते॥' मन निसंदेह चंचल है, परन्तु निरंतर अभ्यास और वैराग्य (अनासक्ति) द्वारा इसे पूर्णतः वश में किया जा सकता है।",
    ch: 6,
    v: 35,
  },
  {
    q: "कर्म का फल हमारे हाथ में क्यों नहीं है?",
    a: "अध्याय 2, श्लोक 47 में श्रीकृष्ण सिखाते हैं कि भविष्य और परिणाम असंख्य प्राकृतिक एवं बाह्य कारकों पर निर्भर करते हैं, जिन पर हमारा नियंत्रण नहीं हो सकता। हमारा पूर्ण नियंत्रण केवल अपने प्रयास, समर्पण और वर्तमान कर्म पर है। अतः फल की चिंता किए बिना कर्म करना ही वास्तविक शांति देता है।",
    ch: 2,
    v: 47,
  },
  {
    q: "क्रोध और अवसाद से कैसे बचा जाए?",
    a: "अध्याय 2, श्लोक 62-63 के अनुसार कामना और आसक्ति से क्रोध का जन्म होता है। क्रोध से सम्मोह (बुद्धि का भ्रम) होता है और बुद्धि नष्ट होने से मनुष्य का पतन हो जाता है। अतः अपनी अपेक्षाओं को सीमित रखना और समत्व भाव अपनाना ही क्रोध का अंत करता है।",
    ch: 2,
    v: 62,
  },
  {
    q: "जीवन में सच्चा सुख कहाँ है?",
    a: "अध्याय 5, श्लोक 21 में श्रीकृष्ण कहते हैं कि जो पुरुष बाह्य विषयों में अनासक्त होकर अपनी अंतरात्मा में ही सुख का अनुभव करता है, वह ब्रह्मयोग में स्थित होकर अक्षय आनंद को प्राप्त होता है।",
    ch: 5,
    v: 21,
  },
];

const QNA_EN = [
  {
    q: "What should one do when the mind is extremely restless and agitated?",
    a: "In Chapter 6, Verse 35, Lord Krishna explains: 'Undoubtedly, the mind is restless and hard to control; yet by constant practice (Abhyasa) and detachment (Vairagya), it can indeed be mastered.'",
    ch: 6,
    v: 35,
  },
  {
    q: "Why are the fruits of action not in our hands?",
    a: "In Chapter 2, Verse 47, Krishna teaches that outcomes depend on countless external factors beyond our sole control. What truly lies in our hands is our effort, sincerity, and present action. Focusing on duty without anxiety about results brings lasting peace.",
    ch: 2,
    v: 47,
  },
  {
    q: "How can one overcome anger and despair?",
    a: "According to Chapter 2, Verses 62–63, attachment fuels desire, which sparks anger when obstructed. Anger clouds discernment and leads to downfall. Cultivating mindful equanimity dissolves anger at its root.",
    ch: 2,
    v: 62,
  },
  {
    q: "Where does true happiness reside?",
    a: "In Chapter 5, Verse 21, Krishna declares that one who is unattached to external fleeting pleasures discovers boundless, imperishable joy within the serene depths of the Self.",
    ch: 5,
    v: 21,
  },
];

export default function WisdomClient() {
  const { language } = useStore();
  const t = getTranslation(language);
  const gitaQnA = isDevanagariLang(language) ? QNA_HI : QNA_EN;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
        <span className="text-xs font-bold uppercase tracking-wider text-saffron-700 bg-saffron-50 px-3.5 py-1.5 rounded-full border border-saffron-100">
          {t.wisdom_page_badge}
        </span>
        <h1 className="text-3xl sm:text-5xl font-bold font-devanagari text-gray-900 tracking-tight mt-4">
          {t.wisdom_page_title}
        </h1>
        <p className="text-base sm:text-lg text-gray-600 mt-4 font-devanagari leading-relaxed">
          {t.wisdom_page_sub}
        </p>
      </div>

      {/* Daily Thought Featured Card */}
      <div className="bg-gradient-to-r from-amber-50 via-white to-saffron-50 rounded-3xl p-6 sm:p-10 shadow-google border border-amber-100 mb-12 relative overflow-hidden">
        <span className="text-xs font-bold uppercase tracking-wider text-saffron-700 bg-saffron-100/60 px-3 py-1 rounded-full">
          {t.wisdom_today_thought}
        </span>

        <blockquote className="text-xl sm:text-3xl font-semibold font-serifDeva text-gray-900 leading-snug mt-4 mb-3">
          "नैनं छिन्दन्ति शस्त्राणि नैनं दहति पावकः।<br />
          न चैनं क्लेदयन्त्यापो न शोषयति मारुतः॥"
        </blockquote>

        <p className="text-sm sm:text-base text-gray-700 font-devanagari leading-relaxed max-w-2xl">
          <strong>{t.wisdom_essence}</strong> {t.wisdom_essence_text}
        </p>

        <div className="mt-6 flex items-center space-x-3 text-xs font-semibold text-saffron-700">
          <span>{t.gita_label} • {t.chapter} 2, {t.verse} 23</span>
          <Link href="/bhagavad-gita/chapter/2/verse/23" className="hover:underline flex items-center">
            {t.wisdom_read_cta} →
          </Link>
        </div>
      </div>

      {/* Gita Questions & Answers Section */}
      <div className="mb-14">
        <h2 className="text-2xl font-bold font-devanagari text-gray-900 mb-6 flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-saffron-600" />
          {t.wisdom_qna_title}
        </h2>

        <div className="space-y-4">
          {gitaQnA.map((item, idx) => (
            <div key={idx} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
              <h4 className="text-base font-bold font-devanagari text-gray-900 mb-2">
                {item.q}
              </h4>
              <p className="text-sm text-gray-600 font-devanagari leading-relaxed">
                {item.a}
              </p>
              <Link
                href={`/bhagavad-gita/chapter/${item.ch}/verse/${item.v}`}
                className="mt-3 inline-block text-xs font-semibold text-saffron-600 hover:underline"
              >
                {t.chapter} {item.ch}, {t.verse} {item.v} →
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
