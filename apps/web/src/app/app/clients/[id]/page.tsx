'use client';
import Link from 'next/link';
import { use } from 'react';
import { ArrowLeft, Building2, Mail, Phone, MapPin, FileText } from 'lucide-react';
import { PageHeader } from '@/components/app/page-header';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { demoClients, demoNotices } from '@/lib/demo';
import { NOTICE_TYPE_META, NOTICE_STATUS_META } from '@taxpilot/shared';

export default function ClientDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const client = demoClients.find((c) => c.id === id) ?? demoClients[0];
  const notices = demoNotices.filter((n) => n.client.id === client.id);
  return (
    <div>
      <Link href="/app/clients" className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" /> Clients</Link>
      <PageHeader title={client.businessName} subtitle={client.gstin ?? ''} />
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader><CardTitle>Details</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex items-center gap-2 text-muted-foreground"><Building2 className="h-4 w-4" /> PAN: <span className="font-mono text-foreground">{client.pan}</span></div>
            <div className="flex items-center gap-2 text-muted-foreground"><MapPin className="h-4 w-4" /> {client.city}, {client.state}</div>
            <div className="flex items-center gap-2 text-muted-foreground"><Mail className="h-4 w-4" /> accounts@{client.businessName.toLowerCase().replace(/[^a-z]/g, '').slice(0, 10)}.in</div>
            <div className="flex items-center gap-2 text-muted-foreground"><Phone className="h-4 w-4" /> +91 98•• ••••••</div>
            <div className="pt-2"><span className="text-muted-foreground">Relationship manager:</span> {client.manager?.name}</div>
          </CardContent>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Notices ({notices.length})</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {notices.map((n) => (
              <Link key={n.id} href={`/app/notices/${n.id}`} className="flex items-center justify-between rounded-lg border border-border p-3 hover:bg-muted">
                <div className="flex items-center gap-3">
                  <FileText className="h-4 w-4 text-primary" />
                  <div>
                    <p className="text-sm font-medium">{NOTICE_TYPE_META[n.noticeType as keyof typeof NOTICE_TYPE_META]?.label}</p>
                    <p className="text-xs text-muted-foreground">{n.noticeNumber ?? 'No number'} · {n.taxPeriod}</p>
                  </div>
                </div>
                <Badge tone={NOTICE_STATUS_META[n.status as keyof typeof NOTICE_STATUS_META]?.tone}>{NOTICE_STATUS_META[n.status as keyof typeof NOTICE_STATUS_META]?.label}</Badge>
              </Link>
            ))}
            {notices.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">No notices for this client yet.</p>}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
