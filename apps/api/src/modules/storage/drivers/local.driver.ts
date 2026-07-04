import { Injectable, NotFoundException } from '@nestjs/common';
import { promises as fs } from 'node:fs';
import { join, dirname } from 'node:path';
import type { StorageDriver, PutObjectInput } from '../storage.interface';

/** Filesystem storage for local dev. Files under ./storage, served via API stream route. */
@Injectable()
export class LocalStorageDriver implements StorageDriver {
  private root = join(process.cwd(), 'storage');

  async put({ key, body }: PutObjectInput) {
    const path = join(this.root, key);
    await fs.mkdir(dirname(path), { recursive: true });
    await fs.writeFile(path, body);
    return { key, url: `/api/v1/files/raw/${encodeURIComponent(key)}` };
  }

  async get(key: string): Promise<Buffer> {
    try {
      return await fs.readFile(join(this.root, key));
    } catch {
      throw new NotFoundException('File not found');
    }
  }

  async getSignedUrl(key: string): Promise<string> {
    return `/api/v1/files/raw/${encodeURIComponent(key)}`;
  }

  async delete(key: string): Promise<void> {
    await fs.rm(join(this.root, key), { force: true });
  }
}
