import { NextResponse } from 'next/server';
import { checkIsAdmin } from '@/lib/adminAuth';
import { getAllContacts } from '@/lib/contactStorage';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const isAdmin = await checkIsAdmin();
    if (!isAdmin) {
      return NextResponse.json({ success: false, error: 'Unauthorized: Admin access required' }, { status: 403 });
    }

    const contacts = await getAllContacts();
    return NextResponse.json({ success: true, contacts });
  } catch (err) {
    console.error('Error fetching admin contacts:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
