import { Injectable } from '@nestjs/common';
import { createHmac } from 'node:crypto';
import type { PaymentProviderAdapter, CheckoutSession } from '../payments.interface';

/** Razorpay adapter (SDK lazy-loaded; enable with PAYMENTS_DRIVER=razorpay). */
@Injectable()
export class RazorpayPaymentProvider implements PaymentProviderAdapter {
  readonly name = 'razorpay';
  async createCheckout(input: { planCode: string; amountCents: number; currency: string; orgId: string }): Promise<CheckoutSession> {
    const Razorpay = (await import('razorpay').catch(() => { throw new Error('Install `razorpay`'); })).default;
    const rzp = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID!, key_secret: process.env.RAZORPAY_KEY_SECRET! });
    const order = await rzp.orders.create({ amount: input.amountCents, currency: input.currency, notes: { orgId: input.orgId, planCode: input.planCode } });
    return { id: order.id, url: `/app/billing/checkout?order=${order.id}`, provider: this.name };
  }
  async verifyWebhook(payload: Buffer, signature: string) {
    const expected = createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!).update(payload).digest('hex');
    if (expected !== signature) throw new Error('Invalid Razorpay signature');
    return { type: 'payment.captured', data: JSON.parse(payload.toString()) };
  }
}
