import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { SessionUser } from '@taxpilot/shared';

/** Injects the authenticated user (populated by JwtStrategy). */
export const CurrentUser = createParamDecorator(
  (data: keyof SessionUser | undefined, ctx: ExecutionContext): SessionUser | SessionUser[keyof SessionUser] => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user as SessionUser;
    return data ? user?.[data] : user;
  },
);
