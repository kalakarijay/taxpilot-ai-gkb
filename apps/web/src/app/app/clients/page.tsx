'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Search, Plus, Building2 } from 'lucide-react';
import { PageHeader } from '@/components/app/page-header';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useClients } from '@/hooks/useData';

export default function ClientsPage() {
  const [search, setSearch] = useState('');
  const { data, isLoading } = useClients(search);
  return (
    <div>
      <PageHeader title="Clients" subtitle="Every business you manage" action={<Button><Plus className="h-4 w-4" /> Add client</Button>} />
      <div className="relative mb-4 max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="Search by name, GSTIN or PAN…" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
      </div>
      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-40" />)}</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {data?.data.map((c: any) => (
            <Link key={c.id} href={`/app/clients/${c.id}`}>
              <Card className="card-hover h-full p-5">
                <div className="flex items-start justify-between">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary/12 text-primary"><Building2 className="h-5 w-5" /></div>
                  <Badge tone="indigo">{c._count?.notices ?? 0} notices</Badge>
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold">{c.businessName}</h3>
                <p className="mt-1 font-mono text-xs text-muted-foreground">{c.gstin ?? 'No GSTIN'}</p>
                <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
                  <span>{c.city}, {c.state}</span>
                  {c.manager && <span>Mgr: {c.manager.name}</span>}
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
