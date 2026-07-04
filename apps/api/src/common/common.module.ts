import { Global, Module } from '@nestjs/common';
import { AuditInterceptor } from './interceptors/audit.interceptor';

@Global()
@Module({
  providers: [AuditInterceptor],
  exports: [AuditInterceptor],
})
export class CommonModule {}
