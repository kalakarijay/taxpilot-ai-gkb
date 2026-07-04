import { Global, Module } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { NotificationsController } from './notifications.controller';
import { StubEmailChannel, StubSmsChannel, StubWhatsappChannel } from './channels/stub.channels';

@Global()
@Module({
  controllers: [NotificationsController],
  providers: [NotificationsService, StubEmailChannel, StubSmsChannel, StubWhatsappChannel],
  exports: [NotificationsService],
})
export class NotificationsModule {}
