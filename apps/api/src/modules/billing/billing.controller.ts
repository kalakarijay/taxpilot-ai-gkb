import { Body, Controller, Get, Post, Req } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { BillingService } from './billing.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { Role } from '@taxpilot/shared';

@ApiTags('billing')
@ApiBearerAuth()
@Controller('billing')
export class BillingController {
  constructor(private readonly billing: BillingService) {}

  @Get('overview')
  overview(@CurrentUser('orgId') orgId: string) { return this.billing.overview(orgId); }

  @Post('checkout')
  @Roles(Role.ADMIN)
  checkout(@CurrentUser() user: { orgId: string; email: string }, @Body('planCode') planCode: string) {
    return this.billing.createCheckout(user.orgId, planCode, user.email);
  }

  // Stub success page hits this to activate; real providers use signed webhooks.
  @Post('activate')
  @Roles(Role.ADMIN)
  activate(@CurrentUser('orgId') orgId: string, @Body('planCode') planCode: string) {
    return this.billing.activatePlan(orgId, planCode);
  }

  @Public()
  @Post('webhook')
  async webhook(@Req() req: any) {
    // In production: verify signature via PaymentProvider.verifyWebhook then activate.
    return { received: true };
  }
}
