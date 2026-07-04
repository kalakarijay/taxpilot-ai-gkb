import Link from 'next/link';
import { cn } from '@/lib/utils';

/** Original wordmark: a stylised compass/pilot mark + "TaxPilot AI". */
export function Logo({ className, href = '/' }: { className?: string; href?: string }) {
  return (
    <Link href={href} className={cn('inline-flex items-center gap-2.5 font-display text-lg font-bold', className)}>
      <span className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary via-accent to-secondary text-white shadow-lg shadow-primary/30">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2 4.5 20l7.5-4 7.5 4z" />
        </svg>
      </span>
      <span>TaxPilot<span className="gradient-text"> AI</span></span>
    </Link>
  );
}
