import { NestFactory, Reflector } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/http-exception.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { RolesGuard } from './common/guards/roles.guard';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: false });
  const logger = new Logger('Bootstrap');

  const corsOrigins = (process.env.CORS_ORIGINS ?? 'http://localhost:3000').split(',');

  app.setGlobalPrefix('api/v1');
  app.use(helmet({ crossOriginResourcePolicy: false }));
  app.use(cookieParser());
  app.enableCors({ origin: corsOrigins, credentials: true });

  // Global auth + RBAC (routes opt out with @Public()).
  const reflector = app.get(Reflector);
  app.useGlobalGuards(new JwtAuthGuard(reflector), new RolesGuard(reflector));
  app.useGlobalFilters(new AllExceptionsFilter());
  app.useGlobalInterceptors(new TransformInterceptor());
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  // OpenAPI docs at /api/v1/docs
  const swagger = new DocumentBuilder()
    .setTitle('TaxPilot AI API')
    .setDescription('AI-powered GST notice management platform — REST API')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const doc = SwaggerModule.createDocument(app, swagger);
  SwaggerModule.setup('api/v1/docs', app, doc);

  const port = parseInt(process.env.PORT ?? process.env.API_PORT ?? '4000', 10);
  await app.listen(port);
  logger.log(`TaxPilot API ready on http://localhost:${port}/api/v1 (docs at /api/v1/docs)`);
}
bootstrap();
