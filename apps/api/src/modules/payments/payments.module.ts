import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PAYMENT_PROVIDER } from './payments.interface';
import { StubPaymentProvider } from './providers/stub.payment';
import { StripePaymentProvider } from './providers/stripe.payment';
import { RazorpayPaymentProvider } from './providers/razorpay.payment';

@Global()
@Module({
  providers: [
    StubPaymentProvider, StripePaymentProvider, RazorpayPaymentProvider,
    {
      provide: PAYMENT_PROVIDER,
      inject: [ConfigService, StubPaymentProvider, StripePaymentProvider, RazorpayPaymentProvider],
      useFactory: (c: ConfigService, stub: StubPaymentProvider, stripe: StripePaymentProvider, rzp: RazorpayPaymentProvider) => {
        switch (c.get('drivers.payments')) {
          case 'stripe': return stripe;
          case 'razorpay': return rzp;
          default: return stub;
        }
      },
    },
  ],
  exports: [PAYMENT_PROVIDER],
})
export class PaymentsModule {}
