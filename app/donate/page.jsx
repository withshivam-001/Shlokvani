import React from 'react';
import DonateClient from './DonateClient';

export const metadata = {
  title: 'धर्म सेवा एवं दान (Donate) | Shlokvani (श्लोकवाणी) – सनातन ज्ञान सेवा',
  description: 'श्रीमद्भगवद्गीता एवं सनातन ज्ञान को सर्वसुलभ बनाने के पावन कार्य में सहयोग दें। सुरक्षित रेज़रपे (Razorpay) माध्यम से अपना अमूल्य अंशदान करें।',
  keywords: 'Donate to Shlokvani, Gita Dharma Seva, सनातन ज्ञान दान, Shlokvani Razorpay Donation, Bhagavad Gita platform donation',
};

export default function DonatePage() {
  const razorpayKeyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || '';

  return (
    <DonateClient razorpayKeyId={razorpayKeyId} />
  );
}
