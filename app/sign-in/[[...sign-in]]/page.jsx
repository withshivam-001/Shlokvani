import { SignIn } from '@clerk/nextjs';

export const metadata = {
  title: 'Sign In | Shlokvani - लॉगिन करें',
  description: 'Sign in to Shlokvani to save your favourite shlokas, track daily spiritual reading, and access your personal dashboard.',
};

export default function SignInPage() {
  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12 bg-gradient-to-b from-saffron-50/40 via-white to-amber-50/30">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-saffron-100 text-saffron-600 font-devanagari font-bold text-2xl mb-3 shadow-sm">
            ॐ
          </div>
          <h1 className="text-2xl font-bold font-devanagari text-gray-900">
            श्लोक<span className="text-saffron-600">वाणी</span> में स्वागत है
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Sign in to access your personal spiritual dashboard & saved verses
          </p>
        </div>

        <div className="flex justify-center">
          <SignIn 
            appearance={{
              elements: {
                formButtonPrimary: 'bg-saffron-600 hover:bg-saffron-700 text-white rounded-xl shadow-sm text-sm',
                card: 'rounded-2xl border border-gray-100 shadow-xl',
                headerTitle: 'font-devanagari text-gray-900',
                headerSubtitle: 'text-gray-500 text-sm',
              }
            }}
          />
        </div>
      </div>
    </div>
  );
}
