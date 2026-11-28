'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  Circle,
  Bookmark,
  Heart,
  Flame,
  BookOpen,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  Plus,
  Trash2,
  Clock,
  Compass,
  FileText,
  Volume2,
  ArrowRight,
  ShieldCheck,
  Star,
  Layers,
  ChevronRight,
  Calendar,
  Share2
} from 'lucide-react';
import { useStore } from '@/store/useStore';
import { getTranslation } from '@/lib/i18n';

// Pre-defined daily spiritual sadhana tasks
const DEFAULT_TASKS = [
  { id: 'task-1', title: 'आज का दैनिक श्लोक पढ़ें (Read Verse of the Day)', defaultDone: false, xp: 20 },
  { id: 'task-2', title: 'श्लोक की हिंदी व्याख्या / ऑडियो सुनें (Listen to Hindi Audio)', defaultDone: false, xp: 25 },
  { id: 'task-3', title: '5 मिनट मौन ध्यान व श्लोक चिंतन (5-Min Contemplation)', defaultDone: false, xp: 30 },
  { id: 'task-4', title: 'एक पसंदीदा श्लोक सहेजें या दोहराएं (Review Saved Shloka)', defaultDone: false, xp: 15 },
  { id: 'task-5', title: 'आज के श्लोक से सीखा व्यावहारिक संदेश डायरी में लिखें', defaultDone: false, xp: 20 },
];

// Sample Gita Daily Quizzes
const DAILY_QUIZZES = [
  {
    question: 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन — यह अमर उपदेश किस अध्याय का है?',
    options: ['अध्याय 1 (अर्जुनविषादयोग)', 'अध्याय 2 (सांख्ययोग)', 'अध्याय 3 (कर्मयोग)', 'अध्याय 4 (ज्ञानकर्मसंन्यासयोग)'],
    correct: 1,
    explanation: 'यह प्रसिद्ध श्लोक अध्याय 2 (सांख्ययोग) का 47वाँ श्लोक है, जो निष्काम कर्म का मूल आधार है।'
  },
  {
    question: 'श्रीमद्भगवद्गीता में कुल कितने अध्याय और श्लोक हैं?',
    options: ['16 अध्याय, 600 श्लोक', '18 अध्याय, 700 श्लोक', '12 अध्याय, 500 श्लोक', '24 अध्याय, 1000 श्लोक'],
    correct: 1,
    explanation: 'श्रीमद्भगवद्गीता में 18 अध्याय और कुल 700 (परंपरागत 701) दिव्य श्लोक हैं।'
  },
  {
    question: 'गीता में भगवान श्रीकृष्ण ने अर्जुन को किस स्थान पर उपदेश दिया था?',
    options: ['हस्तिनापुर राजसभा', 'कुरुक्षेत्र की युद्धभूमि', 'वृंदावन के कदंब वृक्ष के नीचे', 'नैमिषारण्य तीर्थ'],
    correct: 1,
    explanation: 'भगवान श्रीकृष्ण ने कुरुक्षेत्र की धर्मभूमि में दोनों सेनाओं के मध्य रथ खड़ा करके यह उपदेश दिया था।'
  }
];

