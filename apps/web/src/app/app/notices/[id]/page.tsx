'use client';
import Link from 'next/link';
import { use, useState } from 'react';
import { ArrowLeft, FileText, Download, Building2, Calendar, IndianRupee, User, Hash } from 'lucide-react';
import { PageHeader } from '@/components/app/page-header';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar } from '@/components/ui/avatar';
import { AiPanel } from '@/components/app/ai-panel';
import { demoNotices } from '@/lib/demo';
import { formatInr, formatDate, daysUntil } from '@/lib/utils';
import { NOTICE_TYPE_META, NOTICE_STATUS_META, PRIORITY_META, RISK_META } from '@taxpilot/shared';

const TABS = ['AI Copilot', 'Overview', 'Documents', 'Activity'] as const;

export default function NoticeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [tab, setTab] = useState<typeof TABS[number]>('AI Copilot');
  const notice = demoNotices.find((n) => n.id === id) ?? demoNotices[0];
  const days = daysUntil(notice.dueDate);

  const facts = [
    { icon: Hash, label: 'Notice number', value: notice.noticeNumber ?? 'Not parsed' },
    { icon: Building2, label: 'GSTIN', value: notice.client.gstin },
    { icon: Calendar, label: 'Tax period', value: notice.taxPeriod },
    { icon: IndianRupee, label: 'Demand', value: notice.demandAmount ? formatInr(Number(notice.demandAmount)) : '—' },
    { icon: Calendar, label: 'Due date', value: `${formatDate(notice.dueDate)}${days !== null ? ` (${days}d)` : ''}` },
    { icon: User, label: 'Assignee', value: notice.assignee?.name ?? 'Unassigned' },
  ];

  return (
    <div>
      <Link href="/app/notices" className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" /> Notices</Link>
      <PageHeader
        title={`${NOTICE_TYPE_META[notice.noticeType as keyof typeof NOTICE_TYPE_META]?.label} · ${notice.client.businessName}`}
        subtitle={NOTICE_TYPE_META[notice.noticeType as keyof typeof NOTICE_TYPE_META]?.description}
        action={<div className="flex gap-2"><Button variant="outline"><Download className="h-4 w-4" /> Export</Button></div>}
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Badge tone={NOTICE_STATUS_META[notice.status as keyof typeof NOTICE_STATUS_META]?.tone}>{NOTICE_STATUS_META[notice.status as keyof typeof NOTICE_STATUS_META]?.label}</Badge>
        <Badge tone={PRIORITY_META[notice.priority as keyof typeof PRIORITY_META]?.tone}>{PRIORITY_META[notice.priority as keyof typeof PRIORITY_META]?.label} priority</Badge>
        {notice.riskLevel && <Badge tone={RISK_META[notice.riskLevel as keyof typeof RISK_META]?.tone}>{RISK_META[notice.riskLevel as keyof typeof RISK_META]?.label}</Badge>}
      </div>

      <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {facts.map((f) => (
          <Card key={f.label} className="p-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground"><f.icon className="h-3.5 w-3.5" /> {f.label}</div>
            <p className="mt-1 truncate text-sm font-medium">{f.value}</p>
          </Card>
        ))}
      </div>

      <div className="mb-4 flex gap-1 border-b border-border">
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`-mb-px border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${tab === t ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>
            {t}
          </button>
        ))}
      </div>

      {tab === 'AI Copilot' && <AiPanel noticeId={notice.id} />}

      {tab === 'Overview' && (
        <Card><CardContent className="p-6">
          <h4 className="font-display font-semibold">Extracted notice text (OCR)</h4>
          <pre className="mt-3 whitespace-pre-wrap rounded-lg border border-border bg-muted/40 p-4 text-xs leading-relaxed text-muted-foreground">
FORM GST {NOTICE_TYPE_META[notice.noticeType as keyof typeof NOTICE_TYPE_META]?.label}
Reference No: {notice.noticeNumber ?? '—'}   GSTIN: {notice.client.gstin}
Tax Period: {notice.taxPeriod}
On scrutiny of the returns for the above period, discrepancies were noticed in the
input tax credit availed. You are directed to furnish an explanation with supporting
documents. Failing which, proceedings under the CGST Act, 2017 may be initiated.
          </pre>
        </CardContent></Card>
      )}

      {tab === 'Documents' && (
        <Card><CardContent className="space-y-2 p-6">
          {['Source notice.pdf', 'Reconciliation-3B-2B.xlsx', 'Draft-reply.docx'].map((d) => (
            <div key={d} className="flex items-center justify-between rounded-lg border border-border p-3">
              <span className="flex items-center gap-2 text-sm"><FileText className="h-4 w-4 text-primary" /> {d}</span>
              <Button size="sm" variant="ghost"><Download className="h-4 w-4" /></Button>
            </div>
          ))}
        </CardContent></Card>
      )}

      {tab === 'Activity' && (
        <Card><CardContent className="space-y-4 p-6">
          {[
            { who: 'Sneha Iyer', what: 'uploaded the source notice', when: '2 days ago' },
            { who: 'AI Copilot', what: 'generated summary and risk analysis', when: '2 days ago' },
            { who: 'Rohit Sharma', what: 'commented: “Vendor payments confirmed within 180 days.”', when: '1 day ago' },
          ].map((a, i) => (
            <div key={i} className="flex gap-3">
              <Avatar name={a.who} className="h-8 w-8" />
              <div><p className="text-sm"><span className="font-medium">{a.who}</span> {a.what}</p><p className="text-xs text-muted-foreground">{a.when}</p></div>
            </div>
          ))}
        </CardContent></Card>
      )}
    </div>
  );
}
