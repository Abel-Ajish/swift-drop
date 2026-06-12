import type { Metadata, Viewport } from 'next';
import './globals.css';
import ThemeProvider from '@/components/layout/ThemeProvider';
import AppShell from '@/components/layout/AppShell';

export const metadata: Metadata = {
  title: 'SwiftDrop - P2P File Transfer',
  description: 'Fast, secure, peer-to-peer file sharing with end-to-end encryption',
  manifest: '/manifest.json',
  icons: {
    icon: '/favicon.ico',
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#0061a4' },
    { media: '(prefers-color-scheme: dark)', color: '#9ecaff' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="apple-touch-icon" href="/icon-192.png" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
      </head>
      <body>
        <ThemeProvider>
          <AppShell>{children}</AppShell>
        </ThemeProvider>
      </body>
    </html>
  );
}
