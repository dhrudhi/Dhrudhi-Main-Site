import React from 'react';
import localFont from 'next/font/local';
import { preconnect } from 'react-dom';
import './picks-tokens.css';

const playfairDisplay = localFont({
  src: [
    {
      path: './fonts/PlayfairDisplay-Bold.woff2',
      weight: '700',
      style: 'normal',
    },
    {
      path: './fonts/PlayfairDisplay-BoldItalic.woff2',
      weight: '700',
      style: 'italic',
    },
  ],
  variable: '--font-picks-serif',
  display: 'swap',
});

const inter = localFont({
  src: [
    {
      path: './fonts/Inter-Regular.woff2',
      weight: '400',
      style: 'normal',
    },
    {
      path: './fonts/Inter-Medium.woff2',
      weight: '500',
      style: 'normal',
    },
    {
      path: './fonts/Inter-SemiBold.woff2',
      weight: '600',
      style: 'normal',
    },
    {
      path: './fonts/Inter-Bold.woff2',
      weight: '700',
      style: 'normal',
    },
  ],
  variable: '--font-picks-sans',
  display: 'swap',
});

export default function PicksLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Deal images are served from Firebase Storage; open the connection early (helps LCP on deal pages).
  preconnect('https://firebasestorage.googleapis.com');
  return (
    <div className={`${playfairDisplay.variable} ${inter.variable} picks-theme min-h-screen w-full max-w-full overflow-x-hidden`}>
      {children}
    </div>
  );
}
