import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('dashboard')
@ApiBearerAuth()
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboard: DashboardService) {}

  @Get('stats')
  stats(@CurrentUser('orgId') orgId: string) { return this.dashboard.stats(orgId); }

  @Get('recent-notices')
  recent(@CurrentUser('orgId') orgId: string) { return this.dashboard.recentNotices(orgId); }

  @Get('upcoming-deadlines')
  deadlines(@CurrentUser('orgId') orgId: string) { return this.dashboard.upcomingDeadlines(orgId); }
}
