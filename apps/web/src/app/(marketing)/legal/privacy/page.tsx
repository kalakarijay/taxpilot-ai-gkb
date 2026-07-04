import type { Metadata } from 'next';
import { LegalDoc } from '@/components/marketing/legal-layout';
export const metadata: Metadata = { title: 'Privacy Policy' };
export default function PrivacyPage() {
  return <LegalDoc title="Privacy Policy" updated="1 July 2026" sections={[
    { h: '1. Overview', p: ['TaxPilot AI ("we") provides software that helps tax professionals manage GST notices. This policy explains what data we process and why.'] },
    { h: '2. Data we process', p: ['Account data (name, email, firm), and the client and notice data you upload. Notice files are stored encrypted and processed only to provide the service you request, such as OCR and AI analysis.'] },
    { h: '3. How we use data', p: ['To operate the product, secure your account, meter usage and provide support. We do not sell your data, and we do not use your client data to train third-party models.'] },
    { h: '4. AI processing', p: ['When you run an analysis, the relevant notice content is sent to the AI provider your firm has configured. You control which provider is used and can operate in an offline mode for evaluation.'] },
    { h: '5. Retention', p: ['We retain data for as long as your account is active. You can export or request deletion of client and notice data at any time.'] },
    { h: '6. Security', p: ['Data is encrypted in transit and at rest. Access is controlled by role-based permissions and logged in an audit trail.'] },
    { h: '7. Contact', p: ['For privacy requests, contact privacy@taxpilot.ai.'] },
  ]} />;
}
