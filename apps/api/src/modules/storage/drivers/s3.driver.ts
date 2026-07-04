import { Injectable, Logger } from '@nestjs/common';
import type { StorageDriver, PutObjectInput } from '../storage.interface';

/**
 * S3-compatible driver (AWS S3 / MinIO / R2). Implemented against the AWS SDK
 * contract; the SDK import is done lazily so the app runs without the dependency
 * installed when STORAGE_DRIVER=local. Swap `loadClient()` to wire real creds.
 */
@Injectable()
export class S3StorageDriver implements StorageDriver {
  private readonly logger = new Logger('S3Storage');
  private bucket = process.env.S3_BUCKET ?? 'taxpilot-uploads';

  private async loadClient() {
    // Lazy require keeps @aws-sdk optional. Install @aws-sdk/client-s3 in prod.
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { S3Client } = await import('@aws-sdk/client-s3').catch(() => {
      throw new Error('Install @aws-sdk/client-s3 to use STORAGE_DRIVER=s3');
    });
    return new S3Client({
      region: process.env.S3_REGION,
      endpoint: process.env.S3_ENDPOINT || undefined,
      forcePathStyle: process.env.S3_FORCE_PATH_STYLE === 'true',
      credentials: { accessKeyId: process.env.S3_ACCESS_KEY!, secretAccessKey: process.env.S3_SECRET_KEY! },
    });
  }

  async put({ key, body, contentType }: PutObjectInput) {
    const client = await this.loadClient();
    const { PutObjectCommand } = await import('@aws-sdk/client-s3');
    await client.send(new PutObjectCommand({ Bucket: this.bucket, Key: key, Body: body, ContentType: contentType }));
    return { key, url: await this.getSignedUrl(key) };
  }

  async get(key: string): Promise<Buffer> {
    const client = await this.loadClient();
    const { GetObjectCommand } = await import('@aws-sdk/client-s3');
    const res: any = await client.send(new GetObjectCommand({ Bucket: this.bucket, Key: key }));
    const chunks: Buffer[] = [];
    for await (const chunk of res.Body) chunks.push(Buffer.from(chunk));
    return Buffer.concat(chunks);
  }

  async getSignedUrl(key: string, expiresSec = 900): Promise<string> {
    const client = await this.loadClient();
    const { GetObjectCommand } = await import('@aws-sdk/client-s3');
    const { getSignedUrl } = await import('@aws-sdk/s3-request-presigner');
    return getSignedUrl(client as any, new GetObjectCommand({ Bucket: this.bucket, Key: key }) as any, { expiresIn: expiresSec });
  }

  async delete(key: string): Promise<void> {
    const client = await this.loadClient();
    const { DeleteObjectCommand } = await import('@aws-sdk/client-s3');
    await client.send(new DeleteObjectCommand({ Bucket: this.bucket, Key: key }));
  }
}
