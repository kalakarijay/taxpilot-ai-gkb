import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role, ROLE_META } from '@taxpilot/shared';
import { ROLES_KEY } from '../decorators/roles.decorator';

/** Role gate. A user passes if their role rank >= the lowest required role rank. */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!required || required.length === 0) return true;

    const { user } = context.switchToHttp().getRequest();
    if (!user) throw new ForbiddenException('Not authenticated');

    const minRank = Math.min(...required.map((r) => ROLE_META[r].rank));
    if (ROLE_META[user.role as Role].rank >= minRank) return true;
    throw new ForbiddenException('Insufficient role');
  }
}
