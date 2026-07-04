import { type LucideIcon } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

export function StatCard({ label, value, icon: Icon, tone = 'primary', hint }: { label: string; value: string | number; icon: LucideIcon; tone?: string; hint?: string }) {
  const tones: Record<string, string> = { primary: 'bg-primary/12 text-primary', success: 'bg-success/12 text-success', warning: 'bg-warning/15 text-warning', danger: 'bg-danger/12 text-danger', accent: 'bg-accent/12 text-accent' };
  return (
    <Card className="card-hover p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{label}</p>
        <span className={cn('inline-flex h-9 w-9 items-center justify-center rounded-lg', tones[tone])}><Icon className="h-[18px] w-[18px]" /></span>
      </div>
      <p className="mt-3 font-display text-3xl font-bold">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </Card>
  );
}
