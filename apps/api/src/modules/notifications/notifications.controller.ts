import { Controller, Get, Param, Patch } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { NotificationsService } from './notifications.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('notifications')
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly service: NotificationsService) {}

  @Get()
  list(@CurrentUser('id') userId: string) { return this.service.listForUser(userId); }

  @Patch('read-all')
  readAll(@CurrentUser('id') userId: string) { return this.service.markAllRead(userId); }

  @Patch(':id/read')
  read(@CurrentUser('id') userId: string, @Param('id') id: string) { return this.service.markRead(userId, id); }
}
