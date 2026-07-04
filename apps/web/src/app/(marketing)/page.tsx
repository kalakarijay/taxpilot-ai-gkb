import Link from 'next/link';
import { ArrowRight, ScanText, ShieldAlert, FileText, CalendarClock, BookOpen, Users, Sparkles, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Reveal, Eyebrow } from '@/components/marketing/section';
import { NOTICE_TYPE_META } from '@taxpilot/shared';

const features = [
  { icon: ScanText, title: 'OCR + auto-parsing', body: 'Drop a PDF or photo of any notice. TaxPilot extracts the notice number, GSTIN, tax period, demand amount and due date automatically.' },
  { icon: ShieldAlert, title: 'AI risk scoring', body: 'Every notice gets a risk level and score with the drivers behind it — so you triage the ₹20L demand before the routine reminder.' },
  { icon: FileText, title: 'Drafted replies', body: 'Generate a structured, point-wise reply citing the right sections, plus a plain-language explainer for your client — in seconds.' },
  { icon: CalendarClock, title: 'Deadline radar', body: 'Reply windows tracked on a calendar and timeline, with email, SMS and WhatsApp reminders before every due date.' },
  { icon: BookOpen, title: 'Legal knowledge base', body: 'Search acts, rules, circulars and case law from the Supreme Court, High Courts, AAR and AAAR — linked to each notice.' },
  { icon: Users, title: 'Built for firms', body: 'Roles for admins, partners, managers and staff. Assign notices, @mention teammates and keep a full audit trail.' },
];

const steps = [
  { n: '01', title: 'Upload the notice', body: 'Single file, drag-and-drop or bulk. Any GST form, PDF or scanned image.' },
  { n: '02', title: 'AI reads & analyses', body: 'OCR extracts the facts; the model summarises, scores risk and pulls the relevant law.' },
  { n: '03', title: 'Review the draft', body: 'Edit the AI-drafted reply and client email, attach evidence and finalise.' },
  { n: '04', title: 'File & track', body: 'Log the response, set the next deadline and let reminders do the chasing.' },
];

const stats = [
  { value: '11 min', label: 'avg. notice → draft reply' },
  { value: '30+', label: 'GST notice types recognised' },
  { value: '4', label: 'court tiers in the case-law library' },
  { value: '100%', label: 'notices with an audit trail' },
];

