import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { STORAGE_DRIVER } from './storage.interface';
import { LocalStorageDriver } from './drivers/local.driver';
import { S3StorageDriver } from './drivers/s3.driver';
import { StorageService } from './storage.service';

@Global()
@Module({
  providers: [
    LocalStorageDriver,
    S3StorageDriver,
    {
      provide: STORAGE_DRIVER,
      inject: [ConfigService, LocalStorageDriver, S3StorageDriver],
      useFactory: (c: ConfigService, local: LocalStorageDriver, s3: S3StorageDriver) =>
        c.get('drivers.storage') === 's3' ? s3 : local,
    },
    StorageService,
  ],
  exports: [StorageService],
})
export class StorageModule {}
