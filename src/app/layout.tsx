import type { Metadata } from 'next';
import { Cormorant_Garamond, DM_Sans, La_Belle_Aurore } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/features/auth/AuthContext';
import { ToastProvider } from '@/components/feedback/StatusToast';
import { BrandSplash } from '@/components/brand/BrandSplash';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-dm-sans',
  display: 'swap',
});

const laBelle = La_Belle_Aurore({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-la-belle',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'VunaChemistry — Where Connection Becomes Chemistry',
  description:
    'A romantic, premium dating application exclusively for Veritas University Abuja students aged 18 and older.',
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  manifest: '/manifest.webmanifest',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${dmSans.variable} ${laBelle.variable}`}
    >
      <body className="bg-vuna-bg text-plum font-sans antialiased selection:bg-rose/20 selection:text-wine min-h-screen">
        <AuthProvider>
          <ToastProvider>
            {children}
            <BrandSplash />
          </ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
