import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '@taxpilot/shared';

@ApiTags('team')
@ApiBearerAuth()
@Controller('team')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get()
  list(@CurrentUser('orgId') orgId: string) { return this.users.list(orgId); }

  @Post('invite')
  @Roles(Role.ADMIN)
  invite(@CurrentUser() user: { orgId: string; role: Role }, @Body() body: { name: string; email: string; role: Role }) {
    return this.users.invite(user.orgId, user.role, body);
  }

  @Patch(':id/role')
  @Roles(Role.ADMIN)
  updateRole(@CurrentUser() user: { orgId: string; role: Role }, @Param('id') id: string, @Body('role') role: Role) {
    return this.users.updateRole(user.orgId, user.role, id, role);
  }

  @Patch(':id/status')
  @Roles(Role.ADMIN)
  setStatus(@CurrentUser('orgId') orgId: string, @Param('id') id: string, @Body('status') status: any) {
    return this.users.setStatus(orgId, id, status);
  }
}
