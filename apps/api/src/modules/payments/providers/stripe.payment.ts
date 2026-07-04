import { Injectable } from '@nestjs/common';
import type { PaymentProviderAdapter, CheckoutSession } from '../payments.interface';

/** Stripe adapter (SDK lazy-loaded; enable with PAYMENTS_DRIVER=stripe). */
@Injectable()
export class StripePaymentProvider implements PaymentProviderAdapter {
  readonly name = 'stripe';
  async createCheckout(input: { planCode: string; amountCents: number; currency: string; email: string; orgId: string }): Promise<CheckoutSession> {
    const { default: Stripe } = await import('stripe').catch(() => { throw new Error('Install `stripe`'); });
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      customer_email: input.email,
      line_items: [{ price_data: { currency: input.currency.toLowerCase(), unit_amount: input.amountCents, recurring: { interval: 'month' }, product_data: { name: `TaxPilot ${input.planCode}` } }, quantity: 1 }],
      metadata: { orgId: input.orgId, planCode: input.planCode },
      success_url: `${process.env.APP_URL}/app/billing?status=success`,
      cancel_url: `${process.env.APP_URL}/app/billing?status=cancel`,
    });
    return { id: session.id, url: session.url!, provider: this.name };
  }
  async verifyWebhook(payload: Buffer, signature: string) {
    const { default: Stripe } = await import('stripe');
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
    const event = stripe.webhooks.constructEvent(payload, signature, process.env.STRIPE_WEBHOOK_SECRET!);
    return { type: event.type, data: event.data.object as Record<string, unknown> };
  }
}
