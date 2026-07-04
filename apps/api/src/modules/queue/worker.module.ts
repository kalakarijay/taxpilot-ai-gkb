import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import configuration from '../../config/configuration';
import { PrismaModule } from '../../common/prisma/prisma.module';
import { QueueModule } from './queue.module';
import { AiModule } from '../ai/ai.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { NoticeProcessor } from './notice.processor';
import { ReminderProcessor } from './reminder.processor';

/** Bootstrapped by worker.ts as a standalone process. */
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [configuration] }),
    PrismaModule, QueueModule, AiModule, NotificationsModule,
  ],
  providers: [NoticeProcessor, ReminderProcessor],
})
export class WorkerModule {}
