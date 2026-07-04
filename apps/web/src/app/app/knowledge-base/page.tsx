'use client';
import { useState } from 'react';
import { Search, BookOpen, Scale, FileText, Gavel } from 'lucide-react';
import { PageHeader } from '@/components/app/page-header';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useKnowledgeBase } from '@/hooks/useData';

const FILTERS = ['ALL', 'ACT', 'RULE', 'CIRCULAR', 'CASE_LAW'];
const ICONS: Record<string, any> = { ACT: Scale, RULE: FileText, CIRCULAR: BookOpen, CASE_LAW: Gavel };
const COURT_TONE: Record<string, string> = { SUPREME_COURT: 'red', HIGH_COURT: 'orange', AAR: 'indigo', AAAR: 'violet' };

export default function KnowledgeBasePage() {
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('ALL');
  const { data } = useKnowledgeBase(q);
  const entries = (data?.data ?? []).filter((e: any) => filter === 'ALL' || e.sourceType === filter);

  return (
    <div>
      <PageHeader title="Legal knowledge base" subtitle="Acts, rules, circulars and case law — searchable and linkable to notices" />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative min-w-[240px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search section, citation or keyword…" value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={`rounded-lg px-3 py-2 text-xs font-medium transition-colors ${filter === f ? 'bg-primary text-primary-foreground' : 'border border-border bg-card hover:bg-muted'}`}>
              {f === 'ALL' ? 'All' : f.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {entries.map((e: any) => {
          const Icon = ICONS[e.sourceType] ?? BookOpen;
          return (
            <Card key={e.id} className="card-hover p-5">
              <div className="flex items-start justify-between">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/12 text-primary"><Icon className="h-5 w-5" /></div>
                <div className="flex gap-1.5">
                  <Badge tone="slate">{e.sourceType.replace('_', ' ')}</Badge>
                  {e.courtLevel && <Badge tone={COURT_TONE[e.courtLevel] ?? 'slate'}>{e.courtLevel.replace('_', ' ')}</Badge>}
                </div>
              </div>
              <h3 className="mt-3 font-display font-semibold leading-snug">{e.title}</h3>
              {e.citation && <p className="mt-1 font-mono text-xs text-muted-foreground">{e.citation}</p>}
              <p className="mt-2 text-sm text-muted-foreground">{e.summary}</p>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
