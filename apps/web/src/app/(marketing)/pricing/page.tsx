import Link from 'next/link';
import type { Metadata } from 'next';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Reveal, Eyebrow } from '@/components/marketing/section';
import { PLANS } from '@taxpilot/shared';
import { formatInr } from '@/lib/utils';

export const metadata: Metadata = { title: 'Pricing', description: 'Simple per-firm pricing for TaxPilot AI. Starter, Professional and Firm plans with AI credits, team seats and exports.' };

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-7xl px-5 py-20">
      <Reveal className="mx-auto max-w-2xl text-center">
        <Eyebrow>Pricing</Eyebrow>
        <h1 className="mt-5 font-display text-4xl font-bold md:text-5xl">Priced for practices of every size</h1>
        <p className="mt-4 text-muted-foreground">One subscription for your whole firm. AI credits cover analyses and OCR. Upgrade or cancel anytime.</p>
      </Reveal>

      <div className="mx-auto mt-14 grid max-w-5xl gap-6 md:grid-cols-3">
        {PLANS.map((plan, i) => {
          const popular = 'popular' in plan && plan.popular;
          return (
            <Reveal key={plan.code} delay={i * 0.06}>
              <Card className={`relative h-full p-7 ${popular ? 'border-primary shadow-xl shadow-primary/15' : ''}`}>
                {popular && <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">Most popular</span>}
                <h3 className="font-display text-xl font-bold">{plan.name}</h3>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="font-display text-4xl font-bold">{formatInr(plan.priceInr)}</span>
                  <span className="text-sm text-muted-foreground">/ month</span>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{plan.aiCredits} AI credits · {plan.seats} seats</p>
                <Link href={`/signup?plan=${plan.code}`} className="mt-6 block">
                  <Button className="w-full" variant={popular ? 'primary' : 'outline'}>Choose {plan.name}</Button>
                </Link>
                <ul className="mt-7 space-y-3">
                  {plan.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2.5 text-sm">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" /><span>{h}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            </Reveal>
          );
        })}
      </div>

      <Reveal className="mx-auto mt-16 max-w-3xl rounded-2xl border border-border bg-card/50 p-8 text-center">
        <h3 className="font-display text-lg font-semibold">Need more seats or on-prem deployment?</h3>
        <p className="mt-2 text-sm text-muted-foreground">Enterprise plans include SSO, custom AI credit pools, a private knowledge base and a dedicated success manager.</p>
        <Link href="/contact" className="mt-5 inline-block"><Button variant="secondary">Talk to sales</Button></Link>
      </Reveal>
    </div>
  );
}
