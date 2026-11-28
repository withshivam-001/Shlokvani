'use client';

import React, { useState } from 'react';
import { Mail, Send, CheckCircle2, Phone, MessageSquare, AlertCircle, Loader2 } from 'lucide-react';

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      setErrorMessage('कृपया नाम, ईमेल और संदेश भरें।');
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      let data;
      const responseText = await res.text();
      try {
        data = JSON.parse(responseText);
      } catch (parseErr) {
        throw new Error('सर्वर से अमान्य उत्तर प्राप्त हुआ। कृपया थोड़ी देर बाद पुनः प्रयास करें।');
      }

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'संदेश भेजने में त्रुटि हुई। कृपया पुनः प्रयास करें।');
      }

      setSubmitted(true);
    } catch (err) {
      setErrorMessage(err.message || 'नेटवर्क समस्या के कारण संदेश नहीं भेजा जा सका।');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
      
      <div className="text-center max-w-xl mx-auto mb-10">
        <span className="text-xs font-bold uppercase tracking-wider text-saffron-700 bg-saffron-50 px-3 py-1 rounded-full border border-saffron-200 shadow-sm">
          सम्पर्क एवं सुझाव
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold font-devanagari text-gray-900 mt-3">
          हमसे सम्पर्क करें (Contact Us)
        </h1>
        <p className="text-sm text-gray-600 mt-2 font-devanagari">
          श्लोकवाणी पर आपके विचार, सुझाव, अनुवाद सुधार या विद्वान समीक्षा का सादर स्वागत है।
        </p>
      </div>

      <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-google border border-gray-100 max-w-xl mx-auto">
        {submitted ? (
          <div className="text-center py-8">
            <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 mx-auto flex items-center justify-center mb-4 ring-8 ring-emerald-50/50">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 font-devanagari">
              संदेश सफलतापूर्वक प्राप्त हुआ!
            </h3>
            <p className="text-sm text-gray-600 mt-2 font-devanagari">
              धन्यवाद <strong>{formData.name}</strong> जी। आपका संदेश हमारे व्यवस्थापक (Admin) तक सुरक्षित पहुंच गया है। हमारी टीम शीघ्र ही आपसे सम्पर्क करेगी।
            </p>
            <button
              onClick={() => {
                setSubmitted(false);
                setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
              }}
              className="mt-6 px-6 py-2.5 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold transition-all"
            >
              एक और संदेश भेजें
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {errorMessage && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1">
                नाम (Name) *
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="उदा. अमित शर्मा"
                className="w-full text-xs sm:text-sm p-3 rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:border-saffron-500 focus:bg-white transition-all"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1">
                  ईमेल (Email) *
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="you@domain.com"
                  className="w-full text-xs sm:text-sm p-3 rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:border-saffron-500 focus:bg-white transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1">
                  फ़ोन नम्बर (Phone - ऐच्छिक)
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+91 98765 43210"
                  className="w-full text-xs sm:text-sm p-3 rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:border-saffron-500 focus:bg-white transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1">
                विषय (Subject)
              </label>
              <input
                type="text"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                placeholder="उदा. अनुवाद सुझाव / सहयोग"
                className="w-full text-xs sm:text-sm p-3 rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:border-saffron-500 focus:bg-white transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1">
                संदेश (Message) *
              </label>
              <textarea
                rows={4}
                required
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                placeholder="आपका संदेश, प्रश्न या अनुवाद सुधार विस्तार से लिखें..."
                className="w-full text-xs sm:text-sm p-3 rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:border-saffron-500 focus:bg-white transition-all font-devanagari"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 rounded-xl bg-saffron-600 hover:bg-saffron-700 disabled:bg-gray-300 text-white font-semibold text-xs sm:text-sm shadow-md transition-all active:scale-[0.99] flex items-center justify-center space-x-2 cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>संदेश भेजा जा रहा है...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>संदेश भेजें (Send Message)</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>

    </div>
  );
}
