import { Body, Controller, Get, Param, Post, Query, Res } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import type { Response } from 'express';
import { FilesService } from './files.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';

@ApiTags('files')
@ApiBearerAuth()
@Controller('files')
export class FilesController {
  constructor(private readonly files: FilesService) {}

  @Get('folders')
  folders(@CurrentUser('orgId') orgId: string, @Query('parentId') parentId?: string) {
    return this.files.listFolders(orgId, parentId);
  }

  @Post('folders')
  createFolder(@CurrentUser('orgId') orgId: string, @Body() body: { name: string; parentId?: string }) {
    return this.files.createFolder(orgId, body.name, body.parentId);
  }

  @Get('documents')
  documents(@CurrentUser('orgId') orgId: string, @Query('folderId') folderId?: string, @Query('noticeId') noticeId?: string) {
    return this.files.listDocuments(orgId, { folderId, noticeId });
  }

  @Get(':id/signed-url')
  signed(@CurrentUser('orgId') orgId: string, @Param('id') id: string) {
    return this.files.signedUrl(orgId, id);
  }

  // Local-storage stream route (S3 uses signed URLs instead).
  @Get('raw/:key')
  async raw(@CurrentUser('orgId') orgId: string, @Param('key') key: string, @Res() res: Response) {
    const { buffer, doc } = await this.files.raw(orgId, decodeURIComponent(key));
    res.setHeader('Content-Type', doc.mimeType);
    res.setHeader('Content-Disposition', `inline; filename="${doc.name}"`);
    res.send(buffer);
  }
}
