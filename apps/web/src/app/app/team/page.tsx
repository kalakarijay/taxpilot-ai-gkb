'use client';
import { UserPlus, Shield } from 'lucide-react';
import { PageHeader } from '@/components/app/page-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar } from '@/components/ui/avatar';
import { useTeam } from '@/hooks/useData';
import { ROLE_META } from '@taxpilot/shared';
import { formatDate } from '@/lib/utils';

const ROLE_TONE: Record<string, string> = { ADMIN: 'red', PARTNER: 'violet', MANAGER: 'indigo', STAFF: 'slate' };

export default function TeamPage() {
  const { data } = useTeam();
  return (
    <div>
      <PageHeader title="Team" subtitle="Roles, seats and access" action={<Button><UserPlus className="h-4 w-4" /> Invite teammate</Button>} />
      <Card className="divide-y divide-border">
        {(data ?? []).map((u: any) => (
          <div key={u.id} className="flex flex-wrap items-center gap-3 p-4">
            <Avatar name={u.name} />
            <div className="min-w-0 flex-1"><p className="font-medium">{u.name}</p><p className="text-xs text-muted-foreground">{u.email}</p></div>
            <div className="text-right text-xs text-muted-foreground">Last active<br />{formatDate(u.lastLoginAt)}</div>
            <Badge tone={u.status === 'ACTIVE' ? 'green' : 'amber'}>{u.status}</Badge>
            <Badge tone={ROLE_TONE[u.role]}>{ROLE_META[u.role as keyof typeof ROLE_META]?.label}</Badge>
          </div>
        ))}
      </Card>
      <Card className="mt-4 p-5">
        <h3 className="flex items-center gap-2 font-display font-semibold"><Shield className="h-4 w-4 text-primary" /> Role permissions</h3>
        <div className="mt-3 grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          {Object.entries(ROLE_META).sort((a, b) => b[1].rank - a[1].rank).map(([role, meta]) => (
            <div key={role} className="rounded-lg border border-border p-3">
              <Badge tone={ROLE_TONE[role]}>{meta.label}</Badge>
              <p className="mt-2 text-xs text-muted-foreground">{meta.description}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
