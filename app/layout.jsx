
import './globals.css';

import { ClerkProvider } from '@clerk/nextjs';
import ClientProviders from '@/components/ClientProviders';
import { getVerseOfTheDay } from '@/lib/gitaService';

const SITE_URL = 'https://www.shlokvani.in';
const SITE_NAME = 'Shlokvani';
const SITE_NAME_HI = 'श्लोकवाणी';

const OG_IMAGE = `${SITE_URL}/og-image.png`;

export const metadata = {
  metadataBase: new URL(SITE_URL),

  title: {
    default:
      'श्लोकवाणी – भगवद्गीता के 700 श्लोक अर्थ सहित | Shlokvani',
    template: '%s | श्लोकवाणी',
  },

  description:
    'श्रीमद्भगवद्गीता के सभी 18 अध्याय और 700 संस्कृत श्लोक पढ़ें। हिन्दी एवं English अर्थ, शब्दार्थ, भावार्थ, व्याख्या और जीवन संदेश। Read Bhagavad Gita with meaning in Hindi and English.',

  keywords: [
    // Main English keywords
    'Bhagavad Gita',
    'Bhagavad Gita in Hindi',
    'Bhagavad Gita in English',
    'Bhagavad Gita with meaning',
    'Bhagavad Gita shlokas',
    'Bhagavad Gita 700 verses',
    'Bhagavad Gita translation',
    'Bhagavad Gita explanation',

    // Common spelling variations
    'Bhagwat Gita',
    'Bhagwat Geeta',
    'Bhagavad Geeta',
    'Bhagwad Gita',
    'Bhagwat Geeta in Hindi',
    'Bhagavad Geeta in Hindi',
    'Bhagwat Gita meaning',
    'Bhagavad Gita meaning in Hindi',

    // Hindi keywords
    'भगवद्गीता',
    'श्रीमद्भगवद्गीता',
    'भगवद गीता',
    'भगवद गीता हिंदी में',
    'भगवद्गीता हिंदी अर्थ',
    'गीता श्लोक अर्थ सहित',
    'गीता के 700 श्लोक',
    'गीता का ज्ञान',
    'गीता सार',
    'गीता के उपदेश',
    'श्रीमद्भगवद्गीता के श्लोक',
    'संस्कृत श्लोक हिंदी अर्थ',

    // Search intent keywords
    'Gita chapter wise',
    'Gita daily verse',
    'Bhagavad Gita quotes',
    'Gita Sanskrit shlokas',
    'Gita word meaning',
    'Gita life lessons',
    'daily Gita shloka',
    'Gita teachings in Hindi',
    'Gita verses with explanation',

    // Brand keywords
    'Shlokvani',
    'Shlok Vani',
    'श्लोकवाणी',
  ],

  applicationName: SITE_NAME,

  authors: [
    {
      name: 'Shlokvani Team',
      url: SITE_URL,
    },
  ],

  creator: SITE_NAME,
  publisher: SITE_NAME,

  category: 'Education',

  referrer: 'strict-origin-when-cross-origin',

  formatDetection: {
    telephone: false,
    email: false,
    address: false,
  },

  robots: {
    index: true,
    follow: true,

    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },

  openGraph: {
    title:
      'श्लोकवाणी – सम्पूर्ण श्रीमद्भगवद्गीता श्लोक अर्थ सहित',

    description:
      'Explore all 18 chapters and 700 Bhagavad Gita shlokas with Sanskrit text, Hindi and English meanings, explanations and spiritual lessons.',

    url: SITE_URL,
    siteName: SITE_NAME,
    locale: 'hi_IN',
    type: 'website',

    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt:
          'Shlokvani – Bhagavad Gita with Hindi and English meaning',
      },
    ],
  },

  twitter: {
    card: 'summary_large_image',

    title:
      'श्लोकवाणी – Bhagavad Gita with Meaning',

    description:
      'Read all 700 Bhagavad Gita shlokas with Sanskrit text, Hindi and English meaning.',

    images: [OG_IMAGE],
  },

  // Add your Google Search Console verification token.
  // verification: {
  //   google: 'YOUR_GOOGLE_VERIFICATION_TOKEN',
  // },

  // Do not set a root canonical here.
  // Each chapter and verse page should have its own canonical URL.
};

export const viewport = {
  themeColor: '#EA580C',
  width: 'device-width',
  initialScale: 1,
};

const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',

  name: SITE_NAME,

  alternateName: [
    SITE_NAME_HI,
    'Shlok Vani',
    'Bhagavad Gita Shlokas',
  ],

  url: SITE_URL,

  description:
    'Bhagavad Gita in Hindi and English with Sanskrit shlokas, meanings, translations and explanations.',

  inLanguage: ['hi', 'en'],

  // Keep SearchAction only if /search?q=... works on your website.
  potentialAction: {
    '@type': 'SearchAction',

    target: {
      '@type': 'EntryPoint',
      urlTemplate:
        `${SITE_URL}/search?q={search_term_string}`,
    },

    'query-input':
      'required name=search_term_string',
  },
};

export default async function RootLayout({ children }) {
  let daily = null;

  try {
    daily = await getVerseOfTheDay();
  } catch (error) {
    console.error(
      'Failed to load daily verse:',
      error
    );
  }

  // Prevent HTML/script injection in JSON-LD.
  const jsonLd = JSON.stringify(websiteJsonLd).replace(
    /</g,
    '\\u003c'
  );

  return (
    <ClerkProvider>
      <html lang="hi" className="h-full bg-gray-50">
        <head>
          {/* Google Fonts connection optimization */}
          <link
            rel="preconnect"
            href="https://fonts.googleapis.com"
          />

          <link
            rel="preconnect"
            href="https://fonts.gstatic.com"
            crossOrigin="anonymous"
          />

          {/* Hindi and English typography */}
          <link
            rel="stylesheet"
            href="https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;500;600;700;800&family=Noto+Serif+Devanagari:wght@400;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          />

          {/* Website structured data */}
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: jsonLd,
            }}
          />
        </head>

        <body className="flex flex-col min-h-screen text-gray-800 antialiased pb-28">
          <ClientProviders
            initialDailyVerse={daily?.verse}
          >
            {children}
          </ClientProviders>
        </body>
      </html>
    </ClerkProvider>
  );
}
