import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

const isPublicRoute = createRouteMatcher([
  '/',
  '/bhagavad-gita(.*)',
  '/wisdom(.*)',
  '/topics(.*)',
  '/daily-verse(.*)',
  '/search(.*)',
  '/about(.*)',
  '/contact(.*)',
  '/privacy-policy(.*)',
  '/terms(.*)',
  '/sign-in(.*)',
  '/sign-up(.*)',
  '/donate(.*)',
  '/api/razorpay(.*)',
  '/api/chapters(.*)',
  '/api/verses(.*)',
  '/api/search(.*)',
  '/api/daily-verse(.*)',
  '/api/topics(.*)',
  '/api/contact(.*)',
  '/api/auth/sync(.*)',
]);

const isAdminRoute = createRouteMatcher([
  '/admin(.*)',
  '/api/admin(.*)',
]);

export default clerkMiddleware(async (auth, req) => {
  // If Clerk publishable key is not set, allow proceeding
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) {
    return NextResponse.next();
  }

  const protect = async () => {
    if (typeof auth.protect === 'function') {
      await auth.protect();
    } else if (typeof auth === 'function') {
      const a = await auth();
      if (typeof a?.protect === 'function') a.protect();
    }
  };

  // Admin routes protection: Require authentication
  if (isAdminRoute(req)) {
    await protect();
  }

  // Protected user routes (dashboard, personal bookmarks, etc.)
  if (!isPublicRoute(req)) {
    await protect();
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    // Skip Next.js internals and all static files
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
};
