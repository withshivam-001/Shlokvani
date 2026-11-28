import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { saveDonation } from '@/lib/donationStorage';
import { sendDonationAlert } from '@/lib/emailService';

export async function POST(req) {
  try {
    const body = await req.json();
    const { 
      razorpay_order_id, 
      razorpay_payment_id, 
      razorpay_signature,
      donorName,
      donorEmail,
      donorPhone,
      amount,
      sankalpa,
    } = body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json(
        { success: false, error: 'अपूर्ण भुगतान विवरण (Missing payment verification fields)' },
        { status: 400 }
      );
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret || keySecret.includes('placeholder')) {
      return NextResponse.json(
        { success: false, error: 'Razorpay secret key is not properly configured on server.' },
        { status: 500 }
      );
    }

    // Verify cryptographic signature
    const signString = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(signString)
      .digest('hex');

    const isAuthentic = expectedSignature === razorpay_signature;

    if (!isAuthentic) {
      return NextResponse.json(
        { success: false, verified: false, error: 'सुरक्षा त्रुटि: भुगतान हस्ताक्षर अमान्य है (Payment signature verification failed).' },
        { status: 400 }
      );
    }

    // 1. Save genuine verified donation in database & local JSON
    const savedDonation = await saveDonation({
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      donorName: donorName || 'अनाम साधक',
      donorEmail: donorEmail || '',
      donorPhone: donorPhone || '',
      amount: Number(amount) || 0,
      currency: 'INR',
      sankalpa: sankalpa || 'Shlokvani Dharma Seva',
      status: 'captured',
      receipt: `RCPT-${razorpay_payment_id.slice(-8).toUpperCase()}`,
      createdAt: new Date().toISOString(),
    });

    // 2. Dispatch real-time email notification to administrator
    try {
      await sendDonationAlert(savedDonation);
    } catch (mailErr) {
      console.warn('Donation email notification warning:', mailErr.message);
    }

    return NextResponse.json({
      success: true,
      verified: true,
      transactionId: razorpay_payment_id,
      orderId: razorpay_order_id,
      receipt: savedDonation.receipt,
      donorName: savedDonation.donorName,
      amount: savedDonation.amount,
      date: savedDonation.createdAt,
      message: 'धर्म सेवा दान सफलतापूर्वक प्राप्त हुआ। आपका बहुत-बहुत आभार एवं साधुवाद।',
    });
  } catch (err) {
    console.error('Razorpay verification error:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Verification process encountered an unexpected error' },
      { status: 500 }
    );
  }
}
