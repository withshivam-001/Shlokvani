import { NextResponse } from 'next/server';
import { saveContact } from '@/lib/contactStorage';
import { sendContactAlert } from '@/lib/emailService';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    const body = await req.json();
    const { name, email, phone, subject, message } = body;

    if (!name?.trim()) {
      return NextResponse.json(
        { success: false, error: 'कृपया अपना नाम दर्ज करें (Name is required)' },
        { status: 400 }
      );
    }

    if (!email?.trim() || !email.includes('@')) {
      return NextResponse.json(
        { success: false, error: 'कृपया एक मान्य ईमेल पता दर्ज करें (Valid email is required)' },
        { status: 400 }
      );
    }

    if (!message?.trim()) {
      return NextResponse.json(
        { success: false, error: 'कृपया अपना संदेश या सुझाव दर्ज करें (Message is required)' },
        { status: 400 }
      );
    }

    // 1. Save contact submission to DB & local JSON
    const saved = await saveContact({
      name: name.trim(),
      email: email.trim(),
      phone: phone?.trim() || '',
      subject: subject?.trim() || 'सामान्य पूछताछ / सुझाव',
      message: message.trim(),
    });

    // 2. Dispatch email notification to admin
    try {
      await sendContactAlert(saved);
    } catch (mailErr) {
      console.warn('Contact email alert warning:', mailErr.message);
    }

    return NextResponse.json({
      success: true,
      message: 'आपका संदेश सफलतापूर्वक प्राप्त हो गया है। Shlokvani टीम शीघ्र ही आपसे सम्पर्क करेगी।',
      contactId: saved.id,
    });
  } catch (err) {
    console.error('Contact submission error:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'संदेश भेजने में त्रुटि हुई' },
      { status: 500 }
    );
  }
}
