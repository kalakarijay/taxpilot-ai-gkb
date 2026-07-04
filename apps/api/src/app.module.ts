import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import configuration from './config/configuration';

import { PrismaModule } from './common/prisma/prisma.module';
import { CommonModule } from './common/common.module';
import { AuditInterceptor } from './common/interceptors/audit.interceptor';

// Providers
import { StorageModule } from './modules/storage/storage.module';
import { OcrModule } from './modules/ocr/ocr.module';
import { AiModule } from './modules/ai/ai.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { QueueModule } from './modules/queue/queue.module';

// Features
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { ClientsModule } from './modules/clients/clients.module';
import { NoticesModule } from './modules/notices/notices.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { DeadlinesModule } from './modules/deadlines/deadlines.module';
import { KnowledgeBaseModule } from './modules/knowledge-base/knowledge-base.module';
import { BillingModule } from './modules/billing/billing.module';
import { AdminModule } from './modules/admin/admin.module';
import { FilesModule } from './modules/files/files.module';
import { CommentsModule } from './modules/comments/comments.module';
import { HealthController } from './health/health.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [configuration] }),
    // Global rate limiting: 120 requests / minute / IP.
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 120 }]),

    PrismaModule,
    CommonModule,

    // Provider layer (global)
    StorageModule,
    OcrModule,
    AiModule,
    PaymentsModule,
    NotificationsModule,
    QueueModule,

    // Feature layer
    AuthModule,
    UsersModule,
    ClientsModule,
    NoticesModule,
    DashboardModule,
    DeadlinesModule,
    KnowledgeBaseModule,
    BillingModule,
    AdminModule,
    FilesModule,
    CommentsModule,
  ],
  controllers: [HealthController],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_INTERCEPTOR, useClass: AuditInterceptor },
  ],
})
export class AppModule {}
