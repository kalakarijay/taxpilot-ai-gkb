import type { Metadata } from 'next';
import { Inter, Sora } from 'next/font/google';
import { Providers } from '@/lib/providers';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });
const sora = Sora({ subsets: ['latin'], variable: '--font-display', display: 'swap' });

export const metadata: Metadata = {
  title: { default: 'TaxPilot AI — AI-powered GST notice management', template: '%s · TaxPilot AI' },
  description:
    'TaxPilot AI helps Chartered Accountants and GST practitioners read, analyse and respond to GST notices in minutes — OCR, risk scoring, drafted replies and deadline tracking in one workspace.',
  keywords: ['GST notice', 'GST software', 'CA practice', 'tax notice AI', 'ASMT-10', 'DRC-01', 'GST reply'],
  openGraph: { title: 'TaxPilot AI', description: 'AI copilot for GST notices.', type: 'website' },
  metadataBase: new URL('https://taxpilot.ai'),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${sora.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
