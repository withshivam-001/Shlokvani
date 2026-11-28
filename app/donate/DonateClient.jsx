'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Heart, 
  ShieldCheck, 
  Sparkles, 
  CheckCircle2, 
  CreditCard, 
  ArrowRight, 
  Download, 
  Share2, 
  Award,
  Lock,
  Gift,
  Check,
  Building,
  HelpCircle
} from 'lucide-react';

const DONATION_TIERS = [
  {
    amount: 51,
    name: 'प्रसाद सेवा',
    title: 'Prasad Seva',
    description: 'वेबसाइट को विज्ञापन-मुक्त और शांत रखने में छोटा सा सहयोग।',
    tag: null,
  },
  {
    amount: 101,
    name: 'ज्ञान दान',
    title: 'Jnana Seva',
    description: 'दैनिक श्लोक और हिंदी ऑडियो व्याख्या को निरंतर बनाए रखने में सहायक।',
    tag: 'सर्वाधिक लोकप्रिय',
    popular: true,
  },
  {
    amount: 251,
    name: 'शास्त्र सेवा',
    title: 'Shastra Seva',
    description: 'संस्कृत श्लोकों के पदच्छेद, शब्दार्थ और टीकाओं के डिजिटलीकरण में योगदान।',
    tag: null,
  },
  {
    amount: 501,
    name: 'धर्म सेवा',
    title: 'Dharma Seva',
    description: 'नई भारतीय भाषाओं में अनुवाद एवं उच्च गुणवत्ता वाले ऑडियो रिकॉर्डिंग हेतु।',
    tag: 'शुभ संकल्प',
  },
  {
    amount: 1100,
    name: 'अखंड सेवा',
    title: 'Akhand Seva',
    description: 'Shlokvani के सर्वर, सुरक्षा एवं सनातन ज्ञान प्रसार का मुख्य आधार।',
    tag: 'विशेष संरक्षक',
  },
];

