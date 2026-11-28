import { NextResponse } from 'next/server';
import { currentUser } from '@clerk/nextjs/server';
import { recordUserActivity } from '@/lib/userStorage';
import { sendUserLoginAlert } from '@/lib/emailService';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    const user = await currentUser();
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthenticated' }, { status: 401 });
    }

    const primaryEmail = user.emailAddresses?.find(e => e.id === user.primaryEmailAddressId)?.emailAddress 
      || user.emailAddresses?.[0]?.emailAddress 
      || '';

    const name = [user.firstName, user.lastName].filter(Boolean).join(' ') || user.username || 'साधक';

    const { user: recordedUser, isNew } = await recordUserActivity({
      id: user.id,
      name,
      email: primaryEmail,
      imageUrl: user.imageUrl,
      role: user.publicMetadata?.role || 'user',
    });

    // Send email alert to admin for login or sign up
    try {
      await sendUserLoginAlert({
        id: user.id,
        name,
        email: primaryEmail,
        isNewUser: isNew,
      });
    } catch (mailErr) {
      console.warn('User login notification error:', mailErr.message);
    }

    return NextResponse.json({ success: true, user: recordedUser, isNew });
  } catch (err) {
    console.error('Error syncing user activity:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
