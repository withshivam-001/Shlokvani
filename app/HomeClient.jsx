'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  motion,
  AnimatePresence,
  MotionConfig,
  useScroll,
  useSpring,
  useInView,
  animate,
} from 'framer-motion';
import {
  Play,
  Pause,
  BookOpen,
  Bookmark,
  Share2,
  ArrowRight,
  Sparkles,
  Flame,
  Compass,
  Heart,
  Check,
  Sliders,
  ChevronRight,
  Award,
} from 'lucide-react';
import { useStore } from '@/store/useStore';
import { getTranslation, pickDatasetText } from '@/lib/i18n';

/* ======================================================================
   ANIMATION PRESETS (Below-the-fold only so LCP paints instantly!)
   ====================================================================== */
const EASE = [0.22, 1, 0.36, 1];
const viewportOnce = { once: true, amount: 0.12 };

const revealUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } },
};

const staggerParent = (stagger = 0.06, delay = 0.05) => ({
  hidden: {},
  visible: { transition: { staggerChildren: stagger, delayChildren: delay } },
});

const cardVariant = {
  hidden: { opacity: 0, y: 20, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.5, ease: EASE },
  },
};

const rowVariant = {
  hidden: { opacity: 0, x: -16 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.45, ease: EASE } },
};

// Number that counts up once when it scrolls into view
function CountUp({ to, duration = 1.2 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, to, {
      duration,
      ease: EASE,
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = Math.round(v);
      },
    });
    return () => controls.stop();
  }, [inView, to, duration]);

  return <span ref={ref}>{to}</span>;
}

