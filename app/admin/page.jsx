import React from 'react';
import Link from 'next/link';
import { ShieldAlert, ArrowLeft, Lock, LogIn } from 'lucide-react';
import { currentUser } from '@clerk/nextjs/server';
import { getTranslationStats, getAllChapters, getPopularVerses } from '@/lib/gitaService';
import { checkIsAdmin } from '@/lib/adminAuth';
import { getAllDonations } from '@/lib/donationStorage';
import { getAllContacts } from '@/lib/contactStorage';
import { getAllRegisteredUsers } from '@/lib/userStorage';
import AdminClient from './AdminClient';

export const metadata = {
  title: 'एडमिन डैशबोर्ड – Shlokvani Platform Controls',
  description: 'श्लोकवाणी प्रबंधन, दान रिकॉर्ड, संपर्क संदेश, 700 श्लोक सम्पादन एवं साधक यूज़र्स।',
};

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const isAdmin = await checkIsAdmin();

  if (!isAdmin) {
    const user = await currentUser();
    const userEmail = user?.emailAddresses?.[0]?.emailAddress;

    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4 py-16 bg-gradient-to-b from-gray-50 via-white to-orange-50/20">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-gray-200/80 shadow-xl text-center">
          <div className="w-16 h-16 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-5 shadow-inner">
            <Lock className="w-8 h-8" />
          </div>

          <span className="inline-block px-3 py-1 rounded-full bg-red-100 text-red-700 text-xs font-semibold uppercase tracking-wider mb-3">
            Access Restricted • गोपनीय क्षेत्र
          </span>

          <h1 className="text-2xl font-bold text-gray-900 font-devanagari mb-2">
            प्रवेश प्रतिबंधित (Admins Only)
          </h1>

          <p className="text-sm text-gray-600 mb-6 leading-relaxed">
            यह प्रशासनिक डैशबोर्ड केवल Shlokvani के अधिकृत व्यवस्थापकों के लिए सुरक्षित है।
            {userEmail ? (
              <span className="block mt-2 text-xs bg-gray-50 p-2 rounded-xl text-gray-500 border border-gray-100">
                वर्तमान खाता: <strong className="text-gray-700">{userEmail}</strong> (Admin अनुमति नहीं है)
              </span>
            ) : (
              <span className="block mt-2 text-xs text-gray-500">
                कृपया व्यवस्थापक खाते से लॉगिन करें।
              </span>
            )}
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border border-gray-300 text-gray-700 hover:bg-gray-50 text-sm font-medium transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              मुख्य पृष्ठ (Home)
            </Link>

            {!userEmail ? (
              <Link
                href="/sign-in?redirect_url=/admin"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-saffron-600 hover:bg-saffron-700 text-white text-sm font-medium shadow-md transition-all"
              >
                <LogIn className="w-4 h-4" />
                लॉगिन करें
              </Link>
            ) : (
              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-saffron-600 hover:bg-saffron-700 text-white text-sm font-medium shadow-md transition-all"
              >
                यूज़र डैशबोर्ड पर जाएं
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Admin verified - load real-time collections
  const [stats, chapters, sampleVerses, donations, contacts, users] = await Promise.all([
    getTranslationStats(),
    getAllChapters(),
    getPopularVerses(15),
    getAllDonations(),
    getAllContacts(),
    getAllRegisteredUsers(),
  ]);

  return (
    <AdminClient
      stats={stats}
      chapters={chapters}
      initialVerses={sampleVerses}
      initialDonations={donations}
      initialContacts={contacts}
      initialUsers={users}
    />
  );
}
