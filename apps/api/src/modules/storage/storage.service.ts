import { Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { STORAGE_DRIVER, type StorageDriver, type PutObjectInput } from './storage.interface';

@Injectable()
export class StorageService {
  constructor(@Inject(STORAGE_DRIVER) private readonly driver: StorageDriver) {}

  buildKey(orgId: string, filename: string) {
    const safe = filename.replace(/[^a-zA-Z0-9._-]/g, '_');
    return `${orgId}/${new Date().getFullYear()}/${randomUUID()}-${safe}`;
  }

  put(input: PutObjectInput) { return this.driver.put(input); }
  get(key: string) { return this.driver.get(key); }
  signedUrl(key: string, ttl?: number) { return this.driver.getSignedUrl(key, ttl); }
  delete(key: string) { return this.driver.delete(key); }
}
