import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { REMINDER_QUEUE, type ReminderJob } from './queue.constants';
import { PrismaService } from '../../common/prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';

@Processor(REMINDER_QUEUE)
export class ReminderProcessor extends WorkerHost {
  private readonly logger = new Logger('ReminderProcessor');
  constructor(private readonly prisma: PrismaService, private readonly notifications: NotificationsService) { super(); }

  async process(job: Job<ReminderJob>): Promise<void> {
    const reminder = await this.prisma.reminder.findUnique({ where: { id: job.data.reminderId }, include: { deadline: { include: { client: true } } } });
    if (!reminder || reminder.sentAt) return;
    const to = reminder.deadline.client?.email ?? 'firm@example.in';
    await this.notifications.dispatch(reminder.channel, to, `Reminder: ${reminder.deadline.title}`, `Due ${reminder.deadline.dueAt.toDateString()}`);
    await this.prisma.reminder.update({ where: { id: reminder.id }, data: { sentAt: new Date() } });
    this.logger.log(`Fired reminder ${reminder.id}`);
  }
}
