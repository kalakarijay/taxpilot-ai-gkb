export interface PutObjectInput {
  key: string;
  body: Buffer;
  contentType: string;
}
export interface StorageDriver {
  put(input: PutObjectInput): Promise<{ key: string; url: string }>;
  get(key: string): Promise<Buffer>;
  getSignedUrl(key: string, expiresSec?: number): Promise<string>;
  delete(key: string): Promise<void>;
}
export const STORAGE_DRIVER = Symbol('STORAGE_DRIVER');
