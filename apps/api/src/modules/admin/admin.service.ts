import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

/**
 * Platform admin surface. In this build it is scoped to the caller's org for the
 * ADMIN role; a true super-admin (cross-tenant) would gate on a platform claim.
 */
@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async platformStats(orgId: string) {
    const [users, clients, notices, analyses, invoices, auditToday] = await this.prisma.$transaction([
      this.prisma.user.count({ where: { orgId } }),
      this.prisma.client.count({ where: { orgId } }),
      this.prisma.notice.count({ where: { orgId } }),
      this.prisma.aiAnalysis.count({ where: { orgId } }),
      this.prisma.invoice.aggregate({ where: { orgId, status: 'PAID' }, _sum: { amountCents: true } }),
      this.prisma.auditLog.count({ where: { orgId, createdAt: { gte: new Date(Date.now() - 864e5) } } }),
    ]);
    return { users, clients, notices, analyses, revenueInr: Math.round((invoices._sum.amountCents ?? 0) / 100), auditEventsToday: auditToday };
  }

  auditLogs(orgId: string, page = 1, pageSize = 50) {
    return this.prisma.auditLog.findMany({
      where: { orgId }, orderBy: { createdAt: 'desc' }, skip: (page - 1) * pageSize, take: pageSize,
      include: { actor: { select: { name: true, email: true } } },
    });
  }

  listFeatureFlags(orgId: string) {
    return this.prisma.featureFlag.findMany({ include: { overrides: { where: { orgId } } }, orderBy: { key: 'asc' } });
  }

  async setFeatureFlag(orgId: string, flagId: string, enabled: boolean) {
    return this.prisma.featureFlagOverride.upsert({
      where: { flagId_orgId: { flagId, orgId } },
      update: { enabled },
      create: { flagId, orgId, enabled },
    });
  }
}
