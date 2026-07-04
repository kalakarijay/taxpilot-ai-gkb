'use client';
import { PageHeader } from '@/components/app/page-header';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useDeadlines } from '@/hooks/useData';
import { formatDate, daysUntil } from '@/lib/utils';

export default function DeadlinesPage() {
  const { data } = useDeadlines();
  const deadlines = (data ?? []).slice().sort((a: any, b: any) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime());
  const open = deadlines.filter((d: any) => d.status === 'OPEN');
  const done = deadlines.filter((d: any) => d.status !== 'OPEN');

  // Simple month grid for the current month
  const today = new Date();
  const first = new Date(today.getFullYear(), today.getMonth(), 1);
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const startPad = first.getDay();
  const dueByDay: Record<number, number> = {};
  open.forEach((d: any) => { const dt = new Date(d.dueAt); if (dt.getMonth() === today.getMonth()) dueByDay[dt.getDate()] = (dueByDay[dt.getDate()] ?? 0) + 1; });

  return (
    <div>
      <PageHeader title="Deadline tracker" subtitle="Never miss a reply window" />
      <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <Card>
          <CardHeader><CardTitle>{first.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted-foreground">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => <div key={i} className="pb-2 font-medium">{d}</div>)}
              {Array.from({ length: startPad }).map((_, i) => <div key={`p${i}`} />)}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1;
                const isToday = day === today.getDate();
                const count = dueByDay[day];
                return (
                  <div key={day} className={`flex aspect-square flex-col items-center justify-center rounded-lg border text-sm ${isToday ? 'border-primary bg-primary/10 font-bold' : 'border-transparent'} ${count ? 'bg-danger/10' : ''}`}>
                    {day}
                    {count && <span className="mt-0.5 h-1.5 w-1.5 rounded-full bg-danger" />}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Open ({open.length})</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {open.map((d: any) => {
              const days = daysUntil(d.dueAt);
              return (
                <div key={d.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                  <div className="min-w-0"><p className="truncate text-sm font-medium">{d.title}</p><p className="text-xs text-muted-foreground">{formatDate(d.dueAt)}</p></div>
                  <Badge tone={days !== null && days <= 3 ? 'red' : days !== null && days <= 7 ? 'amber' : 'slate'}>{days !== null && days < 0 ? 'Overdue' : `${days}d`}</Badge>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
      {done.length > 0 && (
        <Card className="mt-4">
          <CardHeader><CardTitle>Completed</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {done.map((d: any) => (
              <div key={d.id} className="flex items-center justify-between rounded-lg border border-border p-3 opacity-70">
                <p className="truncate text-sm line-through">{d.title}</p><Badge tone="green">Done</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
