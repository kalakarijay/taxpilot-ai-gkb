import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { PasswordService } from '../auth/password.service';
import { Role, UserStatus } from '@taxpilot/database';
import { ROLE_META } from '@taxpilot/shared';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService, private readonly passwords: PasswordService) {}

  list(orgId: string) {
    return this.prisma.user.findMany({
      where: { orgId }, orderBy: { createdAt: 'asc' },
      select: { id: true, name: true, email: true, role: true, status: true, avatarUrl: true, lastLoginAt: true, createdAt: true },
    });
  }

  /** Invite a teammate. An admin may not grant a role higher than their own. */
  async invite(orgId: string, actorRole: Role, input: { name: string; email: string; role: Role }) {
    if (ROLE_META[input.role].rank > ROLE_META[actorRole].rank) {
      throw new ForbiddenException('Cannot assign a role higher than your own');
    }
    const exists = await this.prisma.user.findFirst({ where: { orgId, email: input.email } });
    if (exists) throw new ForbiddenException('User already in organization');
    const tempHash = await this.passwords.hash('ChangeMe123!'); // real flow emails a set-password link
    return this.prisma.user.create({
      data: { orgId, name: input.name, email: input.email, role: input.role, status: UserStatus.INVITED, passwordHash: tempHash },
      select: { id: true, name: true, email: true, role: true, status: true },
    });
  }

  async updateRole(orgId: string, actorRole: Role, id: string, role: Role) {
    if (ROLE_META[role].rank > ROLE_META[actorRole].rank) throw new ForbiddenException('Cannot elevate above your role');
    const user = await this.prisma.user.findFirst({ where: { id, orgId } });
    if (!user) throw new NotFoundException('User not found');
    return this.prisma.user.update({ where: { id }, data: { role }, select: { id: true, role: true } });
  }

  async setStatus(orgId: string, id: string, status: UserStatus) {
    const user = await this.prisma.user.findFirst({ where: { id, orgId } });
    if (!user) throw new NotFoundException('User not found');
    return this.prisma.user.update({ where: { id }, data: { status }, select: { id: true, status: true } });
  }
}
