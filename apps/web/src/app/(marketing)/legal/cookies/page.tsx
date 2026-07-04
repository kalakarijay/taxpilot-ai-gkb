import type { Metadata } from 'next';
import { LegalDoc } from '@/components/marketing/legal-layout';
export const metadata: Metadata = { title: 'Cookie Policy' };
export default function CookiesPage() {
  return <LegalDoc title="Cookie Policy" updated="1 July 2026" sections={[
    { h: '1. What cookies we use', p: ['We use strictly necessary cookies to keep you signed in (session and refresh tokens) and to remember your theme preference.'] },
    { h: '2. Analytics', p: ['If enabled by your firm, privacy-friendly product analytics help us understand feature usage in aggregate. These never include client notice content.'] },
    { h: '3. Managing cookies', p: ['You can clear cookies in your browser at any time; doing so will sign you out. Essential cookies cannot be disabled without breaking core functionality.'] },
  ]} />;
}
