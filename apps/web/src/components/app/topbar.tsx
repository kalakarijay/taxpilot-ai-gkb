'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Bell, LogOut, Plus } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Avatar } from '@/components/ui/avatar';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { useAuth } from '@/lib/auth';

export function Topbar() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [menu, setMenu] = useState(false);
  return (
    <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-border bg-background/80 px-5 py-3 backdrop-blur">
      <div className="relative hidden max-w-md flex-1 md:block">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="Search notices, clients, GSTIN…" className="pl-9" />
      </div>
      <div className="flex flex-1 items-center justify-end gap-2">
        <Button size="sm" onClick={() => router.push('/app/notices?upload=1')}><Plus className="h-4 w-4" /> Upload notice</Button>
        <button className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-card hover:bg-muted" aria-label="Notifications">
          <Bell className="h-[18px] w-[18px]" />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-danger" />
        </button>
        <ThemeToggle />
        <div className="relative">
          <button onClick={() => setMenu(!menu)} className="rounded-full ring-offset-2 ring-offset-background hover:ring-2 hover:ring-ring">
            <Avatar name={user?.name || 'Demo User'} src={user?.avatarUrl} />
          </button>
          {menu && (
            <div className="absolute right-0 mt-2 w-48 rounded-xl border border-border bg-card p-1.5 shadow-xl">
              <div className="px-3 py-2 text-xs text-muted-foreground">{user?.email}</div>
              <button onClick={logout} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-muted"><LogOut className="h-4 w-4" /> Sign out</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
