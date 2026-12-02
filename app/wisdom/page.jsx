import React from 'react';
import WisdomClient from './WisdomClient';

export const metadata = {
  title: 'दैनिक ज्ञान एवं आध्यात्मिक विचार – Shlokvani Wisdom',
  description: 'श्रीमद्भगवद्गीता के अनमोल उपदेश, जीवन दर्शन, सुविचार और आध्यात्मिक मार्गदर्शन।',
};

export default function WisdomPage() {
  return <WisdomClient />;
}
