import type { Metadata } from 'next';
import { QueryProvider } from '@/components/providers/QueryProvider';
import './globals.css';

export const metadata: Metadata = {
  title: 'ABYSS — Global Shipwreck & Maritime Intelligence',
  description:
    'Real-time interactive intelligence platform mapping 250,000+ shipwrecks worldwide — combining historical data, environmental hazard tracking, economic cargo valuation, and live vessel traffic.',
  openGraph: {
    title: 'ABYSS — Global Shipwreck Intelligence Platform',
    description: 'Mapping the world\'s shipwrecks with cinematic intelligence.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <QueryProvider>
          {children}
        </QueryProvider>
        {/* CRT ambient glow overlay */}
        <div className="crt-overlay" />
      </body>
    </html>
  );
}
