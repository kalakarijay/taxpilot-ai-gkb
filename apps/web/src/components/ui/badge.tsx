import { type HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

const tones: Record<string, string> = {
  slate: 'bg-muted text-muted-foreground',
  blue: 'bg-blue-500/15 text-blue-500',
  indigo: 'bg-indigo-500/15 text-indigo-500',
  violet: 'bg-violet-500/15 text-violet-500',
  amber: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
  orange: 'bg-orange-500/15 text-orange-600 dark:text-orange-400',
  red: 'bg-red-500/15 text-red-500',
  emerald: 'bg-emerald-500/15 text-emerald-500',
  green: 'bg-green-500/15 text-green-500',
  cyan: 'bg-cyan-500/15 text-cyan-500',
  gray: 'bg-gray-500/15 text-gray-500',
};

export function Badge({ tone = 'slate', className, ...props }: HTMLAttributes<HTMLSpanElement> & { tone?: string }) {
  return (
    <span
      className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium', tones[tone] ?? tones.slate, className)}
      {...props}
    />
  );
}
