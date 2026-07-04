import { Global, Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { ConfigService } from '@nestjs/config';
import { NOTICE_QUEUE, REMINDER_QUEUE } from './queue.constants';
import { QueueService } from './queue.service';

/**
 * Registers BullMQ queues backed by Redis. Producers inject QueueService.
 * The actual processors run in the separate worker process (worker.module.ts).
 */
@Global()
@Module({
  imports: [
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (c: ConfigService) => {
        const url = new URL(c.get<string>('redisUrl') ?? 'redis://localhost:6379');
        return { connection: { host: url.hostname, port: Number(url.port || 6379) } };
      },
    }),
    BullModule.registerQueue({ name: NOTICE_QUEUE }, { name: REMINDER_QUEUE }),
  ],
  providers: [QueueService],
  exports: [QueueService, BullModule],
})
export class QueueModule {}