export default function DashboardClient({ user, dailyVerse, chapters, popularVerses }) {
  const {
    language,
    bookmarks,
    toggleBookmark,
    isBookmarked,
    readingStreak,
    readingHistory,
    personalNotes,
    addPersonalNote,
    deletePersonalNote,
    playTrack
  } = useStore();

  const t = getTranslation(language);

  // Active Tab: 'overview' | 'tasks' | 'favorites' | 'mala' | 'quiz' | 'timer' | 'journal'
  const [activeTab, setActiveTab] = useState('overview');

  // Daily Tasks state with localStorage key based on today's date
  const todayKey = new Date().toISOString().slice(0, 10);
  const [dailyTasks, setDailyTasks] = useState(DEFAULT_TASKS);
  const [newTaskInput, setNewTaskInput] = useState('');

  // Japa Mala Counter State
  const [malaCount, setMalaCount] = useState(0);
  const [malaRounds, setMalaRounds] = useState(0);
  const [selectedMantra, setSelectedMantra] = useState('ॐ नमो भगवते वासुदेवाय');

  // Gita Quiz State
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState(0);

  // Meditation Timer State
  const [timerSeconds, setTimerSeconds] = useState(300); // 5 mins
  const [timerActive, setTimerActive] = useState(false);
  const [timerInitial, setTimerInitial] = useState(300);

  // Journal Note State
  const [journalText, setJournalText] = useState('');

  // Chapter filter for saved verses
  const [selectedChapterFilter, setSelectedChapterFilter] = useState('all');

  // Sync User Login & Activity with Server
  useEffect(() => {
    fetch('/api/auth/sync', { method: 'POST' }).catch((err) => {
      console.warn('Sync activity warning:', err);
    });
  }, []);

  // Load Daily Tasks from LocalStorage
  useEffect(() => {
    try {
      const savedTasks = localStorage.getItem(`shlokvani_tasks_${todayKey}`);
      if (savedTasks) {
        setDailyTasks(JSON.parse(savedTasks));
      }
    } catch (e) {
      console.warn(e);
    }
  }, [todayKey]);

  // Save Daily Tasks to LocalStorage
  const updateTasks = (newTasks) => {
    setDailyTasks(newTasks);
    try {
      localStorage.setItem(`shlokvani_tasks_${todayKey}`, JSON.stringify(newTasks));
    } catch (e) {
      console.warn(e);
    }
  };

  const toggleTask = (taskId) => {
    const updated = dailyTasks.map(t => 
      t.id === taskId ? { ...t, done: !t.done } : t
    );
    updateTasks(updated);
  };

  const addNewTask = (e) => {
    e.preventDefault();
    if (!newTaskInput.trim()) return;
    const newTask = {
      id: `task-${Date.now()}`,
      title: newTaskInput.trim(),
      done: false,
      xp: 15
    };
    updateTasks([...dailyTasks, newTask]);
    setNewTaskInput('');
  };

  const removeTask = (taskId) => {
    updateTasks(dailyTasks.filter(t => t.id !== taskId));
  };

  // Timer Effect
  useEffect(() => {
    let interval = null;
    if (timerActive && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds(sec => sec - 1);
      }, 1000);
    } else if (timerSeconds === 0 && timerActive) {
      setTimerActive(false);
      alert('साधना पूर्ण हुई! ॐ शान्तिः शान्तिः शान्तिः।');
    }
    return () => clearInterval(interval);
  }, [timerActive, timerSeconds]);

  // Mala Count Increment
  const handleMalaIncrement = () => {
    if (malaCount + 1 >= 108) {
      setMalaCount(0);
      setMalaRounds(r => r + 1);
    } else {
      setMalaCount(c => c + 1);
    }
  };

  // Play Hindi Audio helper
  const handlePlayHindiAudio = (verse) => {
    playTrack({
      title: `${verse.text.split('॥')[0] || verse.text.slice(0, 45)}॥`,
      subtitle: `अध्याय ${verse.chapter_number}, श्लोक ${verse.verse_number} • हिंदी भावार्थ`,
      audioUrl: verse.audio_url || 'https://archive.org/download/SrimadBhagavadGita_201712/Srimad%20Bhagavad%20Gita/03%20Sankhya%20Yogam.mp3',
      chapterNumber: verse.chapter_number,
      verseNumber: verse.verse_number,
      text: verse.text,
      translation_hi: verse.translation_hi,
      isHindiAudio: true,
    });
  };

  // Tasks progress
  const completedTasksCount = dailyTasks.filter(t => t.done).length;
  const taskProgressPercent = dailyTasks.length > 0 
    ? Math.round((completedTasksCount / dailyTasks.length) * 100) 
    : 0;

  // Spiritual Level Calculation
  const totalXP = (completedTasksCount * 25) + (readingStreak * 50) + (bookmarks.length * 10);
  let spiritualRank = 'जिज्ञासु (Beginner Seeker)';
  if (totalXP >= 300) spiritualRank = 'साधक (Diligent Seeker)';
  if (totalXP >= 600) spiritualRank = 'कर्मयोगी (Karma Yogi)';
  if (totalXP >= 1000) spiritualRank = 'ज्ञानपिपासु (Spiritual Scholar)';

  // Filtered bookmarks
  const filteredBookmarks = bookmarks.filter(b => {
    if (selectedChapterFilter === 'all') return true;
    return b.chapterNumber === parseInt(selectedChapterFilter);
  });

  return (
    <div className="min-h-screen bg-[#FDFBF7] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">

        {/* TOP PROFILE BANNER */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-saffron-600 via-saffron-500 to-amber-500 text-white p-6 sm:p-8 shadow-xl">
          <div className="absolute right-0 top-0 translate-x-10 -translate-y-10 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute left-1/3 bottom-0 w-48 h-48 bg-amber-400/20 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center space-x-4 sm:space-x-5">
              <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/20 backdrop-blur-md p-1 border-2 border-white/40 shadow-inner flex-shrink-0 flex items-center justify-center">
                {user.imageUrl ? (
                  <Image
                    src={user.imageUrl}
                    alt={user.fullName}
                    width={80}
                    height={80}
                    className="w-full h-full object-cover rounded-xl"
                  />
                ) : (
                  <span className="text-3xl font-devanagari font-bold text-white">ॐ</span>
                )}
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl sm:text-3xl font-bold font-devanagari tracking-tight">
                    {user.fullName}
                  </h1>
                  {user.isAdmin && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/25 backdrop-blur-md text-xs font-semibold text-white border border-white/30">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Admin
                    </span>
                  )}
                </div>
                <p className="text-white/80 text-xs sm:text-sm mt-0.5">
                  {user.email} • पदवी: <strong className="text-white">{spiritualRank}</strong>
                </p>
                <div className="flex items-center gap-3 mt-2 text-xs font-medium text-white/90">
                  <span className="flex items-center gap-1 bg-black/15 px-2.5 py-1 rounded-full">
                    <Flame className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
                    {readingStreak || 1} दिन का स्वाध्याय क्रम (Streak)
                  </span>
                  <span className="flex items-center gap-1 bg-black/15 px-2.5 py-1 rounded-full">
                    <Bookmark className="w-3.5 h-3.5 text-white" />
                    {bookmarks.length} सहेजे गए श्लोक
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5">
              {user.isAdmin && (
                <Link
                  href="/admin"
                  className="px-4 py-2 rounded-xl bg-white text-saffron-700 hover:bg-orange-50 font-semibold text-xs sm:text-sm shadow-md transition-all flex items-center gap-1.5"
                >
                  <ShieldCheck className="w-4 h-4 text-saffron-600" />
                  एडमिन कंसोल
                </Link>
              )}
              <Link
                href="/bhagavad-gita/chapters"
                className="px-4 py-2 rounded-xl bg-white/20 hover:bg-white/30 text-white font-medium text-xs sm:text-sm backdrop-blur-md border border-white/30 transition-all flex items-center gap-1.5"
              >
                <BookOpen className="w-4 h-4" />
                गीता अध्याय पढ़ें
              </Link>
            </div>
          </div>
        </div>

        {/* NAVIGATION PILL TABS */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-gray-200">
          {[
            { id: 'overview', label: 'डैशबोर्ड अवलोकन (Overview)', icon: Sparkles },
            { id: 'tasks', label: 'दैनिक संकल्प (Daily Tasks)', icon: CheckCircle2, badge: `${completedTasksCount}/${dailyTasks.length}` },
            { id: 'favorites', label: 'सहेजे गए श्लोक (Saved)', icon: Heart, badge: bookmarks.length },
            { id: 'mala', label: '108 जप माला (Japa Counter)', icon: Circle },
            { id: 'quiz', label: 'गीता प्रश्नोत्तरी (Daily Quiz)', icon: Trophy },
            { id: 'timer', label: 'ध्यान टाइमर (Meditation)', icon: Clock },
            { id: 'journal', label: 'चिंतन डायरी (Notes)', icon: FileText, badge: personalNotes?.length || 0 },
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-saffron-600 text-white shadow-md'
                    : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200/70'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-gray-500'}`} />
                <span>{tab.label}</span>
                {tab.badge !== undefined && (
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                    isActive ? 'bg-white/25 text-white' : 'bg-gray-100 text-gray-700'
                  }`}>
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* TAB CONTENT AREAS */}

        {/* 1. OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Quick Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-sm flex items-center space-x-3.5">
                <div className="w-12 h-12 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center flex-shrink-0">
                  <Flame className="w-6 h-6 fill-current" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">{readingStreak || 1}</div>
                  <div className="text-xs text-gray-500 font-medium">दिवसीय साधना क्रम</div>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-sm flex items-center space-x-3.5">
                <div className="w-12 h-12 rounded-xl bg-green-50 text-green-600 flex items-center justify-center flex-shrink-0">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">{taskProgressPercent}%</div>
                  <div className="text-xs text-gray-500 font-medium">आज के संकल्प पूर्ण</div>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-sm flex items-center space-x-3.5">
                <div className="w-12 h-12 rounded-xl bg-red-50 text-red-600 flex items-center justify-center flex-shrink-0">
                  <Heart className="w-6 h-6 fill-current" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">{bookmarks.length}</div>
                  <div className="text-xs text-gray-500 font-medium">पसंदीदा श्लोक</div>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-sm flex items-center space-x-3.5">
                <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center flex-shrink-0">
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">{personalNotes?.length || 0}</div>
                  <div className="text-xs text-gray-500 font-medium">व्यक्तिगत नोट्स</div>
                </div>
              </div>
            </div>

            {/* Split Grid: Today's Tasks & Today's Verse */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Daily Tasks Card */}
              <div className="lg:col-span-7 bg-white p-6 sm:p-7 rounded-3xl border border-gray-200/80 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-lg font-bold text-gray-900 font-devanagari flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-saffron-600" />
                      आज का दैनिक संकल्प (Daily Sadhana)
                    </h2>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {completedTasksCount} of {dailyTasks.length} संकल्प पूरे हुए
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab('tasks')}
                    className="text-xs font-semibold text-saffron-600 hover:text-saffron-700"
                  >
                    सभी देखें &rarr;
                  </button>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-gray-100 rounded-full h-2 mb-6 overflow-hidden">
                  <div 
                    className="bg-saffron-600 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${taskProgressPercent}%` }}
                  />
                </div>

                <div className="space-y-2.5">
                  {dailyTasks.slice(0, 4).map(task => (
                    <div
                      key={task.id}
                      onClick={() => toggleTask(task.id)}
                      className={`flex items-center justify-between p-3.5 rounded-2xl border cursor-pointer transition-all ${
                        task.done
                          ? 'bg-green-50/60 border-green-200 text-gray-500 line-through'
                          : 'bg-white border-gray-200 hover:border-saffron-300 hover:bg-orange-50/20 text-gray-800'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        {task.done ? (
                          <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />
                        ) : (
                          <Circle className="w-5 h-5 text-gray-400 flex-shrink-0" />
                        )}
                        <span className="text-xs sm:text-sm font-medium font-devanagari">
                          {task.title}
                        </span>
                      </div>
                      <span className="text-[10px] font-bold text-saffron-600 bg-saffron-50 px-2 py-0.5 rounded-full flex-shrink-0">
                        +{task.xp} XP
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Today's Verse of the Day Card with Hindi Audio Button */}
              {dailyVerse && (
                <div className="lg:col-span-5 bg-gradient-to-br from-amber-50/50 via-white to-orange-50/30 p-6 sm:p-7 rounded-3xl border border-amber-200/70 shadow-sm flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-saffron-100 text-saffron-700 text-xs font-semibold">
                        <Sparkles className="w-3.5 h-3.5" />
                        आज का श्लोक
                      </span>
                      <span className="text-xs text-gray-500 font-medium">
                        अध्याय {dailyVerse.chapter_number}, श्लोक {dailyVerse.verse_number}
                      </span>
                    </div>

                    <p className="text-base sm:text-lg font-devanagari font-bold text-gray-900 leading-relaxed mb-3">
                      {dailyVerse.text}
                    </p>

                    <p className="text-xs sm:text-sm text-gray-600 leading-relaxed italic border-l-2 border-saffron-400 pl-3 mb-4">
                      {dailyVerse.translation_hi}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-amber-200/50">
                    <button
                      onClick={() => handlePlayHindiAudio(dailyVerse)}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-saffron-600 hover:bg-saffron-700 text-white text-xs sm:text-sm font-semibold shadow-sm transition-all"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      हिंदी ऑडियो सुनें
                    </button>
                    <Link
                      href={`/bhagavad-gita/chapter/${dailyVerse.chapter_number}/verse/${dailyVerse.verse_number}`}
                      className="px-4 py-2.5 rounded-xl border border-gray-300 hover:bg-white text-gray-700 text-xs sm:text-sm font-semibold transition-all"
                    >
                      विस्तार देखें
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Activity Shortcuts */}
            <div>
              <h3 className="text-base font-bold text-gray-900 font-devanagari mb-4">
                अतिरिक्त आध्यात्मिक गतिविधियाँ (Spiritual Activities)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div
                  onClick={() => setActiveTab('mala')}
                  className="p-5 rounded-2xl bg-white border border-gray-200/80 hover:border-saffron-300 hover:shadow-md transition-all cursor-pointer group"
                >
                  <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                    <Circle className="w-5 h-5" />
                  </div>
                  <h4 className="font-bold text-gray-900 font-devanagari text-sm">108 डिजिटल जप माला</h4>
                  <p className="text-xs text-gray-500 mt-1">मंत्र जाप और मन की एकाग्रता के लिए काउंटर।</p>
                </div>

                <div
                  onClick={() => setActiveTab('quiz')}
                  className="p-5 rounded-2xl bg-white border border-gray-200/80 hover:border-saffron-300 hover:shadow-md transition-all cursor-pointer group"
                >
                  <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                    <Trophy className="w-5 h-5" />
                  </div>
                  <h4 className="font-bold text-gray-900 font-devanagari text-sm">गीता ज्ञान प्रश्नोत्तरी</h4>
                  <p className="text-xs text-gray-500 mt-1">श्रीमद्भगवद्गीता के गहन श्लोकों पर आधारित क्विज़।</p>
                </div>

                <div
                  onClick={() => setActiveTab('timer')}
                  className="p-5 rounded-2xl bg-white border border-gray-200/80 hover:border-saffron-300 hover:shadow-md transition-all cursor-pointer group"
                >
                  <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                    <Clock className="w-5 h-5" />
                  </div>
                  <h4 className="font-bold text-gray-900 font-devanagari text-sm">शान्ति ध्यान टाइमर</h4>
                  <p className="text-xs text-gray-500 mt-1">5 से 10 मिनट का मौन श्लोक चिंतन व ध्यान सत्र।</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. DAILY TASKS TAB */}
        {activeTab === 'tasks' && (
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-200/80 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-gray-900 font-devanagari flex items-center gap-2">
                  <CheckCircle2 className="w-6 h-6 text-saffron-600" />
                  दैनिक आध्यात्मिक संकल्प (Daily Spiritual Tasks)
                </h2>
                <p className="text-xs text-gray-500 mt-1">
                  प्रत्येक दिन अपने संकल्प पूरे करके स्वाध्याय की निरंतरता बनाए रखें।
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-saffron-50 text-saffron-700 border border-saffron-200">
                  {completedTasksCount} / {dailyTasks.length} पूर्ण ({taskProgressPercent}%)
                </span>
              </div>
            </div>

            {/* Task Input Form */}
            <form onSubmit={addNewTask} className="flex gap-2">
              <input
                type="text"
                placeholder="नया दैनिक संकल्प जोड़ें (उदा. 1 अध्याय का पारायण, 108 राम नाम)..."
                value={newTaskInput}
                onChange={e => setNewTaskInput(e.target.value)}
                className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-saffron-500 font-devanagari"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-saffron-600 hover:bg-saffron-700 text-white font-medium text-sm flex items-center gap-1.5 shadow-sm"
              >
                <Plus className="w-4 h-4" />
                जोड़ें
              </button>
            </form>

            {/* Tasks List */}
            <div className="space-y-3">
              {dailyTasks.map(task => (
                <div
                  key={task.id}
                  className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${
                    task.done
                      ? 'bg-green-50/50 border-green-200'
                      : 'bg-white border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div
                    onClick={() => toggleTask(task.id)}
                    className="flex items-center gap-3.5 flex-1 cursor-pointer"
                  >
                    {task.done ? (
                      <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />
                    ) : (
                      <Circle className="w-5 h-5 text-gray-400 flex-shrink-0" />
                    )}
                    <span className={`text-sm font-devanagari font-medium ${
                      task.done ? 'line-through text-gray-400' : 'text-gray-800'
                    }`}>
                      {task.title}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-saffron-600 bg-saffron-50 px-2 py-0.5 rounded-full">
                      +{task.xp} XP
                    </span>
                    <button
                      onClick={() => removeTask(task.id)}
                      className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors"
                      title="हटाएं"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. SAVED / FAVORITE SHLOKAS TAB */}
        {activeTab === 'favorites' && (
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-200/80 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-gray-900 font-devanagari flex items-center gap-2">
                  <Heart className="w-6 h-6 text-red-500 fill-red-500" />
                  मेरे पसंदीदा एवं सहेजे गए श्लोक ({bookmarks.length})
                </h2>
                <p className="text-xs text-gray-500 mt-1">
                  आपके द्वारा बुकमार्क किए गए पवित्र श्लोक, जिनका आप नियमित चिंतन कर सकते हैं।
                </p>
              </div>

              {/* Filter by Chapter */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-500 font-medium">अध्याय:</span>
                <select
                  value={selectedChapterFilter}
                  onChange={e => setSelectedChapterFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-gray-300 text-xs font-medium text-gray-700 bg-white focus:outline-none focus:ring-1 focus:ring-saffron-500"
                >
                  <option value="all">सभी 18 अध्याय</option>
                  {chapters?.map(c => (
                    <option key={c.chapter_number} value={c.chapter_number}>
                      अध्याय {c.chapter_number}: {c.name_hi}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {filteredBookmarks.length === 0 ? (
              <div className="text-center py-12 bg-gray-50 rounded-2xl border border-dashed border-gray-300">
                <Bookmark className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <h3 className="text-base font-bold font-devanagari text-gray-700">कोई सहेजा गया श्लोक नहीं मिला</h3>
                <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
                  गीता पढ़ते समय किसी भी श्लोक के पास बने Bookmark या Heart बटन पर क्लिक करके उसे यहाँ सहेजें।
                </p>
                <Link
                  href="/bhagavad-gita/chapters"
                  className="inline-flex items-center gap-1.5 mt-4 px-4 py-2 rounded-xl bg-saffron-600 text-white text-xs font-semibold shadow-sm hover:bg-saffron-700 transition-all"
                >
                  श्लोक पढ़ना शुरू करें
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredBookmarks.map(b => (
                  <div
                    key={`${b.chapterNumber}-${b.verseNumber}`}
                    className="p-5 rounded-2xl border border-gray-200/90 bg-gradient-to-br from-white to-orange-50/10 hover:border-saffron-300 hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold text-saffron-600 bg-saffron-50 px-2.5 py-0.5 rounded-full">
                          अध्याय {b.chapterNumber}, श्लोक {b.verseNumber}
                        </span>
                        <button
                          onClick={() => toggleBookmark(b)}
                          className="p-1 text-red-500 hover:text-red-700 rounded-lg hover:bg-red-50"
                          title="पसंदीदा से हटाएं"
                        >
                          <Heart className="w-4 h-4 fill-current" />
                        </button>
                      </div>

                      <p className="text-sm font-devanagari font-bold text-gray-900 mb-2 leading-relaxed">
                        {b.text}
                      </p>

                      {b.translation_hi && (
                        <p className="text-xs text-gray-600 line-clamp-2 italic mb-3">
                          {b.translation_hi}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 pt-3 border-t border-gray-100">
                      <button
                        onClick={() => handlePlayHindiAudio({
                          text: b.text,
                          chapter_number: b.chapterNumber,
                          verse_number: b.verseNumber,
                          translation_hi: b.translation_hi,
                          audio_url: b.audioUrl
                        })}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-saffron-50 text-saffron-700 hover:bg-saffron-100 text-xs font-medium transition-colors"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        हिंदी ऑडियो
                      </button>
                      <Link
                        href={`/bhagavad-gita/chapter/${b.chapterNumber}/verse/${b.verseNumber}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-gray-200 text-gray-600 hover:text-gray-900 text-xs font-medium transition-colors"
                      >
                        पूरा श्लोक पढ़ें &rarr;
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 4. DIGITAL JAPA MALA (108 COUNTER) TAB */}
        {activeTab === 'mala' && (
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-200/80 shadow-sm max-w-xl mx-auto text-center space-y-6">
            <div>
              <span className="inline-block px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-semibold mb-2">
                108 जप माला साधना
              </span>
              <h2 className="text-2xl font-bold text-gray-900 font-devanagari">
                डिजिटल मंत्र जाप काउंटर
              </h2>
              <p className="text-xs text-gray-500 mt-1">
                मन को शांत व एकाग्र करने के लिए पवित्र भगवन्नाम का स्मरण करें।
              </p>
            </div>

            {/* Mantra Selector */}
            <div className="flex flex-wrap justify-center gap-2">
              {[
                'ॐ नमो भगवते वासुदेवाय',
                'हरे कृष्ण हरे कृष्ण कृष्ण कृष्ण हरे हरे',
                'ॐ नमः शिवाय',
                'ॐ भूर्भुवः स्वः तत्सवितुर्वरेण्यम्'
              ].map(mantra => (
                <button
                  key={mantra}
                  onClick={() => setSelectedMantra(mantra)}
                  className={`px-3 py-1.5 rounded-full text-xs font-devanagari transition-all ${
                    selectedMantra === mantra
                      ? 'bg-saffron-600 text-white font-bold shadow-sm'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {mantra}
                </button>
              ))}
            </div>

            {/* Circular Beads Counter Visual */}
            <div className="relative py-8 flex flex-col items-center justify-center">
              <button
                onClick={handleMalaIncrement}
                className="w-48 h-48 rounded-full bg-gradient-to-tr from-saffron-500 to-amber-400 text-white flex flex-col items-center justify-center shadow-2xl hover:scale-105 active:scale-95 transition-all focus:outline-none border-4 border-white ring-8 ring-amber-100 cursor-pointer"
              >
                <span className="text-5xl font-bold font-devanagari">{malaCount}</span>
                <span className="text-xs text-white/90 mt-1 uppercase tracking-wider font-semibold">/ 108 जप</span>
                <span className="text-[11px] text-white/80 mt-2 font-devanagari">स्पर्श करके जपें</span>
              </button>
            </div>

            {/* Rounds Information & Reset */}
            <div className="flex items-center justify-center gap-6 text-sm">
              <div className="bg-amber-50 px-4 py-2 rounded-2xl border border-amber-200">
                <span className="text-xs text-gray-500 block">पूर्ण की गई मालाएँ (Rounds):</span>
                <span className="text-xl font-bold text-saffron-700">{malaRounds}</span>
              </div>
              <button
                onClick={() => {
                  if (confirm('क्या आप जाप काउंटर रीसेट करना चाहते हैं?')) {
                    setMalaCount(0);
                    setMalaRounds(0);
                  }
                }}
                className="flex items-center gap-1.5 px-4 py-2 rounded-2xl border border-gray-300 text-gray-600 hover:bg-gray-50 text-xs font-medium"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                रीसेट करें
              </button>
            </div>
          </div>
        )}

        {/* 5. GITA QUIZ TAB */}
        {activeTab === 'quiz' && (
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-200/80 shadow-sm max-w-2xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <span className="inline-block px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-semibold mb-1">
                  प्रश्न {quizIndex + 1} / {DAILY_QUIZZES.length}
                </span>
                <h2 className="text-xl font-bold text-gray-900 font-devanagari">
                  आज की गीता प्रश्नोत्तरी
                </h2>
              </div>
              <div className="text-xs font-bold text-gray-500 bg-gray-100 px-3 py-1.5 rounded-full">
                अंक: {quizScore}
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-amber-50/50 border border-amber-100">
              <p className="text-base font-bold font-devanagari text-gray-900 leading-relaxed">
                {DAILY_QUIZZES[quizIndex].question}
              </p>
            </div>

            {/* Options */}
            <div className="space-y-3">
              {DAILY_QUIZZES[quizIndex].options.map((opt, idx) => {
                let btnStyle = 'bg-white border-gray-200 hover:border-saffron-300 text-gray-700';
                if (quizSubmitted) {
                  if (idx === DAILY_QUIZZES[quizIndex].correct) {
                    btnStyle = 'bg-green-50 border-green-500 text-green-800 font-bold';
                  } else if (idx === selectedOption) {
                    btnStyle = 'bg-red-50 border-red-400 text-red-700';
                  }
                } else if (selectedOption === idx) {
                  btnStyle = 'bg-saffron-50 border-saffron-500 text-saffron-800 font-semibold';
                }

                return (
                  <button
                    key={idx}
                    disabled={quizSubmitted}
                    onClick={() => setSelectedOption(idx)}
                    className={`w-full text-left p-4 rounded-2xl border text-sm font-devanagari transition-all flex items-center justify-between ${btnStyle}`}
                  >
                    <span>{opt}</span>
                    {quizSubmitted && idx === DAILY_QUIZZES[quizIndex].correct && (
                      <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Explanation when submitted */}
            {quizSubmitted && (
              <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 text-xs text-blue-900 leading-relaxed font-devanagari">
                <strong>ज्ञान बिंदु:</strong> {DAILY_QUIZZES[quizIndex].explanation}
              </div>
            )}

            {/* Submit / Next Button */}
            <div className="flex justify-end gap-3 pt-2">
              {!quizSubmitted ? (
                <button
                  disabled={selectedOption === null}
                  onClick={() => {
                    setQuizSubmitted(true);
                    if (selectedOption === DAILY_QUIZZES[quizIndex].correct) {
                      setQuizScore(s => s + 10);
                    }
                  }}
                  className="px-6 py-2.5 rounded-xl bg-saffron-600 hover:bg-saffron-700 text-white font-semibold text-sm disabled:opacity-50 transition-all"
                >
                  उत्तर जांचें
                </button>
              ) : (
                <button
                  onClick={() => {
                    if (quizIndex + 1 < DAILY_QUIZZES.length) {
                      setQuizIndex(i => i + 1);
                      setSelectedOption(null);
                      setQuizSubmitted(false);
                    } else {
                      alert(`प्रश्नोत्तरी संपन्न! आपका कुल स्कोर: ${quizScore + (selectedOption === DAILY_QUIZZES[quizIndex].correct ? 10 : 0)} अंक`);
                      setQuizIndex(0);
                      setSelectedOption(null);
                      setQuizSubmitted(false);
                      setQuizScore(0);
                    }
                  }}
                  className="px-6 py-2.5 rounded-xl bg-saffron-600 hover:bg-saffron-700 text-white font-semibold text-sm transition-all flex items-center gap-1.5"
                >
                  {quizIndex + 1 < DAILY_QUIZZES.length ? 'अगला प्रश्न' : 'पुनः प्रारंभ करें'} &rarr;
                </button>
              )}
            </div>
          </div>
        )}

        {/* 6. MEDITATION TIMER TAB */}
        {activeTab === 'timer' && (
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-200/80 shadow-sm max-w-lg mx-auto text-center space-y-6">
            <div>
              <span className="inline-block px-3 py-1 rounded-full bg-purple-100 text-purple-800 text-xs font-semibold mb-1">
                शान्ति ध्यान सत्र
              </span>
              <h2 className="text-2xl font-bold text-gray-900 font-devanagari">
                मौन एवं श्लोक चिंतन टाइमर
              </h2>
              <p className="text-xs text-gray-500 mt-1">
                नेत्र बंद करके आज के श्लोक के गूढ़ अर्थ का हृदय में अनुभव करें।
              </p>
            </div>

            {/* Time Presets */}
            <div className="flex justify-center gap-2">
              {[
                { label: '3 मिनट', sec: 180 },
                { label: '5 मिनट', sec: 300 },
                { label: '10 मिनट', sec: 600 }
              ].map(p => (
                <button
                  key={p.sec}
                  disabled={timerActive}
                  onClick={() => {
                    setTimerInitial(p.sec);
                    setTimerSeconds(p.sec);
                  }}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                    timerInitial === p.sec
                      ? 'bg-purple-600 text-white shadow-sm'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            {/* Big Timer Display */}
            <div className="py-8">
              <div className="w-52 h-52 rounded-full border-4 border-purple-200 bg-purple-50/50 mx-auto flex flex-col items-center justify-center shadow-inner">
                <span className="text-5xl font-mono font-bold text-purple-900">
                  {Math.floor(timerSeconds / 60).toString().padStart(2, '0')}:
                  {(timerSeconds % 60).toString().padStart(2, '0')}
                </span>
                <span className="text-xs text-purple-600 font-devanagari mt-2">
                  {timerActive ? 'ध्यान साधना जारी है...' : 'प्रारंभ करने के लिए तैयार'}
                </span>
              </div>
            </div>

            {/* Controls */}
            <div className="flex justify-center gap-4">
              <button
                onClick={() => setTimerActive(!timerActive)}
                className={`px-8 py-3 rounded-2xl text-white font-bold text-sm shadow-md transition-all ${
                  timerActive 
                    ? 'bg-amber-600 hover:bg-amber-700' 
                    : 'bg-purple-600 hover:bg-purple-700'
                }`}
              >
                {timerActive ? 'रोकें (Pause)' : 'प्रारंभ करें (Start)'}
              </button>
              <button
                onClick={() => {
                  setTimerActive(false);
                  setTimerSeconds(timerInitial);
                }}
                className="px-4 py-3 rounded-2xl border border-gray-300 text-gray-700 hover:bg-gray-50 text-sm font-semibold transition-all"
              >
                रीसेट
              </button>
            </div>
          </div>
        )}

        {/* 7. JOURNAL / REFLECTION NOTES TAB */}
        {activeTab === 'journal' && (
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-200/80 shadow-sm space-y-6">
            <div>
              <h2 className="text-xl font-bold text-gray-900 font-devanagari flex items-center gap-2">
                <FileText className="w-6 h-6 text-saffron-600" />
                मेरी आध्यात्मिक चिंतन डायरी (Personal Journal)
              </h2>
              <p className="text-xs text-gray-500 mt-1">
                श्लोकों से मिले आत्मज्ञान और अपने जीवन के संकल्पों को यहाँ लिख कर संजोएं।
              </p>
            </div>

            {/* New Note Form */}
            <div className="p-4 rounded-2xl bg-orange-50/40 border border-orange-200/60 space-y-3">
              <textarea
                rows={3}
                placeholder="आज आपने गीता से क्या सीखा? अपने विचार यहाँ लिखें..."
                value={journalText}
                onChange={e => setJournalText(e.target.value)}
                className="w-full p-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-saffron-500 font-devanagari"
              />
              <div className="flex justify-end">
                <button
                  onClick={() => {
                    if (!journalText.trim()) return;
                    addPersonalNote('general', null, journalText.trim());
                    setJournalText('');
                  }}
                  className="px-5 py-2 rounded-xl bg-saffron-600 hover:bg-saffron-700 text-white text-xs font-semibold shadow-sm transition-all"
                >
                  नोट सहेजें
                </button>
              </div>
            </div>

            {/* Notes List */}
            {(!personalNotes || personalNotes.length === 0) ? (
              <div className="text-center py-10 bg-gray-50 rounded-2xl border border-dashed border-gray-200 text-gray-400 text-xs">
                अभी तक कोई व्यक्तिगत नोट नहीं लिखा गया है।
              </div>
            ) : (
              <div className="space-y-3">
                {personalNotes.map(n => (
                  <div key={n.id} className="p-4 rounded-2xl border border-gray-200 bg-white flex items-start justify-between gap-4">
                    <div>
                      <span className="text-[10px] text-gray-400 block mb-1">
                        {new Date(n.updatedAt || n.createdAt).toLocaleDateString('hi-IN', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric'
                        })}
                      </span>
                      <p className="text-sm text-gray-800 font-devanagari whitespace-pre-wrap">
                        {n.text}
                      </p>
                    </div>
                    <button
                      onClick={() => deletePersonalNote(n.id)}
                      className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50"
                      title="नोट हटाएं"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
