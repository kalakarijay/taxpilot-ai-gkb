'use client';
import { Check, Download, Sparkles, CreditCard } from 'lucide-react';
import { PageHeader } from '@/components/app/page-header';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useBilling } from '@/hooks/useData';
import { PLANS } from '@taxpilot/shared';
import { formatDate, formatInr } from '@/lib/utils';

export default function BillingPage() {
  const { data } = useBilling();
  const sub = data?.subscription;
  const used = 500 - (data?.creditBalance ?? 0);

  return (
    <div>
      <PageHeader title="Billing & usage" subtitle="Subscription, AI credits and invoices" />
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Current plan</CardTitle></CardHeader>
          <CardContent>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2"><span className="font-display text-2xl font-bold">{sub?.plan?.name}</span><Badge tone="green">{sub?.status}</Badge></div>
                <p className="mt-1 text-sm text-muted-foreground">Renews {formatDate(sub?.currentPeriodEnd)} · {formatInr((sub?.plan?.priceCentsInr ?? 0) / 100)}/mo</p>
              </div>
              <Button variant="outline">Manage plan</Button>
            </div>
            <div className="mt-6">
              <div className="mb-1.5 flex items-center justify-between text-sm"><span className="flex items-center gap-1.5"><Sparkles className="h-4 w-4 text-primary" /> AI credits</span><span className="text-muted-foreground">{used} / {sub?.plan?.aiCreditsMonth} used</span></div>
              <Progress value={(used / (sub?.plan?.aiCreditsMonth ?? 500)) * 100} />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Payment method</CardTitle></CardHeader>
          <CardContent>
            <div className="flex items-center gap-3 rounded-lg border border-border p-3">
              <CreditCard className="h-5 w-5 text-muted-foreground" />
              <div><p className="text-sm font-medium">•••• 4242</p><p className="text-xs text-muted-foreground">via Razorpay</p></div>
            </div>
            <Button variant="outline" className="mt-3 w-full">Update</Button>
          </CardContent>
        </Card>
      </div>

      <h2 className="mb-3 mt-8 font-display text-lg font-semibold">Plans</h2>
      <div className="grid gap-4 md:grid-cols-3">
        {PLANS.map((p) => {
          const current = p.name === sub?.plan?.name;
          return (
            <Card key={p.code} className={`p-6 ${current ? 'border-primary' : ''}`}>
              <div className="flex items-center justify-between"><h3 className="font-display text-lg font-bold">{p.name}</h3>{current && <Badge tone="indigo">Current</Badge>}</div>
              <p className="mt-2 font-display text-2xl font-bold">{formatInr(p.priceInr)}<span className="text-sm font-normal text-muted-foreground">/mo</span></p>
              <ul className="mt-4 space-y-2">
                {p.highlights.map((h) => <li key={h} className="flex items-start gap-2 text-sm"><Check className="mt-0.5 h-4 w-4 shrink-0 text-success" />{h}</li>)}
              </ul>
              <Button className="mt-5 w-full" variant={current ? 'outline' : 'primary'} disabled={current}>{current ? 'Current plan' : `Switch to ${p.name}`}</Button>
            </Card>
          );
        })}
      </div>

      <h2 className="mb-3 mt-8 font-display text-lg font-semibold">Invoices</h2>
      <Card className="divide-y divide-border">
        {(data?.invoices ?? []).map((inv: any) => (
          <div key={inv.id} className="flex items-center justify-between p-4">
            <div><p className="text-sm font-medium">{inv.number}</p><p className="text-xs text-muted-foreground">{formatDate(inv.issuedAt)}</p></div>
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium">{formatInr(inv.amountCents / 100)}</span>
              <Badge tone="green">{inv.status}</Badge>
              <Button size="sm" variant="ghost"><Download className="h-4 w-4" /></Button>
            </div>
          </div>
        ))}
      </Card>
    </div>
  );
}
