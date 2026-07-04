import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { NOTICE_QUEUE, type NoticeJob } from './queue.constants';
import { AiService } from '../ai/ai.service';

/** Runs OCR follow-ups + auto AI (summary+risk) after a notice is ingested. */
@Processor(NOTICE_QUEUE)
export class NoticeProcessor extends WorkerHost {
  private readonly logger = new Logger('NoticeProcessor');
  constructor(private readonly ai: AiService) { super(); }

  async process(job: Job<NoticeJob>): Promise<void> {
    const { noticeId, orgId, autoAnalyze } = job.data;
    this.logger.log(`Processing notice ${noticeId}`);
    if (autoAnalyze) {
      await this.ai.analyzeMany(orgId, noticeId, ['SUMMARY', 'RISK']);
    }
  }
}
