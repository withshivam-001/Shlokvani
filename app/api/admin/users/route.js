import { NextResponse } from 'next/server';
import { checkIsAdmin } from '@/lib/adminAuth';
import { getAllRegisteredUsers } from '@/lib/userStorage';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const isAdmin = await checkIsAdmin();
    if (!isAdmin) {
      return NextResponse.json({ success: false, error: 'Unauthorized: Admin access required' }, { status: 403 });
    }

    const users = await getAllRegisteredUsers();
    return NextResponse.json({ success: true, users });
  } catch (err) {
    console.error('Error fetching admin users:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
