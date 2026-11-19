'use client';

import React from 'react';
import Image from 'next/image';
import logo from './logo.svg';

/**
 * Shlokvani Logo Component
 * Renders user's authentic SVG logo with responsive scaling
 */
export default function Logo({
  className = "w-auto h-8",
  showText = true,
  textClassName = "h-8 sm:h-10 w-auto object-contain"
}) {
  return (
    <div className="flex items-center space-x-2 group">
      {/* User's Custom SVG Logo */}
      {showText && (
        <Image
          src={logo}
          alt="Shlokvani श्लोकवाणी"
          width={220}
          height={60}
          priority
          className={`${textClassName} group-hover:scale-105 transition-transform duration-300`}
        />
      )}
    </div>
  );
}
