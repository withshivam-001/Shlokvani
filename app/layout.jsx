import './globals.css';
import { ClerkProvider } from '@clerk/nextjs';
import ClientProviders from '@/components/ClientProviders';
import { getVerseOfTheDay } from '@/lib/gitaService';

const SITE_URL = 'https://www.shlokvani.in';

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'श्लोकवाणी (Shlokvani) – सम्पूर्ण श्रीमद्भगवद्गीता श्लोक अर्थ सहित',
    template: '%s | श्लोकवाणी',
  },
  description:
    'श्रीमद्भगवद्गीता के सभी 18 अध्याय और 700 संस्कृत श्लोक, शब्दार्थ, हिन्दी एवं अंग्रेजी अनुवाद, व्याख्या और जीवन संदेश। Bhagavad Gita with meaning in Hindi & English.',
  keywords: [
    'Bhagavad Gita', 'Bhagwat Geeta', 'भगवद गीता श्लोक', 'गीता श्लोक अर्थ सहित',
    'Gita in Hindi', 'Gita daily verse', 'Shlokvani', 'श्लोकवाणी',
  ],
  authors: [{ name: 'Shlokvani Team' }],
  alternates: { canonical: '/' },
  robots: { index: true, follow: true },
  openGraph: {
    title: 'श्लोकवाणी (Shlokvani) – सम्पूर्ण श्रीमद्भगवद्गीता',
    description:
      'All 700 Bhagavad Gita shlokas with Sanskrit text, Hindi & English meaning and life lessons.',
    url: SITE_URL,
    type: 'website',
    locale: 'hi_IN',
    siteName: 'Shlokvani',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'Shlokvani – Bhagavad Gita' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'श्लोकवाणी (Shlokvani) – Bhagavad Gita',
    description: 'All 18 chapters and 700 Sanskrit shlokas with translations.',
    images: ['/og-image.png'],
  },
  // Search Console verify karne ke baad token yahan daalein (optional):
  // verification: { google: 'YOUR_TOKEN' },
};

export const viewport = {
  themeColor: '#EA580C',
  width: 'device-width',
  initialScale: 1,
};

const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'Shlokvani',
  alternateName: 'श्लोकवाणी',
  url: SITE_URL,
  inLanguage: ['hi', 'en'],
  potentialAction: {
    '@type': 'SearchAction',
    target: `${SITE_URL}/search?q={search_term_string}`,
    'query-input': 'required name=search_term_string',
  },
};

export default async function RootLayout({ children }) {
  const daily = await getVerseOfTheDay();

  return (
    <ClerkProvider>
      <html lang="hi" className="h-full bg-gray-50">
        <head>
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
          <link
            rel="stylesheet"
            href="https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;500;600;700;800&family=Noto+Serif+Devanagari:wght@400;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
          />
        </head>
        <body className="flex flex-col min-h-screen text-gray-800 antialiased pb-28">
          <ClientProviders initialDailyVerse={daily?.verse}>
            {children}
          </ClientProviders>
        </body>
      </html>
    </ClerkProvider>
  );
}