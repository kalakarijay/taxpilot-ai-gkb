import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { StorageService } from '../storage/storage.service';
import { OcrService } from '../ocr/ocr.service';
import { NotificationsService } from '../notifications/notifications.service';
import { AiService } from '../ai/ai.service';
import { NoticeStatus, Priority, FileKind, NotificationType, OcrEngine, DeadlineType } from '@taxpilot/database';
import type { ListNoticeQuery, UpdateNoticeInput } from '@taxpilot/shared';

@Injectable()
export class NoticesService {
  private readonly logger = new Logger('NoticesService');
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
    private readonly ocr: OcrService,
    private readonly notifications: NotificationsService,
    private readonly ai: AiService,
  ) {}

  async list(orgId: string, q: ListNoticeQuery) {
    const where = {
      orgId,
      ...(q.status ? { status: q.status } : {}),
      ...(q.priority ? { priority: q.priority } : {}),
      ...(q.clientId ? { clientId: q.clientId } : {}),
      ...(q.assigneeId ? { assigneeId: q.assigneeId } : {}),
      ...(q.search ? { OR: [
        { noticeNumber: { contains: q.search, mode: 'insensitive' as const } },
        { client: { businessName: { contains: q.search, mode: 'insensitive' as const } } },
      ] } : {}),
    };
    const orderBy = q.sort === 'priority' ? { priority: q.order } : { [q.sort]: q.order };
    const [data, total] = await this.prisma.$transaction([
      this.prisma.notice.findMany({
        where, orderBy, skip: (q.page - 1) * q.pageSize, take: q.pageSize,
        include: {
          client: { select: { id: true, businessName: true, gstin: true } },
          assignee: { select: { id: true, name: true, avatarUrl: true } },
          tags: { include: { tag: true } },
          _count: { select: { analyses: true, documents: true, comments: true } },
        },
      }),
      this.prisma.notice.count({ where }),
    ]);
    return { data, meta: { page: q.page, pageSize: q.pageSize, total, totalPages: Math.ceil(total / q.pageSize) } };
  }

  async findOne(orgId: string, id: string) {
    const notice = await this.prisma.notice.findFirst({
      where: { id, orgId },
      include: {
        client: true, assignee: true, createdBy: { select: { id: true, name: true } },
        analyses: { orderBy: { createdAt: 'desc' } },
        documents: true, deadlines: true, tags: { include: { tag: true } },
        comments: { include: { author: { select: { id: true, name: true, avatarUrl: true } } }, orderBy: { createdAt: 'asc' } },
      },
    });
    if (!notice) throw new NotFoundException('Notice not found');
    return notice;
  }

  /**
   * Ingest an uploaded notice file: store it, run OCR, parse structured fields,
   * create the Notice + source Document + reply Deadline, then kick off AI
   * SUMMARY + RISK in the background so the notice is analysed by the time the
   * practitioner opens it.
   */
  async ingest(orgId: string, userId: string, input: { clientId: string; file: { buffer: Buffer; originalname: string; mimetype: string; size: number } }) {
    const client = await this.prisma.client.findFirst({ where: { id: input.clientId, orgId } });
    if (!client) throw new NotFoundException('Client not found');

    const key = this.storage.buildKey(orgId, input.file.originalname);
    await this.storage.put({ key, body: input.file.buffer, contentType: input.file.mimetype });

    const ocr = await this.ocr.extract(input.file.buffer, input.file.mimetype);
    const parsed = this.ocr.parse(ocr.text);

    // Priority heuristic: urgency from the reply window, weight from the amount.
    const daysLeft = parsed.dueDate ? Math.ceil((parsed.dueDate.getTime() - Date.now()) / 864e5) : null;
    const priority =
      (daysLeft !== null && daysLeft <= 7) ? Priority.URGENT :
      (daysLeft !== null && daysLeft <= 15) || (parsed.demandAmount ?? 0) >= 1_000_000 ? Priority.HIGH :
      Priority.MEDIUM;

    const engineEnum = ocr.engine === 'stub' ? OcrEngine.STUB : OcrEngine.TESSERACT;

    const notice = await this.prisma.notice.create({
      data: {
        orgId, clientId: client.id, createdById: userId,
        noticeType: parsed.noticeType, noticeNumber: parsed.noticeNumber,
        gstin: parsed.gstin ?? client.gstin, taxPeriod: parsed.taxPeriod,
        demandAmount: parsed.demandAmount ?? undefined, officerName: parsed.officerName,
        issuedDate: parsed.issuedDate, dueDate: parsed.dueDate,
        status: NoticeStatus.PARSED, priority,
        ocrEngine: engineEnum, ocrText: ocr.text, ocrConfidence: ocr.confidence,
        documents: {
          create: {
            orgId, uploadedById: userId, kind: FileKind.NOTICE_SOURCE, name: input.file.originalname,
            mimeType: input.file.mimetype, sizeBytes: input.file.size, storageKey: key,
          },
        },
      },
      include: { client: true, documents: true },
    });

    // Auto-create the reply deadline so it lands on the deadlines board.
    if (parsed.dueDate) {
      await this.prisma.deadline.create({
        data: {
          orgId, noticeId: notice.id, clientId: client.id,
          title: `Reply to ${parsed.noticeType.replace('_', '-')} — ${client.businessName}`,
          type: DeadlineType.NOTICE_REPLY, dueAt: parsed.dueDate,
        },
      }).catch((err) => this.logger.warn(`Deadline auto-create failed: ${err.message}`));
    }

    // Fire-and-forget auto-analysis (SUMMARY + RISK). Never blocks the upload
    // response; failures (e.g. missing AI key) leave the notice at PARSED for
    // manual analysis from the UI.
    if (ocr.confidence > 0.2) {
      void this.ai.analyzeMany(orgId, notice.id, ['SUMMARY', 'RISK'])
        .then(() => this.prisma.notice.update({ where: { id: notice.id }, data: { status: NoticeStatus.UNDER_REVIEW } }))
        .catch((err) => this.logger.warn(`Auto-analysis failed for notice ${notice.id}: ${err.message}`));
    }

    return notice;
  }

  async update(orgId: string, id: string, input: UpdateNoticeInput) {
    const existing = await this.findOne(orgId, id);
    const data: Record<string, unknown> = { ...input };
    if (input.issuedDate) data.issuedDate = new Date(input.issuedDate);
    if (input.dueDate) data.dueDate = new Date(input.dueDate);

    const notice = await this.prisma.notice.update({ where: { id }, data });

    if (input.assigneeId && input.assigneeId !== existing.assigneeId) {
      await this.notifications.notify({
        orgId, userId: input.assigneeId, type: NotificationType.NOTICE_ASSIGNED,
        title: 'A notice was assigned to you', body: existing.client.businessName, link: `/app/notices/${id}`,
      });
    }
    return notice;
  }

  async remove(orgId: string, id: string) {
    await this.findOne(orgId, id);
    await this.prisma.notice.delete({ where: { id } });
    return { ok: true };
  }
}
