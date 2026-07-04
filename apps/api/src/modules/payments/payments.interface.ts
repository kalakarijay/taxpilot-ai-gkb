export interface CheckoutSession { id: string; url: string; provider: string; }
export interface PaymentProviderAdapter {
  readonly name: string;
  createCheckout(input: { orgId: string; planCode: string; amountCents: number; currency: string; email: string }): Promise<CheckoutSession>;
  verifyWebhook(payload: Buffer, signature: string): Promise<{ type: string; data: Record<string, unknown> }>;
}
export const PAYMENT_PROVIDER = Symbol('PAYMENT_PROVIDER');
