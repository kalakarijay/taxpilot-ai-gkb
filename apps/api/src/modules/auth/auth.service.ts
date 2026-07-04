import { Injectable, ConflictException, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { PasswordService } from './password.service';
import { TokensService } from './tokens.service';
import { Role, UserStatus } from '@taxpilot/database';
import type { SignupInput, LoginInput, SessionUser, AuthTokens } from '@taxpilot/shared';

function slugify(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'firm';
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly passwords: PasswordService,
    private readonly tokens: TokensService,
  ) {}

  /** Create a new firm (organization) + its first ADMIN user. */
  async signup(input: SignupInput, ctx?: { ip?: string; ua?: string }): Promise<{ user: SessionUser; tokens: AuthTokens }> {
    const existing = await this.prisma.user.findFirst({ where: { email: input.email } });
    if (existing) throw new ConflictException('An account with this email already exists');

    let slug = slugify(input.orgName);
    if (await this.prisma.organization.findUnique({ where: { slug } })) {
      slug = `${slug}-${Math.random().toString(36).slice(2, 6)}`;
    }

    const passwordHash = await this.passwords.hash(input.password);
    const org = await this.prisma.organization.create({
      data: {
        name: input.orgName, slug,
        users: { create: { email: input.email, name: input.name, passwordHash, role: Role.ADMIN, status: UserStatus.ACTIVE, emailVerified: false } },
      },
      include: { users: true },
    });
    const user = org.users[0];
    const sessionUser = this.toSession(user);
    const tokens = await this.tokens.issue(sessionUser, ctx);
    await this.prisma.auditLog.create({ data: { orgId: org.id, actorId: user.id, action: 'auth.signup', ip: ctx?.ip } });
    return { user: sessionUser, tokens };
  }

  async validateCredentials(input: LoginInput): Promise<SessionUser> {
    const user = await this.prisma.user.findFirst({ where: { email: input.email } });
    if (!user || user.status === UserStatus.SUSPENDED) throw new UnauthorizedException('Invalid credentials');
    const ok = await this.passwords.verify(input.password, user.passwordHash);
    if (!ok) throw new UnauthorizedException('Invalid credentials');
    await this.prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
    return this.toSession(user);
  }

  async login(input: LoginInput, ctx?: { ip?: string; ua?: string }): Promise<{ user: SessionUser; tokens: AuthTokens }> {
    const user = await this.validateCredentials(input);
    const tokens = await this.tokens.issue(user, ctx);
    await this.prisma.auditLog.create({ data: { orgId: user.orgId, actorId: user.id, action: 'auth.login', ip: ctx?.ip } });
    return { user, tokens };
  }

  /** Find-or-create a user from a verified Google profile, scoping to a firm by email domain fallback. */
  async loginWithGoogle(profile: { googleId: string; email: string; name: string; avatarUrl?: string }, ctx?: { ip?: string; ua?: string }) {
    let user = await this.prisma.user.findFirst({ where: { OR: [{ googleId: profile.googleId }, { email: profile.email }] } });
    if (!user) {
      const org = await this.prisma.organization.create({
        data: { name: `${profile.name}'s Firm`, slug: `${slugify(profile.name)}-${Math.random().toString(36).slice(2, 6)}` },
      });
      user = await this.prisma.user.create({
        data: { orgId: org.id, email: profile.email, name: profile.name, googleId: profile.googleId, avatarUrl: profile.avatarUrl, role: Role.ADMIN, status: UserStatus.ACTIVE, emailVerified: true },
      });
    } else if (!user.googleId) {
      user = await this.prisma.user.update({ where: { id: user.id }, data: { googleId: profile.googleId, emailVerified: true } });
    }
    const sessionUser = this.toSession(user);
    const tokens = await this.tokens.issue(sessionUser, ctx);
    return { user: sessionUser, tokens };
  }

  async me(userId: string): Promise<SessionUser> {
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } });
    return this.toSession(user);
  }

  private toSession(u: { id: string; orgId: string; email: string; name: string; role: Role; avatarUrl: string | null }): SessionUser {
    return { id: u.id, orgId: u.orgId, email: u.email, name: u.name, role: u.role, avatarUrl: u.avatarUrl };
  }
}