export default function HomePage() {
  const noticeTypes = Object.values(NOTICE_TYPE_META).slice(0, 8);
  return (
    <>
      {/* Hero */}
      <section className="mesh-bg relative overflow-hidden">
        <div className="mx-auto max-w-7xl px-5 pb-24 pt-20 md:pt-28">
          <Reveal className="mx-auto max-w-3xl text-center">
            <Eyebrow><Sparkles className="h-3.5 w-3.5" /> AI copilot for GST notices</Eyebrow>
            <h1 className="mt-6 font-display text-4xl font-bold leading-[1.05] tracking-tight md:text-6xl">
              Turn every GST notice into a <span className="gradient-text">confident reply</span> — in minutes.
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
              TaxPilot AI reads notices, scores the risk, finds the law and drafts your response. Purpose-built for
              Chartered Accountants, GST consultants and corporate tax teams.
            </p>
            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="/signup"><Button size="lg" className="w-full sm:w-auto">Start free — no card <ArrowRight className="h-4 w-4" /></Button></Link>
              <Link href="/app?demo=1"><Button size="lg" variant="outline" className="w-full sm:w-auto">See a live demo</Button></Link>
            </div>
            <p className="mt-4 text-xs text-muted-foreground">14-day trial · Cancel anytime · Your data stays yours</p>
          </Reveal>

          {/* Product mock */}
          <Reveal delay={0.15} className="mt-16">
            <div className="glass mx-auto max-w-5xl rounded-3xl p-2 shadow-2xl shadow-primary/10">
              <div className="rounded-2xl border border-border bg-card">
                <div className="flex items-center gap-1.5 border-b border-border px-4 py-3">
                  <span className="h-3 w-3 rounded-full bg-danger/70" /><span className="h-3 w-3 rounded-full bg-warning/70" /><span className="h-3 w-3 rounded-full bg-success/70" />
                  <span className="ml-3 text-xs text-muted-foreground">app.taxpilot.ai / notices / ASMT-10 · Nimbus Retail</span>
                </div>
                <div className="grid gap-4 p-5 md:grid-cols-3">
                  <div className="rounded-xl border border-border p-4">
                    <p className="text-xs font-medium text-muted-foreground">Risk</p>
                    <p className="mt-1 font-display text-2xl font-bold text-orange-500">High · 72</p>
                    <p className="mt-2 text-xs text-muted-foreground">ITC mismatch across 2 quarters; short reply window.</p>
                  </div>
                  <div className="rounded-xl border border-border p-4">
                    <p className="text-xs font-medium text-muted-foreground">Demand</p>
                    <p className="mt-1 font-display text-2xl font-bold">₹8.42L</p>
                    <p className="mt-2 text-xs text-muted-foreground">Section 61 · GSTR-3B vs 2B</p>
                  </div>
                  <div className="rounded-xl border border-border p-4">
                    <p className="text-xs font-medium text-muted-foreground">Reply due</p>
                    <p className="mt-1 font-display text-2xl font-bold text-primary">12 days</p>
                    <p className="mt-2 text-xs text-muted-foreground">Reminder set · assigned to Sneha</p>
                  </div>
                  <div className="rounded-xl border border-border p-4 md:col-span-3">
                    <p className="mb-2 text-xs font-medium text-muted-foreground">AI-drafted reply · preview</p>
                    <p className="text-sm leading-relaxed text-foreground/80">
                      “The apparent difference between GSTR-3B and GSTR-2B arises substantially from timing differences in supplier
                      filings and is reconciled in the enclosed statement. All input tax credit availed satisfies the conditions of
                      Section 16 of the CGST Act, 2017…”
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-border bg-card/40">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-5 py-12 md:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="text-center">
              <p className="font-display text-3xl font-bold gradient-text">{s.value}</p>
              <p className="mt-1 text-sm text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-5 py-24">
        <Reveal className="mx-auto max-w-2xl text-center">
          <Eyebrow>Everything in one workspace</Eyebrow>
          <h2 className="mt-5 font-display text-3xl font-bold md:text-4xl">From intake to filed reply, without the busywork</h2>
          <p className="mt-4 text-muted-foreground">Six capabilities that replace a folder of PDFs, a spreadsheet of deadlines and hours of drafting.</p>
        </Reveal>
        <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            <Reveal key={f.title} delay={i * 0.05}>
              <Card className="card-hover h-full p-6">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/12 text-primary">
                  <f.icon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{f.body}</p>
              </Card>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Workflow */}
      <section className="border-y border-border bg-card/40">
        <div className="mx-auto max-w-7xl px-5 py-24">
          <Reveal className="mx-auto max-w-2xl text-center">
            <Eyebrow>How it works</Eyebrow>
            <h2 className="mt-5 font-display text-3xl font-bold md:text-4xl">Four steps from notice to next deadline</h2>
          </Reveal>
          <div className="mt-14 grid gap-6 md:grid-cols-4">
            {steps.map((s, i) => (
              <Reveal key={s.n} delay={i * 0.08}>
                <div className="relative">
                  <span className="font-display text-5xl font-bold text-primary/15">{s.n}</span>
                  <h3 className="mt-2 font-display text-lg font-semibold">{s.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{s.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Notice types */}
      <section className="mx-auto max-w-7xl px-5 py-24">
        <Reveal className="mx-auto max-w-2xl text-center">
          <Eyebrow>Recognises the forms you actually get</Eyebrow>
          <h2 className="mt-5 font-display text-3xl font-bold md:text-4xl">Scrutiny, demand, audit, cancellation & more</h2>
        </Reveal>
        <div className="mt-12 flex flex-wrap justify-center gap-3">
          {noticeTypes.map((t, i) => (
            <Reveal key={t.label} delay={i * 0.03}>
              <div className="rounded-xl border border-border bg-card px-4 py-3">
                <p className="font-display font-semibold">{t.label}</p>
                <p className="text-xs text-muted-foreground">{t.description}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-5 pb-24">
        <Reveal>
          <div className="mesh-bg relative overflow-hidden rounded-3xl border border-border p-10 text-center md:p-16">
            <h2 className="mx-auto max-w-2xl font-display text-3xl font-bold md:text-4xl">Give your practice an AI copilot for every notice</h2>
            <p className="mx-auto mt-4 max-w-xl text-muted-foreground">Start free in under two minutes. Bring a notice, watch TaxPilot read it, and see the draft for yourself.</p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="/signup"><Button size="lg">Create your workspace <ArrowRight className="h-4 w-4" /></Button></Link>
              <Link href="/pricing"><Button size="lg" variant="outline">View pricing</Button></Link>
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-xs text-muted-foreground">
              {['No credit card', 'Cancel anytime', 'Data encrypted at rest'].map((x) => (
                <span key={x} className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-success" /> {x}</span>
              ))}
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
