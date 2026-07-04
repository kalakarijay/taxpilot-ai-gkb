'use client';
import { Users, FileText, Sparkles, IndianRupee, Activity, ToggleLeft, ToggleRight } from 'lucide-react';
import { useState } from 'react';
import { PageHeader } from '@/components/app/page-header';
import { StatCard } from '@/components/app/stat-card';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAdminStats, useAuditLogs } from '@/hooks/useData';
import { formatInr } from '@/lib/utils';

const FLAGS = [
  { key: 'ai.bulk_analysis', label: 'Bulk AI analysis', on: true },
  { key: 'kb.semantic_search', label: 'Semantic KB search', on: false },
  { key: 'exports.docx', label: 'DOCX exports', on: true },
  { key: 'notifications.whatsapp', label: 'WhatsApp reminders', on: false },
];

export default function AdminPage() {
  const { data: stats } = useAdminStats();
  const { data: logs } = useAuditLogs();
  const [flags, setFlags] = useState(FLAGS);

  return (
    <div>
      <PageHeader title="Admin panel" subtitle="Platform analytics, audit trail and feature flags" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Users" value={stats?.users ?? 0} icon={Users} tone="primary" />
        <StatCard label="Notices" value={stats?.notices ?? 0} icon={FileText} tone="accent" />
        <StatCard label="AI analyses" value={stats?.analyses ?? 0} icon={Sparkles} tone="warning" />
        <StatCard label="Revenue" value={formatInr(stats?.revenueInr ?? 0, { compact: true })} icon={IndianRupee} tone="success" />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Feature flags</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {flags.map((f, i) => (
              <div key={f.key} className="flex items-center justify-between rounded-lg border border-border p-3">
                <div><p className="text-sm font-medium">{f.label}</p><p className="font-mono text-xs text-muted-foreground">{f.key}</p></div>
                <button onClick={() => setFlags(flags.map((x, j) => j === i ? { ...x, on: !x.on } : x))}>
                  {f.on ? <ToggleRight className="h-6 w-6 text-primary" /> : <ToggleLeft className="h-6 w-6 text-muted-foreground" />}
                </button>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex-row items-center justify-between"><CardTitle>Audit trail</CardTitle><Badge tone="slate"><Activity className="h-3 w-3" /> {stats?.auditEventsToday ?? 0} today</Badge></CardHeader>
          <CardContent className="space-y-2">
            {(logs ?? []).map((l: any) => (
              <div key={l.id} className="flex items-center justify-between rounded-lg border border-border p-3 text-sm">
                <span className="font-mono text-xs text-primary">{l.action}</span>
                <span className="text-xs text-muted-foreground">{l.actor?.name}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
