import { Injectable, Logger } from '@nestjs/common';
import type { NotificationChannelAdapter, OutboundMessage } from '../notifications.interface';

/** Logs instead of sending. Swap for SMTP/Twilio/WhatsApp Cloud API in prod. */
@Injectable()
export class StubEmailChannel implements NotificationChannelAdapter {
  readonly channel = 'EMAIL' as const;
  private log = new Logger('Email');
  async send(msg: OutboundMessage) { this.log.log(`✉️  -> ${msg.to} | ${msg.subject}`); return { ok: true, id: 'stub' }; }
}
@Injectable()
export class StubSmsChannel implements NotificationChannelAdapter {
  readonly channel = 'SMS' as const;
  private log = new Logger('SMS');
  async send(msg: OutboundMessage) { this.log.log(`📱 SMS -> ${msg.to}`); return { ok: true, id: 'stub' }; }
}
@Injectable()
export class StubWhatsappChannel implements NotificationChannelAdapter {
  readonly channel = 'WHATSAPP' as const;
  private log = new Logger('WhatsApp');
  async send(msg: OutboundMessage) { this.log.log(`🟢 WhatsApp -> ${msg.to}`); return { ok: true, id: 'stub' }; }
}
