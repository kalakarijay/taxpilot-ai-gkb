import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { createHash, randomBytes } from 'node:crypto';
import { PrismaService } from '../../common/prisma/prisma.service';
import type { AuthTokens, SessionUser } from '@taxpilot/shared';

interface JwtPayload { sub: string; orgId: string; role: string; email: string; }

/** Issues short-lived access JWTs and opaque, rotating refresh tokens (hashed at rest). */
@Injectable()
export class TokensService {
  constructor(
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
  ) {}

  private hashToken(raw: string) {
    return createHash('sha256').update(raw).digest('hex');
  }

  async issue(user: SessionUser, ctx?: { ip?: string; ua?: string }): Promise<AuthTokens> {
    const accessTtl = this.config.get<number>('jwt.accessTtl')!;
    const refreshTtl = this.config.get<number>('jwt.refreshTtl')!;

    const payload: JwtPayload = { sub: user.id, orgId: user.orgId, role: user.role, email: user.email };
    const accessToken = await this.jwt.signAsync(payload, {
      secret: this.config.get<string>('jwt.accessSecret'),
      expiresIn: accessTtl,
    });

    const raw = randomBytes(48).toString('hex');
    await this.prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: this.hashToken(raw),
        userAgent: ctx?.ua,
        ip: ctx?.ip,
        expiresAt: new Date(Date.now() + refreshTtl * 1000),
      },
    });

    return { accessToken, refreshToken: raw, expiresIn: accessTtl };
  }

  /** Verify a refresh token, rotate it (revoke old, issue new). */
  async rotate(raw: string, ctx?: { ip?: string; ua?: string }): Promise<AuthTokens> {
    const tokenHash = this.hashToken(raw);
    const record = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });
    if (!record || record.revokedAt || record.expiresAt < new Date()) {
      throw new UnauthorizedException('Invalid refresh token');
    }
    const sessionUser: SessionUser = {
      id: record.user.id, orgId: record.user.orgId, email: record.user.email,
      name: record.user.name, role: record.user.role, avatarUrl: record.user.avatarUrl,
    };
    const next = await this.issue(sessionUser, ctx);
    const newHash = this.hashToken(next.refreshToken);
    const replacement = await this.prisma.refreshToken.findUnique({ where: { tokenHash: newHash } });
    await this.prisma.refreshToken.update({
      where: { tokenHash },
      data: { revokedAt: new Date(), replacedById: replacement?.id },
    });
    return next;
  }

  async revoke(raw: string): Promise<void> {
    const tokenHash = this.hashToken(raw);
    await this.prisma.refreshToken.updateMany({ where: { tokenHash }, data: { revokedAt: new Date() } });
  }

  async revokeAllForUser(userId: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({ where: { userId, revokedAt: null }, data: { revokedAt: new Date() } });
  }
}
