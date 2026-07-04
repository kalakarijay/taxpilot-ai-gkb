import type { Metadata } from 'next';
import { Reveal, Eyebrow } from '@/components/marketing/section';

export const metadata: Metadata = { title: 'About', description: 'Why we built TaxPilot AI for tax professionals.' };

const values = [
  { title: 'Practitioner-first', body: 'Every feature starts from a real CA workflow. AI assists judgement; it never replaces it.' },
  { title: 'Accuracy over hype', body: 'We ground outputs in the notice text, surface confidence, and mark everything for review.' },
  { title: 'Your data, your firm', body: 'Client data is encrypted, scoped to your firm and never used to train third-party models.' },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-5 py-20">
      <Reveal>
        <Eyebrow>About</Eyebrow>
        <h1 className="mt-5 font-display text-4xl font-bold md:text-5xl">Software that respects a tax professional’s time</h1>
        <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
          GST notices arrive faster than any team can read them. Deadlines are short, the stakes are real, and the work of
          summarising, researching and drafting eats the hours that should go to advising clients. We built TaxPilot AI to
          absorb that busywork — reading each notice, scoring its risk, pulling the relevant law and drafting a first response —
          so practitioners can review and decide instead of typing from scratch.
        </p>
        <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
          TaxPilot is deliberately model-agnostic and built around role-based teams, audit trails and exports that fit into how
          firms already work. It is a copilot, not an autopilot: the practitioner stays in command of every filing.
        </p>
      </Reveal>
      <div className="mt-14 grid gap-5 md:grid-cols-3">
        {values.map((v, i) => (
          <Reveal key={v.title} delay={i * 0.06}>
            <div className="rounded-2xl border border-border bg-card p-6">
              <h3 className="font-display text-lg font-semibold">{v.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{v.body}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
