import type { Metadata } from 'next';
import { ScanText, ShieldAlert, FileText, CalendarClock, BookOpen, Users, FolderTree, CreditCard, LineChart, Lock } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Reveal, Eyebrow } from '@/components/marketing/section';

export const metadata: Metadata = { title: 'Features', description: 'OCR, AI risk analysis, drafted replies, deadline tracking, legal knowledge base, team collaboration and more.' };

const groups = [
  { title: 'Intake & OCR', icon: ScanText, points: ['Drag-and-drop and bulk upload', 'PDF and image OCR with confidence scoring', 'Auto-parse notice number, GSTIN, period, demand and dates', 'Duplicate detection per client'] },
  { title: 'AI analysis', icon: ShieldAlert, points: ['Notice summary and core-issue extraction', 'Risk level + score with drivers and mitigants', 'Required-documents checklist', 'Defence-strategy options ranked by strength'] },
  { title: 'Drafting', icon: FileText, points: ['Formal point-wise reply with citations', 'Plain-language client explanation', 'Professional email generation', 'Export to PDF, DOCX and Excel'] },
  { title: 'Deadlines', icon: CalendarClock, points: ['Calendar and timeline views', 'Reply-window auto-computed from notice', 'Email, SMS and WhatsApp reminders', 'Recurring and custom deadlines'] },
  { title: 'Knowledge base', icon: BookOpen, points: ['Acts, rules, circulars and notifications', 'Case law across SC, HC, AAR and AAAR', 'Section-linked search', 'Attach authorities to a notice'] },
  { title: 'Collaboration', icon: Users, points: ['Roles: admin, partner, manager, staff', 'Assign notices and @mention teammates', 'Comments and activity feed', 'Full audit trail'] },
  { title: 'File manager', icon: FolderTree, points: ['Folders and versioning', 'In-app PDF and image preview', 'Per-notice document sets', 'Secure signed URLs'] },
  { title: 'Billing', icon: CreditCard, points: ['Subscriptions via Stripe or Razorpay', 'AI credit metering and top-ups', 'Invoices and usage history', 'Seat management'] },
  { title: 'Analytics', icon: LineChart, points: ['Firm dashboard with live KPIs', 'Notices by status and type', 'Weekly activity trends', 'Revenue and AI-usage insights'] },
  { title: 'Security', icon: Lock, points: ['JWT auth with refresh rotation', 'Role-based access control', 'Rate limiting and audit logs', 'Encryption in transit and at rest'] },
];

export default function FeaturesPage() {
  return (
    <div className="mx-auto max-w-7xl px-5 py-20">
      <Reveal className="mx-auto max-w-2xl text-center">
        <Eyebrow>Features</Eyebrow>
        <h1 className="mt-5 font-display text-4xl font-bold md:text-5xl">A complete notice-management operating system</h1>
        <p className="mt-4 text-muted-foreground">Ten capability areas that take a notice from your inbox to a filed, tracked reply.</p>
      </Reveal>
      <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {groups.map((g, i) => (
          <Reveal key={g.title} delay={i * 0.04}>
            <Card className="card-hover h-full p-6">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary/12 text-primary"><g.icon className="h-5 w-5" /></div>
              <h3 className="mt-4 font-display text-lg font-semibold">{g.title}</h3>
              <ul className="mt-3 space-y-2">
                {g.points.map((p) => <li key={p} className="flex items-start gap-2 text-sm text-muted-foreground"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />{p}</li>)}
              </ul>
            </Card>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
