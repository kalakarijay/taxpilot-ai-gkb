'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Users, FileText, CalendarClock, BookOpen, FolderTree, CreditCard, UsersRound, Shield, Sparkles } from 'lucide-react';
import { Logo } from '@/components/marketing/logo';
import { cn } from '@/lib/utils';
import { useAuth } from '@/lib/auth';
import { ROLE_META } from '@taxpilot/shared';

const nav = [
  { href: '/app', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: '/app/clients', label: 'Clients', icon: Users },
  { href: '/app/notices', label: 'Notices', icon: FileText },
  { href: '/app/deadlines', label: 'Deadlines', icon: CalendarClock },
  { href: '/app/knowledge-base', label: 'Knowledge base', icon: BookOpen },
  { href: '/app/files', label: 'Files', icon: FolderTree },
  { href: '/app/billing', label: 'Billing', icon: CreditCard },
  { href: '/app/team', label: 'Team', icon: UsersRound },
  { href: '/app/admin', label: 'Admin', icon: Shield, adminOnly: true },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-card/40 lg:flex">
      <div className="px-6 py-5"><Logo /></div>
      <nav className="flex-1 space-y-1 px-3">
        {nav.filter((n) => !n.adminOnly || isAdmin).map((n) => {
          const active = n.exact ? pathname === n.href : pathname.startsWith(n.href);
          return (
            <Link key={n.href} href={n.href}
              className={cn('flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                active ? 'bg-primary text-primary-foreground shadow-sm shadow-primary/20' : 'text-muted-foreground hover:bg-muted hover:text-foreground')}>
              <n.icon className="h-[18px] w-[18px]" />{n.label}
            </Link>
          );
        })}
      </nav>
      <div className="m-3 rounded-xl border border-border bg-gradient-to-br from-primary/10 to-accent/10 p-4">
        <div className="flex items-center gap-2 text-sm font-semibold"><Sparkles className="h-4 w-4 text-primary" /> AI credits</div>
        <p className="mt-1 text-xs text-muted-foreground">372 of 500 remaining</p>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: '74%' }} /></div>
      </div>
      {user && (
        <div className="border-t border-border px-4 py-3 text-xs">
          <p className="font-medium text-foreground">{user.name || 'Demo User'}</p>
          <p className="text-muted-foreground">{ROLE_META[user.role]?.label} · {user.email}</p>
        </div>
      )}
    </aside>
  );
}
