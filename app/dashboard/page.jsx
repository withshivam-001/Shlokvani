import React from 'react';
import { currentUser } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { getVerseOfTheDay, getAllChapters, getPopularVerses } from '@/lib/gitaService';
import { checkIsAdmin } from '@/lib/adminAuth';
import DashboardClient from './DashboardClient';

export const metadata = {
  title: 'मेरा आध्यात्मिक डैशबोर्ड (User Dashboard) – Shlokvani',
  description: 'Manage your daily spiritual tasks, saved shlokas, favorites, digital japa mala, and reading progress on Shlokvani.',
};

export default async function DashboardPage() {
  const user = await currentUser();

  // If user is not authenticated, redirect to sign-in
  if (!user) {
    redirect('/sign-in?redirect_url=/dashboard');
  }

  const isAdmin = await checkIsAdmin();
  const daily = await getVerseOfTheDay();
  const chapters = await getAllChapters();
  const popularVerses = await getPopularVerses(6);

  const serializedUser = {
    id: user.id,
    firstName: user.firstName || 'साधक',
    fullName: user.fullName || user.firstName || 'आदरणीय साधक',
    email: user.emailAddresses?.[0]?.emailAddress || '',
    imageUrl: user.imageUrl || null,
    isAdmin,
  };

  return (
    <DashboardClient 
      user={serializedUser}
      dailyVerse={daily?.verse}
      chapters={chapters}
      popularVerses={popularVerses}
    />
  );
}
