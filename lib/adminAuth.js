import { currentUser, auth } from '@clerk/nextjs/server';

/**
 * Checks if the currently authenticated Clerk user has admin privileges.
 * Admin privileges can be granted via:
 * 1. Clerk publicMetadata: { role: 'admin' }
 * 2. Or if user's email matches ADMIN_EMAILS in .env.local
 */
export async function checkIsAdmin() {
  try {
    const authObj = typeof auth === 'function' ? await auth() : null;
    const userId = authObj?.userId;
    if (!userId) return false;

    const user = await currentUser();
    if (!user) return false;

    // Check metadata role
    if (user.publicMetadata?.role === 'admin') {
      return true;
    }

    // Check user emails against allowed ADMIN_EMAILS
    const adminEmailsEnv = process.env.ADMIN_EMAILS || '';
    const adminEmails = adminEmailsEnv
      .split(',')
      .map(e => e.trim().toLowerCase())
      .filter(Boolean);

    const userEmails = (user.emailAddresses || []).map(e => e.emailAddress.toLowerCase());

    const isEmailAdmin = userEmails.some(email => adminEmails.includes(email));
    return isEmailAdmin;
  } catch (err) {
    console.error('Error checking admin status:', err);
    return false;
  }
}
