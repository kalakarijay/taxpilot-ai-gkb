import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import type { CreateClientInput, UpdateClientInput } from '@taxpilot/shared';

@Injectable()
export class ClientsService {
  constructor(private readonly prisma: PrismaService) {}

  private clean<T extends Record<string, unknown>>(input: T): Partial<T> {
    return Object.fromEntries(Object.entries(input).filter(([, v]) => v !== '' && v !== undefined)) as Partial<T>;
  }

  async create(orgId: string, input: CreateClientInput) {
    const { tagIds, ...data } = input;
    return this.prisma.client.create({
      data: {
        orgId,
        ...(this.clean(data) as any),
        businessName: input.businessName,
        tags: tagIds?.length ? { create: tagIds.map((tagId: string) => ({ tagId })) } : undefined,
      },
      include: { manager: true, tags: { include: { tag: true } }, _count: { select: { notices: true } } },
    });
  }

  async list(orgId: string, opts: { search?: string; page?: number; pageSize?: number }) {
    const page = opts.page ?? 1;
    const pageSize = opts.pageSize ?? 20;
    const where = {
      orgId,
      ...(opts.search
        ? { OR: [
            { businessName: { contains: opts.search, mode: 'insensitive' as const } },
            { gstin: { contains: opts.search.toUpperCase() } },
            { pan: { contains: opts.search.toUpperCase() } },
          ] }
        : {}),
    };
    const [data, total] = await this.prisma.$transaction([
      this.prisma.client.findMany({
        where, skip: (page - 1) * pageSize, take: pageSize, orderBy: { createdAt: 'desc' },
        include: { manager: { select: { id: true, name: true } }, tags: { include: { tag: true } }, _count: { select: { notices: true } } },
      }),
      this.prisma.client.count({ where }),
    ]);
    return { data, meta: { page, pageSize, total, totalPages: Math.ceil(total / pageSize) } };
  }

  async findOne(orgId: string, id: string) {
    const client = await this.prisma.client.findFirst({
      where: { id, orgId },
      include: {
        manager: true, contacts: true, tags: { include: { tag: true } },
        notices: { orderBy: { createdAt: 'desc' }, take: 20 },
      },
    });
    if (!client) throw new NotFoundException('Client not found');
    return client;
  }

  async update(orgId: string, id: string, input: UpdateClientInput) {
    await this.findOne(orgId, id);
    const { tagIds, ...data } = input;
    return this.prisma.client.update({
      where: { id },
      data: {
        ...(this.clean(data) as any),
        ...(tagIds ? { tags: { deleteMany: {}, create: tagIds.map((tagId) => ({ tagId })) } } : {}),
      },
      include: { tags: { include: { tag: true } } },
    });
  }

  async remove(orgId: string, id: string) {
    await this.findOne(orgId, id);
    await this.prisma.client.delete({ where: { id } });
    return { ok: true };
  }
}
