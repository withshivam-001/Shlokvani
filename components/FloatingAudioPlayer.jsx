'use client';

import React, { useRef, useEffect, useState } from 'react';
import Link from 'next/link';
import { 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward, 
  Volume2, 
  VolumeX, 
  Sliders, 
  ChevronDown, 
  ChevronUp, 
  Bookmark, 
  Heart, 
  Share2, 
  X, 
  Sparkles, 
  Maximize2,
  Headphones
} from 'lucide-react';
import { useStore } from '@/store/useStore';
import { getTranslation } from '@/lib/i18n';

export default function FloatingAudioPlayer() {
  const { 
    currentTrack, 
    isPlaying, 
    togglePlay, 
    pauseTrack,
    playbackSpeed, 
    setPlaybackSpeed, 
    volume, 
    setVolume, 
    isMuted, 
    toggleMute,
    isPlayerExpanded, 
    togglePlayerExpand,
    isPlayerVisible,
    playTrack,
    language,
    toggleBookmark,
    isBookmarked
  } = useStore();

  const t = getTranslation(language);
  const audioRef = useRef(null);

  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isSpeechPlaying, setIsSpeechPlaying] = useState(false);
  const [speedMenuOpen, setSpeedMenuOpen] = useState(false);

  // Sync audio element with state
  useEffect(() => {
    if (!audioRef.current) return;
    audioRef.current.playbackRate = playbackSpeed;
    audioRef.current.volume = isMuted ? 0 : volume;
  }, [playbackSpeed, volume, isMuted]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch((err) => {
          console.warn('Network audio playback unavailable, falling back to Hindi narration:', err);
          // Fallback directly to Hindi audio narration as requested
          speakHindiNarration();
        });
      }
    } else {
      audio.pause();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        setIsSpeechPlaying(false);
      }
    }
  }, [isPlaying, currentTrack]);

  // Primary Hindi Audio Narration (User requirement: Hindi audio in all shlokas)
  const speakHindiNarration = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    // Prioritize Hindi translation & meaning over Sanskrit text
    const textToSpeak = currentTrack.translation_hi || 
      currentTrack.translation || 
      `अध्याय ${currentTrack.chapterNumber || ''} श्लोक ${currentTrack.verseNumber || ''} का हिंदी भावार्थ: ` + (currentTrack.title || '');

    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.rate = playbackSpeed * 0.95;
    utterance.pitch = 1.0;
    utterance.lang = 'hi-IN';

    // Prioritize high quality Hindi voice
    const voices = window.speechSynthesis.getVoices();
    const hiVoice = voices.find(v => v.lang.includes('hi') || v.name.toLowerCase().includes('hindi') || v.lang.startsWith('hi'));
    if (hiVoice) utterance.voice = hiVoice;

    utterance.onstart = () => setIsSpeechPlaying(true);
    utterance.onend = () => {
      setIsSpeechPlaying(false);
      pauseTrack();
    };
    utterance.onerror = () => {
      setIsSpeechPlaying(false);
      pauseTrack();
    };

    window.speechSynthesis.speak(utterance);
  };

  const handleTimeUpdate = () => {
    if (!audioRef.current) return;
    const cur = audioRef.current.currentTime;
    const dur = audioRef.current.duration || 1;
    setCurrentTime(cur);
    setDuration(dur);
    setProgress((cur / dur) * 100);
  };

  const handleSeek = (e) => {
    if (!audioRef.current || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pos = (e.clientX - rect.left) / rect.width;
    const newTime = pos * duration;
    audioRef.current.currentTime = newTime;
    setProgress(pos * 100);
  };

  const formatTime = (sec) => {
    if (isNaN(sec)) return '0:00';
    const mins = Math.floor(sec / 60);
    const secs = Math.floor(sec % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handleNext = () => {
    const nextVerse = (currentTrack.verseNumber || 1) + 1;
    const ch = currentTrack.chapterNumber || 2;
    playTrack({
      chapterNumber: ch,
      verseNumber: nextVerse,
      subtitle: `भगवद्गीता • अध्याय ${ch}, श्लोक ${nextVerse} (हिंदी भावार्थ)`,
      title: `अध्याय ${ch}, श्लोक ${nextVerse} हिंदी व्याख्या`,
      isHindiAudio: true,
    });
  };

  const handlePrev = () => {
    const prevVerse = Math.max(1, (currentTrack.verseNumber || 1) - 1);
    const ch = currentTrack.chapterNumber || 2;
    playTrack({
      chapterNumber: ch,
      verseNumber: prevVerse,
      subtitle: `भगवद्गीता • अध्याय ${ch}, श्लोक ${prevVerse} (हिंदी भावार्थ)`,
      title: `अध्याय ${ch}, श्लोक ${prevVerse} हिंदी व्याख्या`,
      isHindiAudio: true,
    });
  };

  if (!isPlayerVisible) return null;

  const bookmarked = currentTrack.chapterNumber && isBookmarked(currentTrack.chapterNumber, currentTrack.verseNumber);

  return (
    <>
      <audio
        ref={audioRef}
        src={currentTrack.audioUrl}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleNext}
        preload="metadata"
      />

      <div
        id="sticky-audio-bar"
        className={`fixed bottom-2 sm:bottom-4 left-2 right-2 sm:left-4 sm:right-4 max-w-4xl mx-auto bg-white/95 backdrop-blur-md border border-gray-200/90 shadow-floating-player rounded-2xl z-40 transition-all duration-300 ${
          isPlayerExpanded ? 'p-4 sm:p-5' : 'p-2.5 sm:p-3'
        }`}
      >
        <div className="flex items-center justify-between gap-2 sm:gap-3">
          
          {/* TRACK INFO LEFT */}
          <div className="flex items-center space-x-2 sm:space-x-3 w-5/12 sm:w-1/3 min-w-0">
            <Link
              href={currentTrack.chapterNumber ? `/bhagavad-gita/chapter/${currentTrack.chapterNumber}/verse/${currentTrack.verseNumber}` : '/'}
              className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-saffron-50 text-saffron-600 flex-shrink-0 flex items-center justify-center font-bold shadow-sm hover:scale-105 transition-transform"
            >
              <span className="text-base sm:text-xl font-devanagari select-none">ॐ</span>
            </Link>
            <div className="min-w-0">
              <div className="flex items-center gap-1">
                <span className="px-1.5 py-0.2 text-[9px] font-bold rounded bg-amber-100 text-amber-800">
                  {t.nav_audio}
                </span>
                <h5 className="text-xs sm:text-sm font-semibold text-gray-900 truncate font-devanagari">
                  {currentTrack.title}
                </h5>
              </div>
              <p className="text-[10px] sm:text-xs text-gray-500 truncate font-devanagari">
                {currentTrack.subtitle || `${t.gita_label} • ${t.hindi_audio_label}`}
              </p>
            </div>
          </div>

          {/* CENTER PLAYBACK CONTROLS */}
          <div className="flex flex-col items-center justify-center space-y-1 w-4/12 sm:w-1/3">
            <div className="flex items-center space-x-2 sm:space-x-4">
              <button
                onClick={handlePrev}
                className="text-gray-400 hover:text-gray-700 text-xs p-1 transition-colors"
                title={t.prev_verse}
              >
                <SkipBack className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>

              <button
                onClick={togglePlay}
                className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-saffron-600 text-white flex items-center justify-center hover:bg-saffron-700 transition-all shadow-md hover:scale-105 active:scale-95"
                title={isPlaying ? "Pause" : "Play Hindi Audio"}
              >
                {isPlaying ? (
                  <Pause className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current" />
                ) : (
                  <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current ml-0.5" />
                )}
              </button>

              <button
                onClick={handleNext}
                className="text-gray-400 hover:text-gray-700 text-xs p-1 transition-colors"
                title={t.next_verse}
              >
                <SkipForward className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
            </div>

            {/* Progress Bar & Timing */}
            <div className="w-full max-w-xs flex items-center space-x-1 sm:space-x-2">
              <span className="text-[9px] text-gray-400 hidden sm:inline">
                {formatTime(currentTime)}
              </span>
              <div
                onClick={handleSeek}
                className="flex-1 bg-gray-200 h-1.5 rounded-full overflow-hidden cursor-pointer relative group"
              >
                <div
                  className="bg-saffron-600 h-full rounded-full transition-all duration-150"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <span className="text-[9px] text-gray-400 hidden sm:inline">
                {formatTime(duration)}
              </span>
            </div>
          </div>

          {/* RIGHT ACTIONS: VOLUME, SPEED, HINDI NARRATION */}
          <div className="flex items-center justify-end space-x-1 sm:space-x-2 w-3/12 sm:w-1/3 text-gray-500">
            {/* Speed menu */}
            <div className="relative">
              <button
                onClick={() => setSpeedMenuOpen(!speedMenuOpen)}
                className="px-1.5 sm:px-2 py-1 rounded-full text-[10px] sm:text-[11px] font-medium text-gray-600 hover:bg-gray-100 flex items-center"
                title="Playback Speed"
              >
                <span>{playbackSpeed}x</span>
              </button>
              {speedMenuOpen && (
                <div className="absolute right-0 bottom-full mb-2 bg-white rounded-xl shadow-xl border border-gray-100 p-1.5 z-50 text-xs flex flex-col space-y-1">
                  {[0.75, 1.0, 1.25, 1.5, 2.0].map((s) => (
                    <button
                      key={s}
                      onClick={() => {
                        setPlaybackSpeed(s);
                        setSpeedMenuOpen(false);
                      }}
                      className={`px-3 py-1 rounded-lg text-left ${
                        playbackSpeed === s ? 'bg-saffron-50 text-saffron-600 font-bold' : 'hover:bg-gray-50'
                      }`}
                    >
                      {s}x
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Hindi Voice Narration Trigger Button */}
            <button
              onClick={speakHindiNarration}
              className={`p-1.5 rounded-full transition-colors hidden sm:inline-flex items-center gap-1 ${
                isSpeechPlaying ? 'text-saffron-600 bg-saffron-50' : 'hover:text-gray-800'
              }`}
              title="हिंदी व्याख्या व भावार्थ सुनें (Hindi Voice Narration)"
            >
              <Headphones className="w-3.5 h-3.5" />
            </button>

            {/* Volume Toggle */}
            <button
              onClick={toggleMute}
              className="p-1.5 hover:text-gray-800 text-xs hidden sm:inline-block transition-colors"
              title={isMuted ? "Unmute" : "Mute"}
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="w-4 h-4 text-red-500" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </button>

            {/* Bookmark */}
            {currentTrack.chapterNumber && (
              <button
                onClick={() => {
                  toggleBookmark({
                    chapter_number: currentTrack.chapterNumber,
                    verse_number: currentTrack.verseNumber,
                    text: currentTrack.text || currentTrack.title
                  });
                }}
                className={`p-1.5 transition-colors ${
                  bookmarked ? 'text-saffron-600' : 'hover:text-saffron-600 text-gray-400'
                }`}
                title={bookmarked ? t.bookmarked : t.bookmark}
              >
                <Bookmark className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${bookmarked ? 'fill-current' : ''}`} />
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
