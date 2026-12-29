import type { Metadata, Viewport } from 'next';
import { Bricolage_Grotesque, Instrument_Sans } from 'next/font/google';
import './globals.css';

const judul = Bricolage_Grotesque({
  variable: '--font-bricolage',
  subsets: ['latin'],
  axes: ['opsz'],
});

const teks = Instrument_Sans({
  variable: '--font-teks',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'GymKu — Pelacak Latihan Gym',
  description:
    'Catat latihan gym, set, repetisi, beban, jadwal split, rest timer otomatis, progres PR, dan ilustrasi gerakan — responsif di PC & HP dengan gaya Liquid Glass.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'GymKu',
  },
  icons: {
    icon: [
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#69b4fb' },
    { media: '(prefers-color-scheme: dark)', color: '#124a7c' },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body className={`${judul.variable} ${teks.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
