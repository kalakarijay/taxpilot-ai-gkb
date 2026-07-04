/**
 * Standalone BullMQ worker process (started separately in production via PM2).
 * Processes notice OCR/parsing/AI jobs and reminder dispatch off the request path.
 */
import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { WorkerModule } from './modules/queue/worker.module';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(WorkerModule);
  const logger = new Logger('Worker');
  logger.log('TaxPilot worker started — listening for notice + reminder jobs');
  await app.init();
}
bootstrap();