function SectionHeader({ children, className = '' }) {
  return (
    <motion.div
      variants={revealUp}
      initial="hidden"
      whileInView="visible"
      viewport={viewportOnce}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export default function HomeClient({ chapters, dailyVerse, popularVerses, topics }) {
  const {
    language,
    playTrack,
    togglePlay,
    isPlaying,
    currentTrack,
    toggleBookmark,
    isBookmarked,
    lastRead,
    readingStreak,
  } = useStore();

  const t = getTranslation(language);
  const [copied, setCopied] = useState(false);

  const { scrollYProgress } = useScroll();
  const progressX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 28,
    restDelta: 0.001,
  });

  const heroVerse = dailyVerse || {
    chapter_number: 2,
    verse_number: 47,
    text: 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन।\nमा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि॥',
    translation_hi:
      'आपका अधिकार केवल कर्म करने में है, उसके फलों में कभी नहीं। इसलिए कर्मफल की इच्छा मत रखो और कर्म न करने में आसक्ति मत रखो।',
    translation_en:
      'You have a right to perform your prescribed duties, but you are not entitled to the fruits of your actions. Never consider yourself to be the cause of the results of your activities, nor be attached to inaction.',
    audio_url:
      'https://archive.org/download/SrimadBhagavadGita_201712/Srimad%20Bhagavad%20Gita/03%20Sankhya%20Yogam.mp3',
  };

  const heroLines = heroVerse.text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const isHeroPlaying =
    isPlaying &&
    currentTrack?.chapterNumber === heroVerse.chapter_number &&
    currentTrack?.verseNumber === heroVerse.verse_number;
  const isHeroBookmarked = isBookmarked(heroVerse.chapter_number, heroVerse.verse_number);

  const handleHeroPlay = () => {
    if (isHeroPlaying) {
      togglePlay();
    } else {
      playTrack({
        title: heroVerse.text.split('\n')[0],
        subtitle: `${t.gita_label} • ${t.chapter} ${heroVerse.chapter_number}, ${t.verse} ${heroVerse.verse_number}`,
        audioUrl: heroVerse.audio_url,
        chapterNumber: heroVerse.chapter_number,
        verseNumber: heroVerse.verse_number,
        text: heroVerse.text,
        translation_hi: heroVerse.translation_hi,
        isHindiAudio: true,
      });
    }
  };

  const handleShare = (verse) => {
    const meaning = pickDatasetText(language, verse.translation_hi, verse.translation_en);
    const text = `🕉️ ${verse.text}\n\n${meaning}\n\n- ${t.gita_label} (${verse.chapter_number}.${verse.verse_number})`;
    if (navigator.share) {
      navigator.share({ title: t.site_title, text }).catch(() => {});
    } else {
      navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      {/* Reading progress bar */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: progressX }}
        className="fixed top-0 left-0 right-0 h-[3px] origin-left bg-gradient-to-r from-saffron-400 via-saffron-600 to-amber-500 z-50"
      />

      {/* Ambient Page Background Gradient */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none bg-gradient-to-b from-white/50 via-white/40 to-saffron-50/60"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10">
        {/* ================= SECTION A: HERO SECTION (ZERO OPACITY-0 BLOCKING FOR FAST LCP) ================= */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center mb-16 sm:mb-20">
          {/* Left Text Content */}
          <div className="lg:col-span-7 space-y-6">
            {/* Badge */}
            <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-saffron-50 border border-saffron-100 text-saffron-700 text-xs font-semibold tracking-wide">
              <span className="relative flex w-2 h-2">
                <span
                  aria-hidden="true"
                  className="animate-ping absolute inset-0 rounded-full bg-saffron-400 opacity-60"
                />
                <span className="relative w-2 h-2 rounded-full bg-saffron-500" />
              </span>
              <span>{t.hero_badge}</span>
            </div>

            {/* LCP Headline — Painted immediately without opacity:0 or blur delay */}
            <h1 className="text-3xl sm:text-5xl lg:text-5xl font-extrabold tracking-tight text-gray-900 leading-[1.2] font-devanagari">
              {t.hero_headline_part1}{' '}
              <span className="text-saffron-600 decoration-saffron-200 decoration-wavy underline-offset-8">
                {t.hero_headline_highlight}
              </span>{' '}
              {t.hero_headline_part2}
            </h1>

            {/* Subtitle */}
            <p className="text-base sm:text-lg text-gray-600 font-normal leading-relaxed max-w-2xl font-devanagari">
              {t.hero_desc}
            </p>

            {/* Action Buttons */}
            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center space-y-3 sm:space-y-0 sm:space-x-4">
              <motion.button
                onClick={handleHeroPlay}
                whileHover={{ scale: 1.03, y: -1 }}
                whileTap={{ scale: 0.96 }}
                className="px-6 py-3.5 rounded-full bg-saffron-600 hover:bg-saffron-700 text-white font-medium text-sm transition-colors shadow-md hover:shadow-lg flex items-center justify-center space-x-2.5"
              >
                {isHeroPlaying ? (
                  <Pause className="w-4 h-4 fill-current" />
                ) : (
                  <Play className="w-4 h-4 fill-current" />
                )}
                <span>{isHeroPlaying ? t.pause_now : t.listen_now}</span>
              </motion.button>

              <motion.div whileHover={{ scale: 1.03, y: -1 }} whileTap={{ scale: 0.96 }}>
                <Link
                  href="/bhagavad-gita/chapters"
                  className="px-6 py-3.5 rounded-full bg-white hover:bg-gray-50 border border-gray-300 text-gray-700 font-medium text-sm transition-colors text-center flex items-center justify-center space-x-2 hover:border-gray-400"
                >
                  <BookOpen className="w-4 h-4 text-gray-500" />
                  <span>{t.explore_gita}</span>
                </Link>
              </motion.div>
            </div>

            {/* Stats Bar */}
            <div className="pt-6 border-t border-gray-200/80 flex items-center space-x-6 sm:space-x-8 text-xs sm:text-sm text-gray-500">
              <div className="flex items-center space-x-2">
                <span className="font-bold text-gray-900 text-base">
                  <CountUp to={700} />
                </span>
                <span>{t.stat_verses}</span>
              </div>
              <div className="h-4 w-px bg-gray-300" />
              <div className="flex items-center space-x-2">
                <span className="font-bold text-gray-900 text-base">
                  <CountUp to={18} duration={1.0} />
                </span>
                <span>{t.stat_chapters_label}</span>
              </div>
              <div className="h-4 w-px bg-gray-300" />
              <div className="flex items-center space-x-2">
                <span className="font-bold text-emerald-600 text-base">
                  <CountUp to={100} />%
                </span>
                <span>{t.stat_free_label}</span>
              </div>
            </div>
          </div>

          {/* Right Hero Player Card — Visible immediately for instant paint */}
          <div className="lg:col-span-5">
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-google hover:shadow-google-hover transition-shadow duration-300 border border-gray-100 relative overflow-hidden">
              <div
                aria-hidden="true"
                className="absolute -top-16 -right-16 w-36 h-36 bg-saffron-100/70 rounded-full blur-2xl pointer-events-none"
              />

              {/* Card Header */}
              <div className="flex items-center justify-between mb-5 relative">
                <span className="text-xs font-bold uppercase tracking-wider text-saffron-600 bg-saffron-50 px-2.5 py-1 rounded-md flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-gold-500" />
                  {t.verse_of_the_day}
                </span>
                <div className="flex items-center space-x-1.5 text-gray-400">
                  <button
                    onClick={() => toggleBookmark(heroVerse)}
                    className={`p-1.5 rounded-lg hover:bg-gray-50 transition-colors ${
                      isHeroBookmarked ? 'text-saffron-600' : 'hover:text-saffron-600'
                    }`}
                    title={isHeroBookmarked ? t.bookmarked : t.bookmark}
                  >
                    <Bookmark className={`w-4 h-4 ${isHeroBookmarked ? 'fill-current' : ''}`} />
                  </button>
                  <button
                    onClick={() => handleShare(heroVerse)}
                    className="p-1.5 rounded-lg hover:bg-gray-50 hover:text-saffron-600 transition-colors"
                    title={t.share}
                  >
                    {copied ? (
                      <Check className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <Share2 className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Active Shlok Content */}
              <div className="space-y-4 mb-6 relative">
                <div className="text-xs text-gray-500 font-medium tracking-wide">
                  {t.gita_label} • {t.chapter} {heroVerse.chapter_number}, {t.verse} {heroVerse.verse_number}
                </div>

                <blockquote className="text-xl sm:text-2xl font-semibold text-gray-900 leading-snug font-devanagari tracking-wide">
                  {heroLines.map((line, idx) => (
                    <div key={idx}>
                      {idx === 0 ? '"' : ''}
                      {line}
                      {idx === heroLines.length - 1 ? '"' : ''}
                    </div>
                  ))}
                </blockquote>

                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed bg-gray-50 p-3.5 rounded-xl border border-gray-100 font-devanagari">
                  <strong className="text-gray-900">{t.simple_meaning}: </strong>
                  {pickDatasetText(language, heroVerse.translation_hi, heroVerse.translation_en)}
                </p>
              </div>

              {/* Animated Waveform Indicator */}
              <div className="flex items-center justify-center space-x-1.5 h-10 bg-gray-50 rounded-xl px-4 py-2 border border-gray-100 mb-6 relative">
                <div className={`wave-bar w-1 bg-saffron-500 rounded-full transition-all duration-300 ${isHeroPlaying ? 'animate-wave-1' : 'h-1.5'}`} />
                <div className={`wave-bar w-1 bg-saffron-500 rounded-full transition-all duration-300 ${isHeroPlaying ? 'animate-wave-2' : 'h-1.5'}`} />
                <div className={`wave-bar w-1 bg-saffron-400 rounded-full transition-all duration-300 ${isHeroPlaying ? 'animate-wave-3' : 'h-1.5'}`} />
                <div className={`wave-bar w-1 bg-saffron-600 rounded-full transition-all duration-300 ${isHeroPlaying ? 'animate-wave-4' : 'h-1.5'}`} />
                <div className={`wave-bar w-1 bg-saffron-500 rounded-full transition-all duration-300 ${isHeroPlaying ? 'animate-wave-5' : 'h-1.5'}`} />
                <div className={`wave-bar w-1 bg-saffron-400 rounded-full transition-all duration-300 ${isHeroPlaying ? 'animate-wave-2' : 'h-1.5'}`} />
                <div className={`wave-bar w-1 bg-saffron-500 rounded-full transition-all duration-300 ${isHeroPlaying ? 'animate-wave-1' : 'h-1.5'}`} />
              </div>

              {/* Interactive Play Bar Controls */}
              <div className="flex items-center justify-between pt-1 relative">
                <span className="text-xs text-gray-500 font-medium flex items-center space-x-1">
                  <Sliders className="w-3.5 h-3.5 text-gray-400" />
                  <span>{t.speed}: 1.0x</span>
                </span>

                <motion.button
                  onClick={handleHeroPlay}
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.92 }}
                  className="relative w-14 h-14 rounded-full bg-saffron-600 hover:bg-saffron-700 text-white flex items-center justify-center shadow-lg transition-colors focus:outline-none"
                  title={isHeroPlaying ? t.pause_label : t.listen_audio}
                >
                  {isHeroPlaying ? (
                    <Pause className="w-6 h-6 fill-current" />
                  ) : (
                    <Play className="w-6 h-6 fill-current ml-1" />
                  )}
                </motion.button>

                <Link
                  href={`/bhagavad-gita/chapter/${heroVerse.chapter_number}/verse/${heroVerse.verse_number}`}
                  className="text-xs text-saffron-600 hover:underline font-semibold flex items-center space-x-1 group"
                >
                  <span>{t.read_in_detail}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ================= SECTION F: CONTINUE READING BANNER ================= */}
        {lastRead && (
          <motion.section
            variants={revealUp}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            className="mb-14"
          >
            <motion.div
              whileHover={{ y: -3 }}
              className="bg-gradient-to-r from-saffron-50 via-white to-amber-50 rounded-2xl p-4 sm:p-5 border border-saffron-100 shadow-sm hover:shadow-md transition-shadow flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
            >
              <div className="flex items-center space-x-3.5">
                <div className="w-10 h-10 rounded-xl bg-saffron-600 text-white flex items-center justify-center shadow-sm shrink-0">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-saffron-700">
                    {t.continue_reading} • {t.chapter} {lastRead.chapter}, {t.verse} {lastRead.verse}
                  </span>
                  <p className="text-xs sm:text-sm text-gray-700 font-medium font-devanagari mt-0.5">
                    {t.continue_reading_desc}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-3 self-end sm:self-center shrink-0">
                <span className="text-xs text-gray-500 font-medium flex items-center gap-1 bg-white px-2.5 py-1 rounded-full border border-gray-200">
                  <Flame className="w-3.5 h-3.5 text-saffron-500" />
                  <span>
                    {readingStreak} {t.days} {t.streak_label}
                  </span>
                </span>

                <Link
                  href={`/bhagavad-gita/chapter/${lastRead.chapter}/verse/${lastRead.verse}`}
                  className="group px-4 py-2 rounded-full bg-saffron-600 hover:bg-saffron-700 text-white text-xs font-semibold transition-colors shadow-sm flex items-center space-x-1"
                >
                  <span>{t.resume_btn}</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </div>
            </motion.div>
          </motion.section>
        )}

        {/* ================= SECTION C: EXPLORE BHAGAVAD GITA (ALL 18 CHAPTERS) ================= */}
        <section id="chapters" className="mb-16 sm:mb-20">
          <SectionHeader className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-3">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 font-devanagari">
                {t.chapters_title}
              </h2>
              <p className="text-sm text-gray-500 mt-1 font-devanagari">{t.chapters_sub}</p>
            </div>
            <Link
              href="/bhagavad-gita/chapters"
              className="group text-xs sm:text-sm font-semibold text-saffron-600 hover:text-saffron-700 hover:underline flex items-center space-x-1 self-start sm:self-auto"
            >
              <span>{t.view_all_chapters}</span>
              <ChevronRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </SectionHeader>

          <motion.div
            variants={staggerParent(0.06, 0.05)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.08 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {chapters.map((ch) => (
              <motion.div
                key={ch.chapter_number}
                variants={cardVariant}
                whileHover={{ y: -6 }}
                whileTap={{ scale: 0.985 }}
                transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                className="relative overflow-hidden bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-google-hover hover:border-saffron-200 transition-[box-shadow,border-color] duration-300 group flex flex-col justify-between"
              >
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-saffron-400 via-saffron-600 to-amber-400 origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-out"
                />

                <div className="relative">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-saffron-600 bg-saffron-50 px-2.5 py-1 rounded-md">
                      {t.chapter} {ch.chapter_number}
                    </span>
                    <span className="text-xs font-medium text-gray-400">
                      {ch.verses_count} {t.verses}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-gray-900 group-hover:text-saffron-600 transition-colors duration-300 font-devanagari mb-1">
                    {pickDatasetText(language, ch.name_hindi || ch.name, ch.name_translated || ch.name_transliterated)}
                  </h3>
                  <p className="text-xs text-saffron-700 font-medium mb-3">
                    {ch.name} • {ch.name_transliterated}
                  </p>

                  <p className="text-xs text-gray-600 leading-relaxed line-clamp-3 mb-4 font-devanagari">
                    {pickDatasetText(language, ch.chapter_summary_hindi, ch.chapter_summary)}
                  </p>
                </div>

                <div className="relative pt-4 border-t border-gray-50 flex items-center justify-between">
                  <span className="text-[11px] text-gray-400">
                    {ch.topics ? ch.topics.slice(0, 2).join(' • ') : t.gita_label}
                  </span>
                  <Link
                    href={`/bhagavad-gita/chapter/${ch.chapter_number}`}
                    className="text-xs font-semibold text-saffron-600 inline-flex items-center space-x-1"
                  >
                    <span>{t.explore_chapter}</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1.5" />
                  </Link>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </section>

        {/* ================= SECTION D: DAILY WISDOM & SPIRITUAL TEACHINGS ================= */}
        <motion.section
          variants={revealUp}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="mb-16 sm:mb-20"
        >
          <div className="relative overflow-hidden bg-gradient-to-br from-amber-50/70 via-white to-saffron-50/60 rounded-3xl p-6 sm:p-10 border border-amber-100 shadow-sm">
            <div className="relative max-w-3xl mb-8">
              <span className="text-xs font-bold uppercase tracking-wider text-saffron-700 bg-saffron-100/60 px-3 py-1 rounded-full">
                {t.daily_wisdom}
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 font-devanagari mt-3">
                {t.daily_wisdom_sub}
              </h2>
              <p className="text-sm text-gray-600 mt-2 font-devanagari">
                {t.daily_wisdom_desc}
              </p>
            </div>

            <div className="relative grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Wisdom Card 1 */}
              <div className="group bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                <div className="w-10 h-10 rounded-xl bg-orange-50 text-saffron-600 flex items-center justify-center mb-4">
                  <Award className="w-5 h-5" />
                </div>
                <h4 className="text-base font-bold text-gray-900 font-devanagari mb-2">
                  {t.wisdom_card1_title}
                </h4>
                <p className="text-xs text-gray-600 leading-relaxed font-devanagari">
                  {t.wisdom_card1_desc}
                </p>
                <div className="mt-4 pt-3 border-t border-gray-100 text-xs text-saffron-600 font-semibold">
                  {t.chapter} 2, {t.verse} 47
                </div>
              </div>

              {/* Wisdom Card 2 */}
              <div className="group bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
                  <Compass className="w-5 h-5" />
                </div>
                <h4 className="text-base font-bold text-gray-900 font-devanagari mb-2">
                  {t.wisdom_card2_title}
                </h4>
                <p className="text-xs text-gray-600 leading-relaxed font-devanagari">
                  {t.wisdom_card2_desc}
                </p>
                <div className="mt-4 pt-3 border-t border-gray-100 text-xs text-saffron-600 font-semibold">
                  {t.chapter} 6, {t.verse} 35
                </div>
              </div>

              {/* Wisdom Card 3 */}
              <div className="group bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
                  <Heart className="w-5 h-5" />
                </div>
                <h4 className="text-base font-bold text-gray-900 font-devanagari mb-2">
                  {t.wisdom_card3_title}
                </h4>
                <p className="text-xs text-gray-600 leading-relaxed font-devanagari">
                  {t.wisdom_card3_desc}
                </p>
                <div className="mt-4 pt-3 border-t border-gray-100 text-xs text-saffron-600 font-semibold">
                  {t.chapter} 2, {t.verse} 48
                </div>
              </div>
            </div>
          </div>
        </motion.section>

        {/* ================= SECTION E: POPULAR SHLOKAS ================= */}
        <motion.section
          variants={revealUp}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="mb-16 sm:mb-20"
        >
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-3">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 font-devanagari">
                  {t.popular_shlokas}
                </h2>
                <p className="text-xs sm:text-sm text-gray-500 mt-1 font-devanagari">
                  {t.popular_shlokas_sub}
                </p>
              </div>
              <Link
                href="/bhagavad-gita/chapters"
                className="text-xs sm:text-sm font-semibold text-saffron-600 hover:underline"
              >
                {t.view_all_700} →
              </Link>
            </div>

            <motion.div
              variants={staggerParent(0.08, 0.05)}
              initial="hidden"
              whileInView="visible"
              viewport={viewportOnce}
              className="divide-y divide-gray-100"
            >
              {popularVerses.map((v) => {
                const isThisPlaying =
                  isPlaying &&
                  currentTrack?.chapterNumber === v.chapter_number &&
                  currentTrack?.verseNumber === v.verse_number;
                const rowBookmarked = isBookmarked(v.chapter_number, v.verse_number);
                return (
                  <motion.div
                    key={`${v.chapter_number}.${v.verse_number}`}
                    variants={rowVariant}
                    className="py-4 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-gray-50/80 rounded-2xl px-3 sm:px-4 transition-colors group"
                  >
                    <div className="flex items-start sm:items-center space-x-4">
                      <button
                        onClick={() => {
                          playTrack({
                            title: v.text.split('\n')[0],
                            subtitle: `${t.gita_label} • ${t.chapter} ${v.chapter_number}, ${t.verse} ${v.verse_number}`,
                            audioUrl: v.audio_url,
                            chapterNumber: v.chapter_number,
                            verseNumber: v.verse_number,
                            text: v.text,
                            translation_hi: v.translation_hi,
                            isHindiAudio: true,
                          });
                        }}
                        className="relative w-11 h-11 rounded-full bg-saffron-50 text-saffron-600 group-hover:bg-saffron-600 group-hover:text-white flex items-center justify-center shrink-0 transition-colors shadow-sm"
                        title={t.listen_audio}
                      >
                        {isThisPlaying ? (
                          <Pause className="w-4 h-4 fill-current" />
                        ) : (
                          <Play className="w-4 h-4 fill-current ml-0.5" />
                        )}
                      </button>

                      <div>
                        <div className="flex items-center space-x-2 mb-1">
                          <span className="text-[11px] font-bold text-saffron-600 bg-saffron-50 px-2 py-0.5 rounded">
                            {t.chapter} {v.chapter_number}, {t.verse} {v.verse_number}
                          </span>
                        </div>
                        <h4 className="text-base font-bold font-devanagari text-gray-900 group-hover:text-saffron-600 transition-colors">
                          "{v.text.split('\n')[0]}"
                        </h4>
                        <p className="text-xs text-gray-500 line-clamp-1 mt-0.5 font-devanagari">
                          {pickDatasetText(language, v.translation_hi, v.translation_en)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 self-end sm:self-center shrink-0">
                      <button
                        onClick={() => toggleBookmark(v)}
                        className="p-2 text-gray-400 hover:text-saffron-600 transition-colors"
                        title={rowBookmarked ? t.bookmarked : t.bookmark}
                      >
                        <Bookmark
                          className={`w-4 h-4 ${rowBookmarked ? 'fill-saffron-600 text-saffron-600' : ''}`}
                        />
                      </button>
                      <Link
                        href={`/bhagavad-gita/chapter/${v.chapter_number}/verse/${v.verse_number}`}
                        className="group/read px-3.5 py-1.5 rounded-full bg-gray-100 hover:bg-saffron-50 text-gray-700 hover:text-saffron-700 text-xs font-medium transition-colors inline-flex items-center space-x-1"
                      >
                        <span>{t.read_verse}</span>
                        <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover/read:translate-x-1" />
                      </Link>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          </div>
        </motion.section>

        {/* ================= TOPICS COLLECTION PREVIEW ================= */}
        <section className="mb-16 sm:mb-20">
          <SectionHeader className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 font-devanagari">
                {t.nav_topics}
              </h2>
              <p className="text-sm text-gray-500 mt-1 font-devanagari">
                {t.topics_sub}
              </p>
            </div>
            <Link
              href="/topics"
              className="text-xs sm:text-sm font-semibold text-saffron-600 hover:underline"
            >
              {t.view_all_topics} →
            </Link>
          </SectionHeader>

          <motion.div
            variants={staggerParent(0.05, 0.05)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.08 }}
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6"
          >
            {topics.slice(0, 8).map((topic) => (
              <motion.div
                key={topic.id}
                variants={cardVariant}
                whileHover={{ y: -5 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                className="h-full"
              >
                <Link
                  href={`/topics#${topic.id}`}
                  className="relative overflow-hidden h-full bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-google-hover hover:border-saffron-200 transition-[box-shadow,border-color] duration-300 group flex flex-col justify-between"
                >
                  <span
                    aria-hidden="true"
                    className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-saffron-400 via-saffron-600 to-amber-400 origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-out"
                  />
                  <div>
                    <div className="w-10 h-10 rounded-xl bg-orange-50 text-saffron-600 flex items-center justify-center mb-3 group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <h4 className="text-base font-bold text-gray-900 group-hover:text-saffron-600 transition-colors font-devanagari mb-1">
                      {pickDatasetText(language, topic.title_hi, topic.title_en)}
                    </h4>
                    <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed font-devanagari">
                      {pickDatasetText(language, topic.description_hi, topic.description_en)}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-gray-50 flex items-center justify-between text-xs font-semibold text-saffron-600 mt-3">
                    <span>{topic.verse_refs?.length || 5} {t.shlokas_collection}</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1.5 transition-transform duration-300" />
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </section>
      </div>
    </MotionConfig>
  );
}
