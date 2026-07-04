import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { DeadlineStatus, DeadlineType } from '@taxpilot/database';

interface CreateDeadline { title: string; type?: DeadlineType; dueAt: string; noticeId?: string; clientId?: string; recurrence?: string; }

@Injectable()
export class DeadlinesService {
  constructor(private readonly prisma: PrismaService) {}

  create(orgId: string, input: CreateDeadline) {
    return this.prisma.deadline.create({
      data: {
        orgId, title: input.title, type: input.type ?? DeadlineType.CUSTOM,
        dueAt: new Date(input.dueAt), noticeId: input.noticeId, clientId: input.clientId, recurrence: input.recurrence,
      },
    });
  }

  list(orgId: string, opts: { from?: string; to?: string; status?: DeadlineStatus }) {
    return this.prisma.deadline.findMany({
      where: {
        orgId,
        ...(opts.status ? { status: opts.status } : {}),
        ...(opts.from || opts.to ? { dueAt: { gte: opts.from ? new Date(opts.from) : undefined, lte: opts.to ? new Date(opts.to) : undefined } } : {}),
      },
      orderBy: { dueAt: 'asc' },
      include: { client: { select: { businessName: true } }, notice: { select: { noticeNumber: true, noticeType: true } } },
    });
  }

  async complete(orgId: string, id: string) {
    const d = await this.prisma.deadline.findFirst({ where: { id, orgId } });
    if (!d) throw new NotFoundException('Deadline not found');
    return this.prisma.deadline.update({ where: { id }, data: { status: DeadlineStatus.DONE, completedAt: new Date() } });
  }

  async remove(orgId: string, id: string) {
    const d = await this.prisma.deadline.findFirst({ where: { id, orgId } });
    if (!d) throw new NotFoundException('Deadline not found');
    await this.prisma.deadline.delete({ where: { id } });
    return { ok: true };
  }
}