export default function DonateClient({ razorpayKeyId }) {
  const [selectedTier, setSelectedTier] = useState(101);
  const [customAmount, setCustomAmount] = useState('');
  const [isCustom, setIsCustom] = useState(false);

  // Donor Details Form
  const [donorName, setDonorName] = useState('');
  const [donorEmail, setDonorEmail] = useState('');
  const [donorPhone, setDonorPhone] = useState('');
  const [sankalpNote, setSankalpNote] = useState('');

  // Payment states
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successReceipt, setSuccessReceipt] = useState(null);

  // Active amount to donate
  const finalAmount = isCustom ? parseInt(customAmount, 10) || 0 : selectedTier;

  // Load Razorpay Script dynamically
  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if (typeof window === 'undefined') return resolve(false);
      if (window.Razorpay) return resolve(true);

      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleDonate = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!finalAmount || finalAmount < 1) {
      setErrorMessage('कृपया दान के लिए कम से कम ₹1 या कोई राशि चुनें।');
      return;
    }

    if (!donorName.trim()) {
      setErrorMessage('कृपया अपना नाम दर्ज करें।');
      return;
    }

    if (!donorEmail.trim()) {
      setErrorMessage('कृपया रसीद प्राप्त करने के लिए अपना ईमेल दर्ज करें।');
      return;
    }

    setIsLoading(true);

    try {
      // 1. Create order on server
      const res = await fetch('/api/razorpay/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: finalAmount,
          donorName,
          donorEmail,
          donorPhone,
          purpose: sankalpNote || 'Shlokvani Dharma Seva',
        }),
      });

      const orderData = await res.json();

      if (!orderData.success) {
        throw new Error(orderData.error || 'ऑर्डर तैयार करने में त्रुटि हुई');
      }

      // 2. Load Razorpay Checkout Script
      const isLoaded = await loadRazorpayScript();
      if (!isLoaded) {
        throw new Error('Razorpay पेमेंट गेटवे लोड नहीं हो सका। कृपया अपना इंटरनेट कनेक्शन जांचें।');
      }

      // 3. Open Genuine Razorpay Modal (No mock success allowed)
      const options = {
        key: orderData.keyId || razorpayKeyId,
        amount: orderData.amount,
        currency: orderData.currency || 'INR',
        name: 'Shlokvani (श्लोकवाणी)',
        description: 'सनातन धर्म सेवा एवं ज्ञान दान',
        image: 'https://shlokvani.org/logo.svg',
        order_id: orderData.orderId,
        prefill: {
          name: donorName,
          email: donorEmail,
          contact: donorPhone,
        },
        theme: {
          color: '#EA580C', // Saffron primary color
        },
        handler: async function (response) {
          try {
            // Verify genuine payment on server
            const verifyRes = await fetch('/api/razorpay/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                donorName,
                donorEmail,
                donorPhone,
                amount: finalAmount,
                sankalpa: sankalpNote,
              }),
            });

            const verifyData = await verifyRes.json();
            if (verifyData.success) {
              setSuccessReceipt({
                ...verifyData,
                donorName,
                donorEmail,
                amount: finalAmount,
                sankalpNote,
                date: new Date().toLocaleDateString('hi-IN', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                }),
              });
            } else {
              setErrorMessage(verifyData.error || 'भुगतान सत्यापन विफल रहा। कृपया सहायता से संपर्क करें।');
            }
          } catch (err) {
            setErrorMessage('सत्यापन के दौरान त्रुटि हुई: ' + err.message);
          } finally {
            setIsLoading(false);
          }
        },
        modal: {
          ondismiss: function () {
            setIsLoading(false);
            setErrorMessage('भुगतान प्रक्रिया रद्द कर दी गई (Payment cancelled by user).');
          },
        },
      };

      const razorpayInstance = new window.Razorpay(options);
      razorpayInstance.on('payment.failed', function (response) {
        setErrorMessage(`भुगतान असफल: ${response.error.description || 'अज्ञात त्रुटि'}`);
        setIsLoading(false);
      });
      razorpayInstance.open();

    } catch (err) {
      console.error(err);
      setErrorMessage(err.message || 'भुगतान प्रारंभ करने में त्रुटि हुई');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-10">

        {/* HERO HEADER */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-saffron-100/80 text-saffron-800 text-xs sm:text-sm font-semibold shadow-sm">
            <Heart className="w-4 h-4 fill-saffron-600 text-saffron-600" />
            <span>धर्म सेवा एवं ज्ञान दान (Support Shlokvani)</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold font-devanagari text-gray-900 tracking-tight">
            सनातन ज्ञान को सर्वसुलभ बनाने में सहयोग दें
          </h1>

          <blockquote className="max-w-2xl mx-auto text-sm sm:text-base font-devanagari text-gray-700 italic bg-amber-50/70 p-4 rounded-2xl border border-amber-200/70 leading-relaxed shadow-sm">
            "दातव्यमिति यद्दानं दीयतेऽनुपकारिणे।<br />
            देशे काले च पात्रे च तद्दानं सात्त्विकं स्मृतम्॥"
            <span className="block mt-1 text-xs text-gray-500 font-sans not-italic">
              — श्रीमद्भगवद्गीता (अध्याय १७, श्लोक २०)
            </span>
          </blockquote>

          <p className="max-w-2xl mx-auto text-xs sm:text-sm text-gray-600 leading-relaxed">
            Shlokvani एक पूर्णतः विज्ञापन-मुक्त एवं निष्काम मंच है। आपका दिया गया हर अंशदान सर्वर रख-रखाव, नए भारतीय भाषाओं के अनुवाद और उच्च गुणवत्ता वाली हिंदी ऑडियो व्याख्याओं को सदा निःशुल्क रखने में काम आता है।
          </p>
        </div>

        {/* SUCCESS RECEIPT MODAL */}
        <AnimatePresence>
          {successReceipt && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl p-6 sm:p-10 border-2 border-saffron-300 shadow-2xl relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 translate-x-8 -translate-y-8 w-40 h-40 bg-saffron-100 rounded-full blur-2xl pointer-events-none" />

              <div className="text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-green-100 text-green-600 mx-auto flex items-center justify-center shadow-inner">
                  <CheckCircle2 className="w-10 h-10" />
                </div>

                <span className="inline-block px-3 py-1 rounded-full bg-green-50 text-green-700 text-xs font-bold uppercase tracking-wider">
                  दान सफलतापूर्वक प्राप्त हुआ • रसीद संख्या #{successReceipt.transactionId?.slice(-8) || 'SV700'}
                </span>

                <h2 className="text-2xl sm:text-3xl font-bold font-devanagari text-gray-900">
                  धन्यवाद, आदरणीय {successReceipt.donorName} जी!
                </h2>

                <p className="text-sm text-gray-600 max-w-md mx-auto leading-relaxed">
                  श्रीमद्भगवद्गीता सेवा में आपका <strong>₹{successReceipt.amount}</strong> का दान सफलतापूर्वक प्राप्त हुआ है। प्रभु श्रीकृष्ण आपके जीवन में सुख, शांति और ज्ञान का प्रकाश भरें।
                </p>

                {/* Receipt Card Details */}
                <div className="max-w-md mx-auto bg-amber-50/50 p-5 rounded-2xl border border-amber-200/80 text-left space-y-2.5 text-xs text-gray-700">
                  <div className="flex justify-between pb-2 border-b border-amber-200/60">
                    <span className="text-gray-500">दान राशि:</span>
                    <strong className="text-sm text-saffron-700">₹{successReceipt.amount} (INR)</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">लेनदेन संख्या (Txn ID):</span>
                    <span className="font-mono text-[11px] text-gray-800">{successReceipt.transactionId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">दिनांक:</span>
                    <span>{successReceipt.date}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">दाता का नाम:</span>
                    <strong>{successReceipt.donorName}</strong>
                  </div>
                  {successReceipt.sankalpNote && (
                    <div className="pt-2 border-t border-amber-200/60">
                      <span className="text-gray-500 block mb-0.5">संकल्प / संदेश:</span>
                      <span className="italic text-gray-800 font-devanagari">"{successReceipt.sankalpNote}"</span>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
                  <button
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full border border-gray-300 hover:bg-gray-50 text-gray-700 text-xs font-semibold shadow-sm transition-all"
                  >
                    <Download className="w-4 h-4" />
                    रसीद प्रिंट / डाउनलोड करें
                  </button>

                  <Link
                    href="/"
                    className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-saffron-600 hover:bg-saffron-700 text-white text-xs font-semibold shadow-md transition-all"
                  >
                    मुख्य पृष्ठ पर लौटें &rarr;
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* DONATION FORM (Visible when not completed) */}
        {!successReceipt && (
          <div className="bg-white rounded-3xl p-6 sm:p-10 border border-gray-200/80 shadow-xl space-y-8">

            {/* STEP 1: SELECT AMOUNT */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold font-devanagari text-gray-900 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-saffron-100 text-saffron-700 text-xs flex items-center justify-center font-bold">1</span>
                  दान राशि चुनें (Select Amount)
                </h2>
                <span className="text-xs text-gray-400">भारतीय रुपये (INR)</span>
              </div>

              {/* Tiers Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
                {DONATION_TIERS.map((tier) => {
                  const isSelected = !isCustom && selectedTier === tier.amount;
                  return (
                    <div
                      key={tier.amount}
                      onClick={() => {
                        setSelectedTier(tier.amount);
                        setIsCustom(false);
                      }}
                      className={`relative p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                        isSelected
                          ? 'border-saffron-600 bg-saffron-50/50 shadow-md scale-[1.01]'
                          : 'border-gray-200/90 hover:border-saffron-300 bg-white hover:bg-orange-50/10'
                      }`}
                    >
                      {tier.tag && (
                        <span className={`absolute -top-2.5 right-3 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          tier.popular 
                            ? 'bg-saffron-600 text-white' 
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          {tier.tag}
                        </span>
                      )}

                      <div className="flex items-baseline justify-between">
                        <span className="text-2xl font-bold text-gray-900">
                          ₹{tier.amount}
                        </span>
                        <span className="text-xs font-bold font-devanagari text-saffron-700">
                          {tier.name}
                        </span>
                      </div>

                      <p className="text-xs text-gray-500 mt-2 leading-relaxed">
                        {tier.description}
                      </p>
                    </div>
                  );
                })}

                {/* Custom Amount Option */}
                <div
                  onClick={() => setIsCustom(true)}
                  className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex flex-col justify-between ${
                    isCustom
                      ? 'border-saffron-600 bg-saffron-50/50 shadow-md scale-[1.01]'
                      : 'border-gray-200/90 hover:border-saffron-300 bg-white'
                  }`}
                >
                  <span className="text-xs font-bold font-devanagari text-gray-700">
                    ऐच्छिक राशि (Custom Amount)
                  </span>

                  <div className="mt-2 flex items-center gap-1.5">
                    <span className="text-lg font-bold text-gray-500">₹</span>
                    <input
                      type="number"
                      min="1"
                      placeholder="अन्य राशि लिखें"
                      value={customAmount}
                      onChange={(e) => {
                        setCustomAmount(e.target.value);
                        setIsCustom(true);
                      }}
                      className="w-full px-2.5 py-1.5 text-sm font-bold border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-saffron-500 bg-white"
                    />
                  </div>
                  <span className="text-[11px] text-gray-400 mt-1">अपनी इच्छानुसार कोई भी राशि</span>
                </div>
              </div>
            </div>

            {/* STEP 2: DONOR INFORMATION */}
            <form onSubmit={handleDonate} className="space-y-6 pt-4 border-t border-gray-100">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold font-devanagari text-gray-900 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-saffron-100 text-saffron-700 text-xs flex items-center justify-center font-bold">2</span>
                  दाता की जानकारी (Donor Details)
                </h2>
                <span className="text-xs text-gray-400">रसीद एवं पावती हेतु</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                    पूरा नाम (Full Name) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="उदा. राहुल शर्मा / अनाम साधक"
                    value={donorName}
                    onChange={(e) => setDonorName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-saffron-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                    ईमेल पता (Email Address) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="yourname@gmail.com"
                    value={donorEmail}
                    onChange={(e) => setDonorEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-saffron-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                    मोबाइल नंबर (Phone Number - Optional)
                  </label>
                  <input
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={donorPhone}
                    onChange={(e) => setDonorPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-saffron-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                    संकल्प / प्रार्थना संदेश (Dedication / Sankalp)
                  </label>
                  <input
                    type="text"
                    placeholder="उदा. परिवार की सुख-शांति हेतु, पूर्वजों के निमित्त"
                    value={sankalpNote}
                    onChange={(e) => setSankalpNote(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-saffron-500 font-devanagari"
                  />
                </div>
              </div>

              {/* Error Message if any */}
              {errorMessage && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                  {errorMessage}
                </div>
              )}

              {/* PAYMENT SUMMARY & RAZORPAY CTA */}
              <div className="bg-gradient-to-br from-amber-50/60 via-orange-50/30 to-amber-100/30 p-6 rounded-2xl border border-amber-200/80 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs text-gray-600">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>Razorpay द्वारा २56-बिट सुरक्षित भुगतान (UPI, Cards, NetBanking)</span>
                  </div>
                  <div className="text-2xl sm:text-3xl font-bold font-devanagari text-gray-900 mt-1">
                    कुल अंशदान: <span className="text-saffron-600">₹{finalAmount}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-saffron-600 hover:bg-saffron-700 text-white font-bold text-sm sm:text-base shadow-lg hover:shadow-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2 group cursor-pointer"
                >
                  {isLoading ? (
                    <span>प्रक्रिया जारी है...</span>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      <span>₹{finalAmount} सुरक्षित दान करें (Pay via Razorpay)</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </div>

              {/* Payment Gateways Logos & Trust Badges */}
              <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-gray-500 pt-2">
                <span className="flex items-center gap-1">
                  <Check className="w-3.5 h-3.5 text-green-600" /> UPI (GPay, PhonePe, Paytm)
                </span>
                <span className="flex items-center gap-1">
                  <Check className="w-3.5 h-3.5 text-green-600" /> All Bank Debit & Credit Cards
                </span>
                <span className="flex items-center gap-1">
                  <Check className="w-3.5 h-3.5 text-green-600" /> NetBanking & Wallets
                </span>
                <span className="flex items-center gap-1">
                  <Check className="w-3.5 h-3.5 text-green-600" /> Instant Digital Receipt
                </span>
              </div>
            </form>
          </div>
        )}

        {/* IMPACT & TRANSPARENCY SECTION */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-sm space-y-2">
            <div className="w-10 h-10 rounded-xl bg-orange-100 text-saffron-700 flex items-center justify-center font-bold">
              ॐ
            </div>
            <h3 className="font-bold text-gray-900 font-devanagari text-sm">
              शत-प्रतिशत विज्ञापन मुक्त
            </h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              गीता पाठ और स्वाध्याय में कोई भी व्यावसायिक विज्ञापन नहीं दिखाया जाता, ताकि पाठकों का ध्यान केवल प्रभु ज्ञान पर रहे।
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-sm space-y-2">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
              🎙️
            </div>
            <h3 className="font-bold text-gray-900 font-devanagari text-sm">
              निःशुल्क हिंदी व क्षेत्रीय ऑडियो
            </h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              सभी 700 श्लोकों की प्रामाणिक हिंदी व्याख्या ऑडियो रिकॉर्डिंग तैयार करना और उसे जन-जन तक निःशुल्क पहुँचाना।
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-sm space-y-2">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
              📖
            </div>
            <h3 className="font-bold text-gray-900 font-devanagari text-sm">
              अखंड डिजिटल संरक्षण
            </h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              मूल संस्कृत पदच्छेद, 7 आचार्यों के भाष्य और जीवन संदेशों का आधुनिक तकनीक के माध्यम से डिजिटल संरक्षण।
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
