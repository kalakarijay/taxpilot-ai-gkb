import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { StorageService } from '../storage/storage.service';

@Injectable()
export class FilesService {
  constructor(private readonly prisma: PrismaService, private readonly storage: StorageService) {}

  listFolders(orgId: string, parentId?: string) {
    return this.prisma.folder.findMany({ where: { orgId, parentId: parentId ?? null }, orderBy: { name: 'asc' } });
  }

  createFolder(orgId: string, name: string, parentId?: string) {
    return this.prisma.folder.create({ data: { orgId, name, parentId } });
  }

  listDocuments(orgId: string, opts: { folderId?: string; noticeId?: string }) {
    return this.prisma.document.findMany({
      where: { orgId, folderId: opts.folderId ?? undefined, noticeId: opts.noticeId ?? undefined },
      orderBy: { createdAt: 'desc' },
      include: { uploadedBy: { select: { name: true } } },
    });
  }

  async raw(orgId: string, key: string) {
    const doc = await this.prisma.document.findFirst({ where: { orgId, storageKey: key } });
    if (!doc) throw new NotFoundException('File not found');
    const buffer = await this.storage.get(key);
    return { buffer, doc };
  }

  async signedUrl(orgId: string, id: string) {
    const doc = await this.prisma.document.findFirst({ where: { id, orgId } });
    if (!doc) throw new NotFoundException('File not found');
    return { url: await this.storage.signedUrl(doc.storageKey), name: doc.name, mimeType: doc.mimeType };
  }
}
