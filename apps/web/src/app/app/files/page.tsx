'use client';
import { useState } from 'react';
import { Folder, FileText, FileSpreadsheet, FileImage, Download, MoreVertical, FolderPlus } from 'lucide-react';
import { PageHeader } from '@/components/app/page-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatDate } from '@/lib/utils';

const folders = [
  { name: 'Nimbus Retail', count: 8 }, { name: 'Zephyr Logistics', count: 5 },
  { name: 'Aurora Textiles', count: 3 }, { name: 'Templates', count: 12 },
];
const files = [
  { name: 'ASMT-10 source notice.pdf', kind: 'pdf', size: '1.2 MB', v: 1, date: '2026-06-28' },
  { name: 'Reconciliation-3B-2B.xlsx', kind: 'xlsx', size: '340 KB', v: 3, date: '2026-06-29' },
  { name: 'Draft reply - Nimbus.docx', kind: 'doc', size: '88 KB', v: 2, date: '2026-06-30' },
  { name: 'Purchase invoices Q2.pdf', kind: 'pdf', size: '4.1 MB', v: 1, date: '2026-06-27' },
  { name: 'Notice photo.jpg', kind: 'img', size: '2.6 MB', v: 1, date: '2026-06-26' },
];
const ICONS: Record<string, any> = { pdf: FileText, xlsx: FileSpreadsheet, doc: FileText, img: FileImage };

export default function FilesPage() {
  const [folder, setFolder] = useState<string | null>(null);
  return (
    <div>
      <PageHeader title="File manager" subtitle="Folders, versions and previews" action={<Button variant="outline"><FolderPlus className="h-4 w-4" /> New folder</Button>} />
      {!folder ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {folders.map((f) => (
            <button key={f.name} onClick={() => setFolder(f.name)}>
              <Card className="card-hover flex items-center gap-3 p-5 text-left">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-warning/15 text-warning"><Folder className="h-5 w-5" /></div>
                <div><p className="font-medium">{f.name}</p><p className="text-xs text-muted-foreground">{f.count} files</p></div>
              </Card>
            </button>
          ))}
        </div>
      ) : (
        <>
          <button onClick={() => setFolder(null)} className="mb-3 text-sm text-muted-foreground hover:text-foreground">← All folders / {folder}</button>
          <Card className="divide-y divide-border">
            {files.map((f) => {
              const Icon = ICONS[f.kind];
              return (
                <div key={f.name} className="flex items-center gap-3 p-3.5 hover:bg-muted">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-primary/12 text-primary"><Icon className="h-4 w-4" /></span>
                  <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{f.name}</p><p className="text-xs text-muted-foreground">{f.size} · {formatDate(f.date)}</p></div>
                  <Badge tone="slate">v{f.v}</Badge>
                  <Button size="sm" variant="ghost"><Download className="h-4 w-4" /></Button>
                  <Button size="sm" variant="ghost"><MoreVertical className="h-4 w-4" /></Button>
                </div>
              );
            })}
          </Card>
        </>
      )}
    </div>
  );
}
