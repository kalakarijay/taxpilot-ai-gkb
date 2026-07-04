import { CallHandler, ExecutionContext, Injectable, NestInterceptor, Logger } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { PrismaService } from '../prisma/prisma.service';

/** Persists write operations (POST/PATCH/PUT/DELETE) to the audit log. */
@Injectable()
export class AuditInterceptor implements NestInterceptor {
  private readonly logger = new Logger('Audit');
  constructor(private readonly prisma: PrismaService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const req = context.switchToHttp().getRequest();
    const method: string = req.method;
    const isWrite = ['POST', 'PATCH', 'PUT', 'DELETE'].includes(method);

    return next.handle().pipe(
      tap(() => {
        if (!isWrite || !req.user?.orgId) return;
        const action = `${req.route?.path ?? req.url}:${method}`.toLowerCase();
        this.prisma.auditLog
          .create({
            data: {
              orgId: req.user.orgId,
              actorId: req.user.id ?? null,
              action,
              entityType: req.baseUrl?.split('/').pop() ?? null,
              ip: req.ip,
              userAgent: req.headers['user-agent'] ?? null,
            },
          })
          .catch((e) => this.logger.warn(`audit write failed: ${e.message}`));
      }),
    );
  }
}
