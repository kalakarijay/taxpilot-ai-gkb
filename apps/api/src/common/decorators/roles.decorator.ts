import { SetMetadata } from '@nestjs/common';
import { Role } from '@taxpilot/shared';
export const ROLES_KEY = 'roles';
/** Restricts a route to one or more roles. */
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
