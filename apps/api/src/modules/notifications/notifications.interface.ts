export interface OutboundMessage { to: string; subject?: string; body: string; }
export interface NotificationChannelAdapter {
  readonly channel: 'EMAIL' | 'SMS' | 'WHATSAPP';
  send(msg: OutboundMessage): Promise<{ ok: boolean; id?: string }>;
}
