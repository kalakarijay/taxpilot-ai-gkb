import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { StubEmailChannel, StubSmsChannel, StubWhatsappChannel } from './channels/stub.channels';
import { NotificationType, ReminderChannel } from '@taxpilot/database';

@Injectable()
export class NotificationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly email: StubEmailChannel,
    private readonly sms: StubSmsChannel,
    private readonly whatsapp: StubWhatsappChannel,
  ) {}

  /** Create an in-app notification row + optionally push over a channel. */
  async notify(input: { orgId: string; userId: string; type: NotificationType; title: string; body?: string; link?: string }) {
    return this.prisma.notification.create({ data: input });
  }

  async dispatch(channel: ReminderChannel, to: string, subject: string, body: string) {
    switch (channel) {
      case 'EMAIL': return this.email.send({ to, subject, body });
      case 'SMS': return this.sms.send({ to, body });
      case 'WHATSAPP': return this.whatsapp.send({ to, body });
      default: return { ok: true };
    }
  }

  listForUser(userId: string) {
    return this.prisma.notification.findMany({ where: { userId }, orderBy: { createdAt: 'desc' }, take: 50 });
  }

  async markRead(userId: string, id: string) {
    await this.prisma.notification.updateMany({ where: { id, userId }, data: { readAt: new Date() } });
    return { ok: true };
  }

  async markAllRead(userId: string) {
    await this.prisma.notification.updateMany({ where: { userId, readAt: null }, data: { readAt: new Date() } });
    return { ok: true };
  }
}
