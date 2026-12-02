'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, Globe, Menu, X, Bookmark, Play,
  Check, LayoutDashboard, ShieldCheck, LogIn,
  Instagram, Heart, ChevronDown
} from 'lucide-react';
import { SignedIn, SignedOut, UserButton, useUser } from '@clerk/nextjs';
import { useStore } from '@/store/useStore';
import { LANGUAGES, getTranslation } from '@/lib/i18n';
import Logo from '@/components/Logo';

export default function Navbar() {
  const pathname = usePathname();
  const { user } = useUser();
  const { language, setLanguage, openSearch, bookmarks, playTrack } = useStore();

  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  const langRef = useRef(null);
  const moreRef = useRef(null);

  const t = getTranslation(language);
  const instagramUrl = process.env.NEXT_PUBLIC_INSTAGRAM_URL || 'https://www.instagram.com/shlokvani';

  // Primary links shown directly on the left side of the centered logo
  const PRIMARY_LINKS = [
    { href: '/',                       label: t.nav_home },
    { href: '/bhagavad-gita',          label: t.nav_gita },
    { href: '/bhagavad-gita/chapters', label: t.nav_chapters },
    { href: '/wisdom',                 label: t.nav_wisdom },
    { href: '/topics',                 label: t.nav_topics },
    { href: '/about',                  label: t.nav_about },
  ];

  // Extra links shown inside the "More ▾" dropdown
  const MORE_LINKS = [
    { href: '/daily-verse', label: t.nav_daily_verse },
    { href: '/donate',      label: `🕉️ ${t.nav_donate}`, highlight: true },
    { href: '/bookmarks',   label: t.nav_bookmarks },
    { href: '/contact',     label: t.footer_contact },
  ];

  // All links for mobile drawer
  const ALL_MOBILE_LINKS = [
    { href: '/',                       label: t.nav_home },
    { href: '/bhagavad-gita',          label: t.nav_gita },
    { href: '/bhagavad-gita/chapters', label: t.nav_chapters },
    { href: '/wisdom',                 label: t.nav_wisdom },
    { href: '/topics',                 label: t.nav_topics },
    { href: '/daily-verse',            label: t.nav_daily_verse },
    { href: '/about',                  label: t.nav_about },
    { href: '/contact',                label: t.footer_contact },
  ];

  // Admin check
  const userEmail   = user?.primaryEmailAddress?.emailAddress?.toLowerCase();
  const adminEmails = (process.env.NEXT_PUBLIC_ADMIN_EMAILS || '2k24.mca2413945@gmail.com')
                        .toLowerCase().split(',').map(e => e.trim());
  const isAdmin = user?.publicMetadata?.role === 'admin' || (userEmail && adminEmails.includes(userEmail));

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 15);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setLangOpen(false);
    setMoreOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handler = (e) => {
      if (langRef.current && !langRef.current.contains(e.target)) setLangOpen(false);
      if (moreRef.current && !moreRef.current.contains(e.target)) setMoreOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const active = (href) =>
    pathname === href || (href !== '/' && pathname.startsWith(href));

  const linkCls = (href) =>
    `px-2.5 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap ${
      active(href)
        ? 'text-saffron-600 bg-saffron-50 font-semibold'
        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
    }`;

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          isScrolled
            ? 'bg-white/95 backdrop-blur-md border-b border-gray-200/80 shadow-sm'
            : 'bg-white/90 backdrop-blur-sm border-b border-gray-100'
        }`}
      >
        {/* ── MAIN BAR ── */}
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between relative">

          {/* ══════════════ LEFT — Nav Links ══════════════ */}
          <div className="flex items-center gap-1">
            {/* Mobile hamburger */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-xl text-gray-700 hover:bg-gray-100 transition-colors"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            {/* Desktop primary links */}
            <nav className="hidden lg:flex items-center gap-0.5">
              {PRIMARY_LINKS.map(link => (
                <Link key={link.href} href={link.href} className={linkCls(link.href)}>
                  {link.label}
                </Link>
              ))}

              {/* "More ▾" dropdown */}
              <div className="relative" ref={moreRef}>
                <button
                  onClick={() => setMoreOpen(!moreOpen)}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-all whitespace-nowrap"
                >
                  <span>{t.nav_more}</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${moreOpen ? 'rotate-180' : ''}`} />
                </button>

                <AnimatePresence>
                  {moreOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.97 }}
                      transition={{ duration: 0.14 }}
                      className="absolute left-0 top-full mt-2 w-52 bg-white rounded-2xl shadow-xl border border-gray-100 p-2 z-50 space-y-0.5"
                    >
                      <p className="px-3 py-1 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                        {t.nav_more_pages}
                      </p>
                      {MORE_LINKS.map(link => (
                        <Link
                          key={link.href}
                          href={link.href}
                          onClick={() => setMoreOpen(false)}
                          className={`block px-3 py-2.5 rounded-xl text-xs font-medium transition-colors ${
                            link.highlight
                              ? 'text-amber-900 bg-amber-50 hover:bg-amber-100 font-semibold border border-amber-100'
                              : active(link.href)
                              ? 'text-saffron-700 bg-saffron-50 font-semibold'
                              : 'text-gray-700 hover:bg-gray-50'
                          }`}
                        >
                          {link.label}
                        </Link>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </nav>
          </div>

          {/* ══════════════ CENTER — Logo (absolute) ══════════════ */}
          <div className="absolute left-1/2 -translate-x-1/2 flex items-center justify-center select-none pointer-events-auto">
            <Link href="/" className="flex items-center group">
              <Logo className="w-auto h-7 sm:h-9" textClassName="h-8 sm:h-11 w-auto object-contain" />
            </Link>
          </div>

          {/* ══════════════ RIGHT — Action Icons ══════════════ */}
          <div className="flex items-center gap-1 sm:gap-1.5">
            {/* Search */}
            <button
              onClick={openSearch}
              className="p-2 rounded-full text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors"
              aria-label="Search"
              title={t.search_title}
            >
              <Search className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
            </button>

            {/* Instagram */}
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-full text-gray-500 hover:text-pink-600 hover:bg-pink-50 transition-colors hidden sm:flex items-center justify-center"
              title="Instagram"
              aria-label="Instagram"
            >
              <Instagram className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
            </a>

            {/* Language picker */}
            <div className="relative" ref={langRef}>
              <button
                onClick={() => setLangOpen(!langOpen)}
                className="flex items-center gap-1 px-2 py-1 rounded-full border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors text-[11px] font-semibold"
                title={t.lang_select_label}
              >
                <Globe className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                <span className="uppercase">{language}</span>
              </button>

              <AnimatePresence>
                {langOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.95 }}
                    transition={{ duration: 0.14 }}
                    className="absolute right-0 top-full mt-2 w-60 max-h-80 overflow-y-auto bg-white rounded-2xl shadow-xl border border-gray-100 p-2 z-50"
                  >
                    <p className="px-3 py-1.5 text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                      {t.lang_select_label}
                    </p>
                    {LANGUAGES.map(lang => {
                      const sel = language === lang.code;
                      return (
                        <button
                          key={lang.code}
                          onClick={() => { setLanguage(lang.code); setLangOpen(false); }}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between transition-colors ${
                            sel ? 'bg-saffron-50 text-saffron-700 font-semibold' : 'text-gray-700 hover:bg-gray-50'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span>{lang.flag}</span>
                            <span className="font-medium">{lang.name}</span>
                            <span className="text-gray-400 text-[10px]">({lang.englishName})</span>
                          </div>
                          {sel && <Check className="w-3.5 h-3.5 text-saffron-600 shrink-0" />}
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Hindi Audio pill – xl+ only */}
            <button
              onClick={() => playTrack({
                title: 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन।',
                subtitle: `${t.gita_label} • ${t.chapter} 2, ${t.verse} 47`,
                audioUrl: 'https://archive.org/download/SrimadBhagavadGita_201712/Srimad%20Bhagavad%20Gita/03%20Sankhya%20Yogam.mp3',
                chapterNumber: 2, verseNumber: 47,
                text: 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन।',
                translation_hi: 'तुम्हारा अधिकार केवल कर्म करने में है, उसके फलों में कभी नहीं।',
              })}
              className="hidden xl:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-saffron-600 hover:bg-saffron-700 text-white text-xs font-medium shadow-sm transition-all shrink-0 whitespace-nowrap"
            >
              <Play className="w-3 h-3 fill-current" />
              <span>{t.nav_audio}</span>
            </button>

            {/* ── Auth ── */}
            <SignedIn>
              <Link
                href="/dashboard"
                className={`hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
                  pathname.startsWith('/dashboard')
                    ? 'bg-saffron-50 text-saffron-700 font-semibold'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
                title={t.nav_dashboard}
              >
                <LayoutDashboard className="w-3.5 h-3.5 text-saffron-600" />
                <span className="hidden md:inline">{t.nav_dashboard}</span>
              </Link>

              {isAdmin && (
                <Link
                  href="/admin"
                  className={`hidden md:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold transition-colors ${
                    pathname.startsWith('/admin')
                      ? 'bg-amber-100 text-amber-900'
                      : 'text-amber-700 hover:bg-amber-50'
                  }`}
                  title={t.nav_admin}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Admin
                </Link>
              )}

              <div className="flex items-center pl-0.5">
                <UserButton
                  afterSignOutUrl="/"
                  appearance={{
                    elements: { avatarBox: 'w-7 h-7 ring-2 ring-saffron-500/30 rounded-full' },
                  }}
                />
              </div>
            </SignedIn>

            <SignedOut>
              <Link
                href="/sign-in"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-saffron-50 hover:bg-saffron-100 text-saffron-700 text-xs font-semibold transition-all border border-saffron-200 whitespace-nowrap"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{t.nav_login}</span>
              </Link>
            </SignedOut>
          </div>
        </div>

        {/* ══════════════ MOBILE DRAWER ══════════════ */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="lg:hidden border-t border-gray-200 bg-white overflow-hidden shadow-xl"
            >
              <div className="px-4 pt-3 pb-6 space-y-1">
                {/* All page links */}
                <div className="space-y-0.5">
                  {ALL_MOBILE_LINKS.map(link => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className={`block px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                        active(link.href)
                          ? 'text-saffron-600 bg-saffron-50 font-semibold'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>

                {/* Donate & Instagram */}
                <div className="pt-3 border-t border-gray-100 space-y-2">
                  <Link
                    href="/donate"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-semibold text-amber-900 bg-amber-50 hover:bg-amber-100 border border-amber-200/70 transition-colors"
                  >
                    <span className="flex items-center gap-2.5">
                      <Heart className="w-4 h-4 fill-saffron-600 text-saffron-600" />
                      {t.nav_donate}
                    </span>
                    <span className="text-[10px] bg-saffron-600 text-white px-2 py-0.5 rounded-full font-bold">
                      {t.nav_support_badge}
                    </span>
                  </Link>

                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium text-gray-700 hover:bg-pink-50 hover:text-pink-600 transition-colors"
                  >
                    <span className="flex items-center gap-2.5">
                      <Instagram className="w-4 h-4 text-pink-500" />
                      {t.nav_instagram}
                    </span>
                    <span className="text-[10px] bg-pink-100 text-pink-700 px-2 py-0.5 rounded-full font-bold">
                      {t.nav_follow}
                    </span>
                  </a>
                </div>

                {/* Language quick select */}
                <div className="pt-3 border-t border-gray-100">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-1 mb-2">
                    {t.lang_select_label}
                  </p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {LANGUAGES.slice(0, 8).map(lang => {
                      const sel = language === lang.code;
                      return (
                        <button
                          key={lang.code}
                          onClick={() => { setLanguage(lang.code); setMobileOpen(false); }}
                          className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-left transition-colors ${
                            sel
                              ? 'bg-saffron-50 text-saffron-700 font-semibold ring-1 ring-saffron-200'
                              : 'text-gray-700 hover:bg-gray-100'
                          }`}
                        >
                          <span>{lang.flag}</span>
                          <span className="font-medium truncate">{lang.name}</span>
                          {sel && <Check className="w-3 h-3 text-saffron-600 shrink-0 ml-auto" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Auth */}
                <div className="pt-3 border-t border-gray-100 space-y-1.5">
                  <SignedIn>
                    <Link
                      href="/dashboard"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold text-saffron-700 bg-saffron-50/70 hover:bg-saffron-100 transition-colors"
                    >
                      <span className="flex items-center gap-2.5">
                        <LayoutDashboard className="w-4 h-4 text-saffron-600" />
                        {t.nav_my_dashboard}
                      </span>
                      <span className="text-[10px] bg-saffron-200/80 px-2 py-0.5 rounded-full font-bold">
                        {t.nav_active}
                      </span>
                    </Link>

                    {isAdmin && (
                      <Link
                        href="/admin"
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium text-amber-800 bg-amber-50 hover:bg-amber-100 transition-colors"
                      >
                        <ShieldCheck className="w-4 h-4 text-amber-600" />
                        {t.nav_admin}
                      </Link>
                    )}
                  </SignedIn>

                  <Link
                    href="/bookmarks"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors"
                  >
                    <span className="flex items-center gap-2.5">
                      <Bookmark className="w-4 h-4 text-saffron-600" />
                      {t.nav_bookmarks}
                    </span>
                    {bookmarks.length > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-saffron-100 text-saffron-700 text-xs font-bold">{bookmarks.length}</span>
                    )}
                  </Link>

                  <SignedOut>
                    <div className="flex flex-col gap-2 pt-1">
                      <Link
                        href="/sign-in"
                        onClick={() => setMobileOpen(false)}
                        className="w-full text-center py-3 rounded-xl bg-saffron-600 hover:bg-saffron-700 text-white font-semibold text-sm shadow-sm transition-colors"
                      >
                        {t.nav_signin_full}
                      </Link>
                      <Link
                        href="/sign-up"
                        onClick={() => setMobileOpen(false)}
                        className="w-full text-center py-2.5 rounded-xl border border-gray-300 text-gray-700 font-medium text-xs hover:bg-gray-50 transition-colors"
                      >
                        {t.nav_signup_full}
                      </Link>
                    </div>
                  </SignedOut>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
