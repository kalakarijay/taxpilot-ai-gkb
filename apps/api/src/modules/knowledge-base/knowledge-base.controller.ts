import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { KnowledgeBaseService } from './knowledge-base.service';

@ApiTags('knowledge-base')
@ApiBearerAuth()
@Controller('knowledge-base')
export class KnowledgeBaseController {
  constructor(private readonly kb: KnowledgeBaseService) {}

  @Get()
  search(@Query('q') q?: string, @Query('sourceType') sourceType?: any, @Query('courtLevel') courtLevel?: any, @Query('page') page?: string) {
    return this.kb.search({ q, sourceType, courtLevel, page: page ? +page : undefined });
  }

  @Get(':id')
  findOne(@Param('id') id: string) { return this.kb.findOne(id); }
}
