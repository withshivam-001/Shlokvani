
import { getAllChapters } from '@/lib/gitaService';

const SITE_URL = 'https://www.shlokvani.in';

// Standard Bhagavad Gita verse counts.
// Total: 18 chapters and 700 verses.
const CHAPTER_VERSE_COUNTS = [
  47, 72, 43, 42, 29, 47,
  30, 28, 34, 42, 55, 20,
  34, 27, 20, 24, 28, 78,
];

const STATIC_ROUTES = [
  {
    path: '/',
    priority: 1.0,
    changeFrequency: 'weekly',
  },
  {
    path: '/bhagavad-gita',
    priority: 0.9,
    changeFrequency: 'weekly',
  },
  {
    path: '/bhagavad-gita/chapters',
    priority: 0.9,
    changeFrequency: 'weekly',
  },
  {
    path: '/wisdom',
    priority: 0.8,
    changeFrequency: 'weekly',
  },
  {
    path: '/topics',
    priority: 0.8,
    changeFrequency: 'weekly',
  },
  {
    path: '/daily-verse',
    priority: 0.8,
    changeFrequency: 'daily',
  },
  {
    path: '/about',
    priority: 0.5,
    changeFrequency: 'monthly',
  },
  {
    path: '/contact',
    priority: 0.4,
    changeFrequency: 'monthly',
  },
  {
    path: '/privacy-policy',
    priority: 0.2,
    changeFrequency: 'yearly',
  },
  {
    path: '/terms',
    priority: 0.2,
    changeFrequency: 'yearly',
  },
];

function createUrlEntry(path, priority, changeFrequency) {
  return {
    url: `${SITE_URL}${path}`,
    priority,
    changeFrequency,
  };
}

export default async function sitemap() {
  const chapters = await getAllChapters();

  // Static public pages
  const staticRoutes = STATIC_ROUTES.map((route) =>
    createUrlEntry(
      route.path,
      route.priority,
      route.changeFrequency
    )
  );

  // Chapter pages
  const chapterRoutes = chapters.map((chapter) => {
    const chapterNumber = Number(chapter.chapter_number);

    return createUrlEntry(
      `/bhagavad-gita/chapter/${chapterNumber}`,
      0.9,
      'monthly'
    );
  });

  // Generate all verse pages for all chapters.
  const verseRoutes = chapters.flatMap((chapter) => {
    const chapterNumber = Number(chapter.chapter_number);

    const verseCount =
      CHAPTER_VERSE_COUNTS[chapterNumber - 1];

    if (!verseCount) {
      return [];
    }

    return Array.from(
      { length: verseCount },
      (_, index) => {
        const verseNumber = index + 1;

        return createUrlEntry(
          `/bhagavad-gita/chapter-${chapterNumber}/verse-${verseNumber}`,
          0.7,
          'yearly'
        );
      }
    );
  });

  return [
    ...staticRoutes,
    ...chapterRoutes,
    ...verseRoutes,
  ];
}
