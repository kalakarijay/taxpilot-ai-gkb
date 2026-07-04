import { Body, Controller, Get, Param, Put, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '@taxpilot/shared';

@ApiTags('admin')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('admin')
export class AdminController {
  constructor(private readonly admin: AdminService) {}

  @Get('stats')
  stats(@CurrentUser('orgId') orgId: string) { return this.admin.platformStats(orgId); }

  @Get('audit-logs')
  audit(@CurrentUser('orgId') orgId: string, @Query('page') page?: string) { return this.admin.auditLogs(orgId, page ? +page : 1); }

  @Get('feature-flags')
  flags(@CurrentUser('orgId') orgId: string) { return this.admin.listFeatureFlags(orgId); }

  @Put('feature-flags/:id')
  setFlag(@CurrentUser('orgId') orgId: string, @Param('id') id: string, @Body('enabled') enabled: boolean) {
    return this.admin.setFeatureFlag(orgId, id, enabled);
  }
}
