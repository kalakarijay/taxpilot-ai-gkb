import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { PAYMENT_PROVIDER, type PaymentProviderAdapter } from '../payments/payments.interface';
import { BillingProvider, SubscriptionStatus } from '@taxpilot/database';

@Injectable()
export class BillingService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(PAYMENT_PROVIDER) private readonly payments: PaymentProviderAdapter,
  ) {}

  async overview(orgId: string) {
    const [subscription, invoices, lastCredit, plans] = await this.prisma.$transaction([
      this.prisma.subscription.findUnique({ where: { orgId }, include: { plan: true } }),
      this.prisma.invoice.findMany({ where: { orgId }, orderBy: { issuedAt: 'desc' }, take: 24 }),
      this.prisma.creditTxn.findFirst({ where: { orgId }, orderBy: { createdAt: 'desc' } }),
      this.prisma.plan.findMany({ where: { isActive: true }, orderBy: { priceCentsInr: 'asc' } }),
    ]);
    return { subscription, invoices, creditBalance: lastCredit?.balance ?? 0, plans };
  }

  async createCheckout(orgId: string, planCode: string, email: string) {
    const plan = await this.prisma.plan.findUnique({ where: { code: planCode } });
    if (!plan) throw new NotFoundException('Plan not found');
    return this.payments.createCheckout({ orgId, planCode, amountCents: plan.priceCentsInr, currency: 'INR', email });
  }

  /** Called by the payment webhook (or stub success page) to activate a plan. */
  async activatePlan(orgId: string, planCode: string) {
    const plan = await this.prisma.plan.findUniqueOrThrow({ where: { code: planCode } });
    const sub = await this.prisma.subscription.upsert({
      where: { orgId },
      update: { planId: plan.id, status: SubscriptionStatus.ACTIVE, currentPeriodEnd: new Date(Date.now() + 30 * 864e5) },
      create: { orgId, planId: plan.id, status: SubscriptionStatus.ACTIVE, provider: BillingProvider.STUB, currentPeriodEnd: new Date(Date.now() + 30 * 864e5) },
    });
    const last = await this.prisma.creditTxn.findFirst({ where: { orgId }, orderBy: { createdAt: 'desc' } });
    await this.prisma.creditTxn.create({
      data: { orgId, type: 'GRANT', amount: plan.aiCreditsMonth, balance: (last?.balance ?? 0) + plan.aiCreditsMonth, reason: `${plan.name} plan grant` },
    });
    const count = await this.prisma.invoice.count({ where: { orgId } });
    await this.prisma.invoice.create({
      data: { orgId, number: `INV-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`, status: 'PAID', amountCents: plan.priceCentsInr, currency: 'INR', paidAt: new Date() },
    });
    return sub;
  }
}
