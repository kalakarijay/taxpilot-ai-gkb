import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { NotificationType } from '@taxpilot/database';

@Injectable()
export class CommentsService {
  constructor(private readonly prisma: PrismaService, private readonly notifications: NotificationsService) {}

  async create(orgId: string, authorId: string, noticeId: string, body: string, mentionIds: string[] = []) {
    const comment = await this.prisma.comment.create({
      data: {
        orgId, noticeId, authorId, body,
        mentions: mentionIds.length ? { create: mentionIds.map((mentionedId) => ({ mentionedId })) } : undefined,
      },
      include: { author: { select: { id: true, name: true, avatarUrl: true } }, mentions: true },
    });
    for (const mentionedId of mentionIds) {
      if (mentionedId !== authorId) {
        await this.notifications.notify({ orgId, userId: mentionedId, type: NotificationType.COMMENT_MENTION, title: 'You were mentioned', body: body.slice(0, 120), link: `/app/notices/${noticeId}` });
      }
    }
    return comment;
  }

  list(orgId: string, noticeId: string) {
    return this.prisma.comment.findMany({
      where: { orgId, noticeId }, orderBy: { createdAt: 'asc' },
      include: { author: { select: { id: true, name: true, avatarUrl: true } } },
    });
  }
}
