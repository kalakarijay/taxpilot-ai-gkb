import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { KbSourceType, CourtLevel } from '@taxpilot/database';
import { GST_KB_ENTRIES } from '@taxpilot/shared';

@Injectable()
export class KnowledgeBaseService implements OnModuleInit {
  private readonly logger = new Logger('KnowledgeBaseService');
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Auto-seed the curated GST knowledge base on first boot (production-safe:
   * runs only when the table is empty, so user-added entries are never touched).
   * Also tops up new curated entries added in later releases (matched by title).
   */
  async onModuleInit() {
    try {
      const count = await this.prisma.kbEntry.count();
      const existing = count > 0
        ? new Set((await this.prisma.kbEntry.findMany({ select: { title: true } })).map((e) => e.title))
        : new Set<string>();
      const missing = GST_KB_ENTRIES.filter((e) => !existing.has(e.title));
      if (!missing.length) return;
      await this.prisma.kbEntry.createMany({
        data: missing.map((e) => ({
          sourceType: e.sourceType as KbSourceType,
          title: e.title,
          citation: e.citation,
          courtLevel: (e.courtLevel as CourtLevel | undefined) ?? null,
          section: e.section,
          jurisdiction: e.jurisdiction,
          dateOfIssue: e.dateOfIssue ? new Date(e.dateOfIssue) : null,
          summary: e.summary,
          body: e.body,
          sourceUrl: e.sourceUrl,
          tags: e.tags,
        })),
      });
      this.logger.log(`Knowledge base seeded: ${missing.length} curated GST entries added (total now ${count + missing.length}).`);
    } catch (err) {
      this.logger.warn(`KB auto-seed skipped: ${(err as Error).message}`);
    }
  }

  async search(opts: { q?: string; sourceType?: KbSourceType; courtLevel?: CourtLevel; page?: number; pageSize?: number }) {
    const page = opts.page ?? 1;
    const pageSize = opts.pageSize ?? 20;
    const where = {
      ...(opts.sourceType ? { sourceType: opts.sourceType } : {}),
      ...(opts.courtLevel ? { courtLevel: opts.courtLevel } : {}),
      ...(opts.q ? { OR: [
        { title: { contains: opts.q, mode: 'insensitive' as const } },
        { summary: { contains: opts.q, mode: 'insensitive' as const } },
        { citation: { contains: opts.q, mode: 'insensitive' as const } },
        { section: { contains: opts.q } },
        { tags: { has: opts.q.toLowerCase() } },
      ] } : {}),
    };
    const [data, total] = await this.prisma.$transaction([
      this.prisma.kbEntry.findMany({ where, skip: (page - 1) * pageSize, take: pageSize, orderBy: { updatedAt: 'desc' } }),
      this.prisma.kbEntry.count({ where }),
    ]);
    return { data, meta: { page, pageSize, total, totalPages: Math.ceil(total / pageSize) } };
  }

  findOne(id: string) {
    return this.prisma.kbEntry.findUniqueOrThrow({ where: { id } });
  }
}
