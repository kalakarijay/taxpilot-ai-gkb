import type { Metadata } from 'next';
import { LegalDoc } from '@/components/marketing/legal-layout';
export const metadata: Metadata = { title: 'Terms of Service' };
export default function TermsPage() {
  return <LegalDoc title="Terms of Service" updated="1 July 2026" sections={[
    { h: '1. Agreement', p: ['By using TaxPilot AI you agree to these terms on behalf of your firm.'] },
    { h: '2. The service', p: ['TaxPilot provides analysis, drafting and tracking tools. All AI output is assistive and must be reviewed by a qualified practitioner before it is relied upon or filed. We do not provide legal or tax advice.'] },
    { h: '3. Your responsibilities', p: ['You are responsible for the accuracy of data you upload, for verifying AI output, and for all filings made with any authority. You must have the right to upload the client data you provide.'] },
    { h: '4. Subscriptions', p: ['Plans are billed per firm on a recurring basis and include a defined allowance of AI credits and seats. Fees are non-refundable except as required by law.'] },
    { h: '5. Acceptable use', p: ['You may not misuse the service, attempt to breach its security, or use it to violate any law.'] },
    { h: '6. Limitation of liability', p: ['The service is provided "as is". To the maximum extent permitted by law, our liability is limited to the fees paid in the preceding three months.'] },
    { h: '7. Changes', p: ['We may update these terms; material changes will be notified in-app.'] },
  ]} />;
}
