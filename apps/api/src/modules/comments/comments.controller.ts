import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { CommentsService } from './comments.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('comments')
@ApiBearerAuth()
@Controller('notices/:noticeId/comments')
export class CommentsController {
  constructor(private readonly comments: CommentsService) {}

  @Get()
  list(@CurrentUser('orgId') orgId: string, @Param('noticeId') noticeId: string) {
    return this.comments.list(orgId, noticeId);
  }

  @Post()
  create(@CurrentUser() user: { orgId: string; id: string }, @Param('noticeId') noticeId: string, @Body() body: { body: string; mentionIds?: string[] }) {
    return this.comments.create(user.orgId, user.id, noticeId, body.body, body.mentionIds ?? []);
  }
}
