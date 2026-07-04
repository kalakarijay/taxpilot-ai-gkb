import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { PaymentProviderAdapter, CheckoutSession } from '../payments.interface';

/** Offline payments: returns a fake hosted-checkout URL and auto-"pays". */
@Injectable()
export class StubPaymentProvider implements PaymentProviderAdapter {
  readonly name = 'stub';
  async createCheckout(input: { planCode: string }): Promise<CheckoutSession> {
    const id = `cs_stub_${randomUUID().slice(0, 12)}`;
    return { id, url: `/app/billing/checkout?session=${id}&plan=${input.planCode}&demo=1`, provider: this.name };
  }
  async verifyWebhook(payload: Buffer) {
    return { type: 'checkout.completed', data: JSON.parse(payload.toString() || '{}') };
  }
}
