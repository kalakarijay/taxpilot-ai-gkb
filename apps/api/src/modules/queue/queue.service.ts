import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { NOTICE_QUEUE, REMINDER_QUEUE, type NoticeJob, type ReminderJob } from './queue.constants';

@Injectable()
export class QueueService {
  constructor(
    @InjectQueue(NOTICE_QUEUE) private readonly noticeQueue: Queue,
    @InjectQueue(REMINDER_QUEUE) private readonly reminderQueue: Queue,
  ) {}

  enqueueNotice(job: NoticeJob) {
    return this.noticeQueue.add('process', job, { attempts: 3, backoff: { type: 'exponential', delay: 2000 }, removeOnComplete: 100 });
  }

  scheduleReminder(job: ReminderJob, delayMs: number) {
    return this.reminderQueue.add('fire', job, { delay: Math.max(0, delayMs), removeOnComplete: 500 });
  }
}
