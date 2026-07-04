'use client';
import Link from 'next/link';
import { Users, FileText, Clock, CheckCircle2, CalendarClock, Sparkles, IndianRupee, ArrowRight } from 'lucide-react';
import { PageHeader } from '@/components/app/page-header';
import { StatCard } from '@/components/app/stat-card';
import { ActivityChart, TypeBarChart, StatusDonut } from '@/components/app/charts';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useDashboard, useRecentNotices, useUpcomingDeadlines } from '@/hooks/useData';
import { formatInr, formatDate, daysUntil } from '@/lib/utils';
import { NOTICE_TYPE_META, NOTICE_STATUS_META, PRIORITY_META } from '@taxpilot/shared';

export default function DashboardPage() {
  const { data: stats, isLoading } = useDashboard();
  const { data: recent } = useRecentNotices();
  const { data: deadlines } = useUpcomingDeadlines();

  return (
    <div>
      <PageHeader title="Dashboard" subtitle="Your practice at a glance" />

      {isLoading || !stats ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32" />)}</div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Active clients" value={stats.clients} icon={Users} tone="primary" />
            <StatCard label="Pending notices" value={stats.noticesPending} icon={Clock} tone="warning" hint={`${stats.noticesTotal} total`} />
            <StatCard label="Resolved" value={stats.noticesResolved} icon={CheckCircle2} tone="success" />
            <StatCard label="Due this week" value={stats.deadlinesThisWeek} icon={CalendarClock} tone="danger" />
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader><CardTitle>Weekly activity</CardTitle></CardHeader>
              <CardContent><ActivityChart data={stats.weeklyActivity} /></CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Notices by status</CardTitle></CardHeader>
              <CardContent><StatusDonut data={stats.noticesByStatus} /></CardContent>
            </Card>
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader><CardTitle>Notices by type</CardTitle></CardHeader>
              <CardContent><TypeBarChart data={stats.noticesByType} /></CardContent>
            </Card>
            <div className="grid gap-4">
              <StatCard label="AI credits used" value={`${stats.aiCreditsUsed}/${stats.aiCreditsTotal}`} icon={Sparkles} tone="accent" hint="This billing cycle" />
              <StatCard label="Revenue this month" value={formatInr(stats.revenueThisMonthInr, { compact: true })} icon={IndianRupee} tone="success" />
            </div>
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader className="flex-row items-center justify-between">
                <CardTitle>Recent notices</CardTitle>
                <Link href="/app/notices" className="text-sm text-primary hover:underline">View all</Link>
              </CardHeader>
              <CardContent className="space-y-2">
                {(recent ?? []).map((n: any) => (
                  <Link key={n.id} href={`/app/notices/${n.id}`} className="flex items-center justify-between rounded-lg border border-border p-3 transition-colors hover:bg-muted">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{n.client?.businessName}</p>
                      <p className="text-xs text-muted-foreground">{NOTICE_TYPE_META[n.noticeType as keyof typeof NOTICE_TYPE_META]?.label} · {n.noticeNumber ?? 'No number'}</p>
                    </div>
                    <Badge tone={NOTICE_STATUS_META[n.status as keyof typeof NOTICE_STATUS_META]?.tone}>{NOTICE_STATUS_META[n.status as keyof typeof NOTICE_STATUS_META]?.label}</Badge>
                  </Link>
                ))}
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex-row items-center justify-between">
                <CardTitle>Upcoming deadlines</CardTitle>
                <Link href="/app/deadlines" className="text-sm text-primary hover:underline">Calendar</Link>
              </CardHeader>
              <CardContent className="space-y-2">
                {(deadlines ?? []).map((d: any) => {
                  const days = daysUntil(d.dueAt);
                  return (
                    <div key={d.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{d.title}</p>
                        <p className="text-xs text-muted-foreground">{formatDate(d.dueAt)}</p>
                      </div>
                      <Badge tone={days !== null && days <= 3 ? 'red' : days !== null && days <= 7 ? 'amber' : 'slate'}>
                        {days !== null && days < 0 ? 'Overdue' : `${days}d`}
                      </Badge>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
