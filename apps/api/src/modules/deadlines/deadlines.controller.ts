import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { DeadlinesService } from './deadlines.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('deadlines')
@ApiBearerAuth()
@Controller('deadlines')
export class DeadlinesController {
  constructor(private readonly deadlines: DeadlinesService) {}

  @Get()
  list(@CurrentUser('orgId') orgId: string, @Query('from') from?: string, @Query('to') to?: string, @Query('status') status?: any) {
    return this.deadlines.list(orgId, { from, to, status });
  }

  @Post()
  create(@CurrentUser('orgId') orgId: string, @Body() body: any) {
    return this.deadlines.create(orgId, body);
  }

  @Patch(':id/complete')
  complete(@CurrentUser('orgId') orgId: string, @Param('id') id: string) {
    return this.deadlines.complete(orgId, id);
  }

  @Delete(':id')
  remove(@CurrentUser('orgId') orgId: string, @Param('id') id: string) {
    return this.deadlines.remove(orgId, id);
  }
}
