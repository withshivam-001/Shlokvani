import { NextResponse } from 'next/server';
import Razorpay from 'razorpay';

export async function POST(req) {
  try {
    const body = await req.json();
    const { amount, currency = 'INR', donorName, donorEmail, donorPhone, purpose } = body;

    const parsedAmount = parseInt(amount, 10);
    if (!parsedAmount || parsedAmount < 1) {
      return NextResponse.json(
        { success: false, error: 'कृपया एक मान्य दान राशि दर्ज करें (कम से कम ₹1)' },
        { status: 400 }
      );
    }

    const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    // Check if live or test keys are set
    const isConfigured = keyId && keySecret && !keyId.includes('placeholder') && !keySecret.includes('placeholder');

    if (!isConfigured) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'रेज़रपे भुगतान गेटवे अभी सक्रिय नहीं है। कृपया .env.local में वैध Razorpay Key ID और Key Secret दर्ज करें। (Razorpay keys not configured)' 
        },
        { status: 400 }
      );
    }

    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    const receipt = `rcpt_${Date.now().toString().slice(-8)}_${Math.floor(Math.random() * 1000)}`;

    const options = {
      amount: parsedAmount * 100, // amount in paisa
      currency,
      receipt,
      notes: {
        donorName: donorName || 'अनाम साधक',
        donorEmail: donorEmail || 'not_provided',
        donorPhone: donorPhone || '',
        purpose: purpose || 'Shlokvani Dharma Seva Donation',
      },
    };

    const order = await razorpay.orders.create(options);

    return NextResponse.json({
      success: true,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId,
    });
  } catch (err) {
    console.error('Razorpay order creation error:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Razorpay order creation failed' },
      { status: 500 }
    );
  }
}
