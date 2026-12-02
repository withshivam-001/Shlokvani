import React from 'react';
import { getVerseOfTheDay, getChapter } from '@/lib/gitaService';
import VerseReaderClient from '@/app/bhagavad-gita/chapter/[chapterNumber]/verse/[verseNumber]/VerseReaderClient';
import DailyVerseHeader from './DailyVerseHeader';

export const metadata = {
  title: 'आज का श्लोक (Verse of the Day) – Shlokvani',
  description: 'प्रतिदिन एक पावन श्लोक का अध्ययन करें और अपने जीवन को सकारात्मक व शांतिपूर्ण बनाएं।',
};

export default async function DailyVersePage() {
  const daily = await getVerseOfTheDay();
  const verse = daily.verse;
  const chapter = await getChapter(verse.chapter_number);

  return (
    <div className="py-6">
      <DailyVerseHeader date={daily.date} />

      <VerseReaderClient
        verse={verse}
        chapter={chapter}
        prevVerse={null}
        nextVerse={null}
        totalInChapter={chapter.verses_count}
      />
    </div>
  );
}
