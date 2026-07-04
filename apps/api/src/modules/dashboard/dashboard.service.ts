import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { NoticeStatus } from '@taxpilot/database';
import type { DashboardStats } from '@taxpilot/shared';

const PENDING: NoticeStatus[] = [NoticeStatus.UPLOADED, NoticeStatus.PROCESSING, NoticeStatus.PARSED, NoticeStatus.UNDER_REVIEW, NoticeStatus.DRAFTING, NoticeStatus.AWAITING_CLIENT];
const RESOLVED: NoticeStatus[] = [NoticeStatus.RESOLVED, NoticeStatus.CLOSED];

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async stats(orgId: string): Promise<DashboardStats> {
    const weekAhead = new Date(Date.now() + 7 * 864e5);
    const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);

    const [clients, noticesTotal, noticesPending, noticesResolved, deadlinesThisWeek, byStatus, byType, creditAgg, revenueAgg, sub] =
      await this.prisma.$transaction([
        this.prisma.client.count({ where: { orgId } }),
        this.prisma.notice.count({ where: { orgId } }),
        this.prisma.notice.count({ where: { orgId, status: { in: PENDING } } }),
        this.prisma.notice.count({ where: { orgId, status: { in: RESOLVED } } }),
        this.prisma.deadline.count({ where: { orgId, status: 'OPEN', dueAt: { lte: weekAhead } } }),
        this.prisma.notice.groupBy({ by: ['status'], where: { orgId }, orderBy: { status: 'asc' }, _count: { _all: true } }),
        this.prisma.notice.groupBy({ by: ['noticeType'], where: { orgId }, orderBy: { noticeType: 'asc' }, _count: { _all: true } }),
        this.prisma.aiAnalysis.aggregate({ where: { orgId, createdAt: { gte: monthStart } }, _count: true }),
        this.prisma.invoice.aggregate({ where: { orgId, status: 'PAID', paidAt: { gte: monthStart } }, _sum: { amountCents: true } }),
        this.prisma.subscription.findUnique({ where: { orgId }, include: { plan: true } }),
      ]);

    // Weekly activity (last 7 days) — uploaded vs resolved.
    const since = new Date(Date.now() - 6 * 864e5);
    const recent = await this.prisma.notice.findMany({ where: { orgId, createdAt: { gte: since } }, select: { createdAt: true, status: true } });
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const weekly = Array.from({ length: 7 }).map((_, i) => {
      const d = new Date(Date.now() - (6 - i) * 864e5);
      const label = days[d.getDay()];
      const uploaded = recent.filter((n) => n.createdAt.toDateString() === d.toDateString()).length;
      const resolved = recent.filter((n) => n.createdAt.toDateString() === d.toDateString() && RESOLVED.includes(n.status)).length;
      return { day: label, uploaded, resolved };
    });

    return {
      clients, noticesTotal, noticesPending, noticesResolved, deadlinesThisWeek,
      aiCreditsUsed: creditAgg._count, aiCreditsTotal: sub?.plan.aiCreditsMonth ?? 0,
      revenueThisMonthInr: Math.round((revenueAgg._sum.amountCents ?? 0) / 100),
      noticesByStatus: byStatus.map((s) => ({ status: s.status, count: (s._count as { _all: number })._all })),
      noticesByType: byType.map((t) => ({ type: t.noticeType, count: (t._count as { _all: number })._all })),
      weeklyActivity: weekly,
    };
  }

  recentNotices(orgId: string) {
    return this.prisma.notice.findMany({
      where: { orgId }, orderBy: { createdAt: 'desc' }, take: 6,
      include: { client: { select: { businessName: true } } },
    });
  }

  upcomingDeadlines(orgId: string) {
    return this.prisma.deadline.findMany({
      where: { orgId, status: 'OPEN' }, orderBy: { dueAt: 'asc' }, take: 6,
      include: { client: { select: { businessName: true } } },
    });
  }
}
