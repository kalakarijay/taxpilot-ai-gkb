'use client';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Plus, Search, FileText } from 'lucide-react';
import { PageHeader } from '@/components/app/page-header';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { UploadDialog } from '@/components/app/upload-dialog';
import { useNotices } from '@/hooks/useData';
import { formatInr, formatDate, daysUntil } from '@/lib/utils';
import { NOTICE_TYPE_META, NOTICE_STATUS_META, PRIORITY_META, RISK_META } from '@taxpilot/shared';

const STATUSES = ['ALL', 'UNDER_REVIEW', 'DRAFTING', 'AWAITING_CLIENT', 'PARSED', 'RESOLVED'];

export default function NoticesPage() {
  const params = useSearchParams();
  const [upload, setUpload] = useState(false);
  const [status, setStatus] = useState('ALL');
  const [search, setSearch] = useState('');
  const { data, isLoading } = useNotices();
  useEffect(() => { if (params.get('upload') === '1') setUpload(true); }, [params]);

  const notices = (data?.data ?? []).filter((n: any) =>
    (status === 'ALL' || n.status === status) &&
    (!search || n.client?.businessName?.toLowerCase().includes(search.toLowerCase()) || n.noticeNumber?.toLowerCase().includes(search.toLowerCase())),
  );

  return (
    <div>
      <PageHeader title="Notices" subtitle="Track and respond to every GST notice" action={<Button onClick={() => setUpload(true)}><Plus className="h-4 w-4" /> Upload notice</Button>} />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search notices…" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {STATUSES.map((s) => (
            <button key={s} onClick={() => setStatus(s)}
              className={`rounded-lg px-3 py-2 text-xs font-medium transition-colors ${status === s ? 'bg-primary text-primary-foreground' : 'border border-border bg-card hover:bg-muted'}`}>
              {s === 'ALL' ? 'All' : NOTICE_STATUS_META[s as keyof typeof NOTICE_STATUS_META]?.label}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-24" />)}</div>
      ) : (
        <Card className="divide-y divide-border">
          {notices.map((n: any) => {
            const days = daysUntil(n.dueDate);
            return (
              <Link key={n.id} href={`/app/notices/${n.id}`} className="flex flex-col gap-3 p-4 transition-colors hover:bg-muted md:flex-row md:items-center">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/12 text-primary"><FileText className="h-5 w-5" /></span>
                  <div className="min-w-0">
                    <p className="truncate font-medium">{n.client?.businessName}</p>
                    <p className="text-xs text-muted-foreground">{NOTICE_TYPE_META[n.noticeType as keyof typeof NOTICE_TYPE_META]?.label} · {n.noticeNumber ?? 'No number'} · {n.taxPeriod}</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 md:gap-4">
                  {n.demandAmount && <span className="text-sm font-medium">{formatInr(Number(n.demandAmount), { compact: true })}</span>}
                  {n.riskLevel && <Badge tone={RISK_META[n.riskLevel as keyof typeof RISK_META]?.tone}>{RISK_META[n.riskLevel as keyof typeof RISK_META]?.label}</Badge>}
                  <Badge tone={PRIORITY_META[n.priority as keyof typeof PRIORITY_META]?.tone}>{PRIORITY_META[n.priority as keyof typeof PRIORITY_META]?.label}</Badge>
                  <Badge tone={NOTICE_STATUS_META[n.status as keyof typeof NOTICE_STATUS_META]?.tone}>{NOTICE_STATUS_META[n.status as keyof typeof NOTICE_STATUS_META]?.label}</Badge>
                  <span className={`w-16 text-right text-xs ${days !== null && days <= 3 ? 'text-danger' : 'text-muted-foreground'}`}>{days !== null && days < 0 ? 'Overdue' : days !== null ? `${days}d left` : '—'}</span>
                  {n.assignee ? <Avatar name={n.assignee.name} className="h-7 w-7" /> : <span className="h-7 w-7" />}
                </div>
              </Link>
            );
          })}
          {notices.length === 0 && <p className="py-12 text-center text-sm text-muted-foreground">No notices match your filters.</p>}
        </Card>
      )}
      <UploadDialog open={upload} onClose={() => setUpload(false)} />
    </div>
  );
}
