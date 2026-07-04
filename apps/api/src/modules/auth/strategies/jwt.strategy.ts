import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import type { SessionUser } from '@taxpilot/shared';
import { Role } from '@taxpilot/shared';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(config: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req) => req?.cookies?.access_token ?? null,
        ExtractJwt.fromAuthHeaderAsBearerToken(),
      ]),
      ignoreExpiration: false,
      secretOrKey: config.get<string>('jwt.accessSecret')!,
    });
  }

  /** Return value is attached to request.user. */
  async validate(payload: { sub: string; orgId: string; role: Role; email: string }): Promise<SessionUser> {
    return { id: payload.sub, orgId: payload.orgId, role: payload.role, email: payload.email, name: '' };
  }
}
