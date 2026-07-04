import type { Metadata } from 'next';
import { Reveal, Eyebrow } from '@/components/marketing/section';

export const metadata: Metadata = { title: 'FAQ', description: 'Answers about TaxPilot AI — accuracy, security, data ownership, integrations and pricing.' };

const faqs = [
  { q: 'Does TaxPilot file replies with the GST portal for me?', a: 'No. TaxPilot prepares the analysis, drafts and exports. Filing on the GST portal remains with you — every AI output is clearly marked for practitioner review before use.' },
  { q: 'How accurate is the OCR and parsing?', a: 'The OCR reports a confidence score, and parsed fields (notice number, GSTIN, period, amount, dates) are always editable. You confirm the extracted data before analysis.' },
  { q: 'Which AI models power the analysis?', a: 'TaxPilot is model-agnostic. Your firm can run on OpenAI, Anthropic Claude or Google Gemini, and switch providers without changing your workflow. A built-in offline mode lets you evaluate the product with no keys.' },
  { q: 'Is my clients’ data used to train models?', a: 'No. Notices and client data are never used to train third-party models. Data is encrypted in transit and at rest and scoped strictly to your firm.' },
  { q: 'Can I control who sees which clients?', a: 'Yes. Role-based access (admin, partner, manager, staff) and per-client manager assignment control visibility, and every action is written to an audit trail.' },
  { q: 'What notice types are supported?', a: 'Common GST forms including GSTR-3A, ASMT-10, ADT-01, DRC-01/01A/03, REG-17, RFD-08, CMP-05 and more, plus a catch-all for anything unusual.' },
  { q: 'Do you support Indian payment methods?', a: 'Yes — billing runs through Razorpay (UPI, cards, netbanking) or Stripe, with GST invoices generated for every payment.' },
  { q: 'Can I export the drafted reply?', a: 'Replies and analyses export to PDF, DOCX and Excel so you can finalise in your own templates.' },
];

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-20">
      <Reveal className="text-center">
        <Eyebrow>FAQ</Eyebrow>
        <h1 className="mt-5 font-display text-4xl font-bold md:text-5xl">Questions, answered</h1>
      </Reveal>
      <div className="mt-12 space-y-4">
        {faqs.map((f, i) => (
          <Reveal key={f.q} delay={i * 0.03}>
            <details className="group rounded-2xl border border-border bg-card p-6 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer items-center justify-between font-display text-base font-semibold">
                {f.q}
                <span className="ml-4 text-primary transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
            </details>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
