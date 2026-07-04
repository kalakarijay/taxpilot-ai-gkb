'use client';
import { useState, useRef } from 'react';
import { UploadCloud, X, FileText, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { demoClients, isDemo } from '@/lib/demo';
import { api } from '@/lib/api';

export function UploadDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [files, setFiles] = useState<File[]>([]);
  const [clientId, setClientId] = useState(demoClients[0]?.id ?? '');
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  if (!open) return null;

  const addFiles = (list: FileList | null) => { if (list) setFiles((f) => [...f, ...Array.from(list)]); };

  const submit = async () => {
    if (files.length === 0) return toast.error('Add at least one file');
    setBusy(true);
    try {
      if (isDemo()) {
        await new Promise((r) => setTimeout(r, 1200));
        toast.success(`${files.length} notice(s) uploaded · OCR + parsing complete (demo)`);
      } else {
        for (const file of files) {
          const form = new FormData();
          form.append('file', file);
          form.append('clientId', clientId);
          await api.upload('/notices/upload', form);
        }
        toast.success(`${files.length} notice(s) processed`);
      }
      onClose(); setFiles([]);
    } catch (e: any) { toast.error(e.message ?? 'Upload failed'); } finally { setBusy(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <Card className="w-full max-w-lg p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold">Upload notice</h2>
          <button onClick={onClose}><X className="h-5 w-5 text-muted-foreground" /></button>
        </div>
        <label className="mb-1.5 mt-5 block text-sm font-medium">Client</label>
        <select value={clientId} onChange={(e) => setClientId(e.target.value)} className="mb-4 h-11 w-full rounded-lg border border-input bg-background px-3 text-sm">
          {demoClients.map((c) => <option key={c.id} value={c.id}>{c.businessName}</option>)}
        </select>
        <div
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => { e.preventDefault(); setDrag(false); addFiles(e.dataTransfer.files); }}
          onClick={() => inputRef.current?.click()}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 text-center transition-colors ${drag ? 'border-primary bg-primary/5' : 'border-border'}`}
        >
          <UploadCloud className="h-8 w-8 text-muted-foreground" />
          <p className="mt-2 text-sm font-medium">Drag &amp; drop or click to browse</p>
          <p className="text-xs text-muted-foreground">PDF, PNG, JPG · up to 25 MB · bulk supported</p>
          <input ref={inputRef} type="file" multiple accept=".pdf,image/*" className="hidden" onChange={(e) => addFiles(e.target.files)} />
        </div>
        {files.length > 0 && (
          <div className="mt-4 space-y-2">
            {files.map((f, i) => (
              <div key={i} className="flex items-center justify-between rounded-lg border border-border p-2.5 text-sm">
                <span className="flex items-center gap-2 truncate"><FileText className="h-4 w-4 text-primary" />{f.name}</span>
                <button onClick={() => setFiles(files.filter((_, j) => j !== i))}><X className="h-4 w-4 text-muted-foreground" /></button>
              </div>
            ))}
          </div>
        )}
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={submit} disabled={busy}>{busy ? <><Loader2 className="h-4 w-4 animate-spin" /> Processing…</> : 'Upload & analyse'}</Button>
        </div>
      </Card>
    </div>
  );
}
