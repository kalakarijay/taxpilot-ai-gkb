import {
  Body, Controller, Delete, Get, Param, Patch, Post, Query,
  UploadedFile, UseInterceptors, BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { NoticesService } from './notices.service';
import { AiService } from '../ai/ai.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import { listNoticeQuerySchema, updateNoticeSchema, analyzeNoticeSchema, type UpdateNoticeInput, type AnalyzeNoticeInput } from '@taxpilot/shared';

const ALLOWED = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/tiff'];

@ApiTags('notices')
@ApiBearerAuth()
@Controller('notices')
export class NoticesController {
  constructor(private readonly notices: NoticesService, private readonly ai: AiService) {}

  @Get()
  @ApiOperation({ summary: 'List / filter notices' })
  list(@CurrentUser('orgId') orgId: string, @Query(new ZodValidationPipe(listNoticeQuerySchema)) query: any) {
    return this.notices.list(orgId, query);
  }

  @Get(':id')
  findOne(@CurrentUser('orgId') orgId: string, @Param('id') id: string) {
    return this.notices.findOne(orgId, id);
  }

  @Post('upload')
  @ApiOperation({ summary: 'Upload a notice PDF/image → OCR + parse → create notice' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 25 * 1024 * 1024 } }))
  async upload(
    @CurrentUser() user: { orgId: string; id: string },
    @UploadedFile() file: Express.Multer.File,
    @Body('clientId') clientId: string,
  ) {
    if (!file) throw new BadRequestException('No file uploaded');
    if (!ALLOWED.includes(file.mimetype)) throw new BadRequestException('Unsupported file type');
    if (!clientId) throw new BadRequestException('clientId is required');
    return this.notices.ingest(user.orgId, user.id, { clientId, file });
  }

  @Patch(':id')
  update(@CurrentUser('orgId') orgId: string, @Param('id') id: string, @Body(new ZodValidationPipe(updateNoticeSchema)) body: UpdateNoticeInput) {
    return this.notices.update(orgId, id, body);
  }

  @Delete(':id')
  remove(@CurrentUser('orgId') orgId: string, @Param('id') id: string) {
    return this.notices.remove(orgId, id);
  }

  // ---- AI ----
  @Get(':id/analyses')
  @ApiOperation({ summary: 'List AI analyses for a notice' })
  analyses(@CurrentUser('orgId') orgId: string, @Param('id') id: string) {
    return this.ai.listForNotice(orgId, id);
  }

  @Post(':id/analyze')
  @ApiOperation({ summary: 'Run one or more AI analyses on a notice' })
  analyze(@CurrentUser('orgId') orgId: string, @Param('id') id: string, @Body(new ZodValidationPipe(analyzeNoticeSchema)) body: AnalyzeNoticeInput) {
    return this.ai.analyzeMany(orgId, id, body.types, { grounds: body.grounds });
  }
}
