import { NextResponse } from 'next/server';
import { checkIsAdmin } from '@/lib/adminAuth';
import { getAllDonations } from '@/lib/donationStorage';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const isAdmin = await checkIsAdmin();
    if (!isAdmin) {
      return NextResponse.json({ success: false, error: 'Unauthorized: Admin access required' }, { status: 403 });
    }

    const donations = await getAllDonations();
    return NextResponse.json({ success: true, donations });
  } catch (err) {
    console.error('Error fetching admin donations:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
