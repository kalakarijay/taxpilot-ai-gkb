'use client';
import { useState } from 'react';
import { Sparkles, Loader2, FileText, ShieldAlert, Scale, PenLine, MessageCircle, Mail, ListChecks, Swords } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { isDemo } from '@/lib/demo';
import { api } from '@/lib/api';

const ACTIONS = [
  { type: 'SUMMARY', label: 'Summary', icon: FileText },
  { type: 'RISK', label: 'Risk analysis', icon: ShieldAlert },
  { type: 'LEGAL_RESEARCH', label: 'Legal research', icon: Scale },
  { type: 'REQUIRED_DOCUMENTS', label: 'Required docs', icon: ListChecks },
  { type: 'DEFENCE_STRATEGY', label: 'Defence strategy', icon: Swords },
  { type: 'DRAFT_REPLY', label: 'Draft reply', icon: PenLine },
  { type: 'CLIENT_EXPLANATION', label: 'Client explainer', icon: MessageCircle },
  { type: 'PROFESSIONAL_EMAIL', label: 'Client email', icon: Mail },
] as const;

// Canned demo output per analysis type.
const DEMO: Record<string, string> = {
  SUMMARY: 'Scrutiny notice under Section 61 flagging an ITC mismatch between GSTR-3B and GSTR-2B for FY 2023-24. Department proposes a liability of ₹8,42,000 and seeks a reconciliation with supporting invoices within the reply window.',
  RISK: 'HIGH · score 72/100. Drivers: genuine mismatch across two quarters, short reply window, interest under Section 50 accruing. Mitigants: vendor invoices available, clean filing history. Recommendation: reconcile ITC, reverse the genuinely ineligible portion via DRC-03 and contest the balance.',
  LEGAL_RESEARCH: 'Sections: 61 (scrutiny of returns), 16 (conditions for ITC). Rule 99 (ASMT-10/11 procedure). Circular 183/15/2022-GST on 3B vs 2A differences. Case law: Suncraft Energy (Cal. HC) — ITC not deniable to a bona fide buyer for supplier default without inquiry (favourable).',
  REQUIRED_DOCUMENTS: 'MUST: 3B vs 2B reconciliation statement; purchase invoices for disputed ITC. SHOULD: vendor ledger and payment proofs (180-day rule). OPTIONAL: e-way bills / GRNs evidencing receipt of goods.',
  DEFENCE_STRATEGY: 'Primary (STRONG): full reconciliation showing the difference is timing-only. Alternative (MODERATE): partial reversal of genuinely ineligible credit while contesting the remainder. Risk of contesting: interest exposure if reversal is delayed; possible escalation to a Section 73 SCN.',
  DRAFT_REPLY: 'To,\nThe Superintendent of CGST, [Range]\n\nRef: Notice No. ZA2709240001234 | GSTIN 27AAACN4321F1Z9 | Period: FY 2023-24\n\nSubject: Reply regarding input tax credit reconciliation\n\n1. We acknowledge the referenced notice and thank the office for the opportunity to explain.\n2. The difference between GSTR-3B and GSTR-2B arises substantially from timing differences in supplier filings, reconciled in the enclosed statement.\n3. All ITC availed satisfies Section 16 of the CGST Act, 2017 and is supported by tax invoices and payment proof enclosed.\n4. Any portion found ineligible is being reversed voluntarily with interest under Section 50.\n\nPrayer: It is prayed that the notice be dropped in view of the above.\n\nFor [FIRM NAME] · [AR NAME], Authorised Representative',
  CLIENT_EXPLANATION: 'In simple terms: the GST department sent a scrutiny query about the input tax credit (the GST you claimed back on purchases) for last year. Their system found a gap between your returns and supplier data — usually caused by suppliers filing late, not by any error on your side. It does not automatically mean you owe money. We will reconcile the figures, prepare a documented reply and file it before the deadline. From you we need the purchase invoices and payment proofs for the period.',
  PROFESSIONAL_EMAIL: 'Subject: Action needed — GST notice reply for FY 2023-24\n\nDear Client,\n\nWe have received a GST scrutiny notice regarding input tax credit for the year. To respond on time, please share the purchase invoices and vendor payment proofs for the flagged period. We will prepare and file the reply on your behalf once received. Kindly confirm.\n\nWarm regards,\n[AR NAME]',
};

export function AiPanel({ noticeId }: { noticeId: string }) {
  const [running, setRunning] = useState<string | null>(null);
  const [results, setResults] = useState<Record<string, string>>({
    SUMMARY: DEMO.SUMMARY, RISK: DEMO.RISK,
  });

  const run = async (type: string) => {
    setRunning(type);
    try {
      if (isDemo()) {
        await new Promise((r) => setTimeout(r, 900));
        setResults((prev) => ({ ...prev, [type]: DEMO[type] }));
      } else {
        const res = await api.post<any[]>(`/notices/${noticeId}/analyze`, { types: [type] });
        setResults((prev) => ({ ...prev, [type]: res[0]?.resultText ?? 'Done.' }));
      }
      toast.success(`${type.replace('_', ' ').toLowerCase()} ready`);
    } catch (e: any) { toast.error(e.message ?? 'Analysis failed'); } finally { setRunning(null); }
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
      <Card className="h-fit p-4">
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold"><Sparkles className="h-4 w-4 text-primary" /> AI Copilot</div>
        <div className="space-y-1.5">
          {ACTIONS.map((a) => (
            <button key={a.type} onClick={() => run(a.type)} disabled={running !== null}
              className="flex w-full items-center gap-2.5 rounded-lg border border-border px-3 py-2 text-left text-sm transition-colors hover:bg-muted disabled:opacity-60">
              {running === a.type ? <Loader2 className="h-4 w-4 animate-spin text-primary" /> : <a.icon className="h-4 w-4 text-primary" />}
              {a.label}
              {results[a.type] && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-success" />}
            </button>
          ))}
        </div>
        <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">Each run uses 1 AI credit. Output must be reviewed before filing.</p>
      </Card>

      <div className="space-y-3">
        {ACTIONS.filter((a) => results[a.type]).map((a) => (
          <Card key={a.type} className="p-5">
            <div className="mb-2 flex items-center gap-2">
              <a.icon className="h-4 w-4 text-primary" />
              <h4 className="font-display font-semibold">{a.label}</h4>
              <Badge tone="indigo" className="ml-auto">AI</Badge>
            </div>
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">{results[a.type]}</p>
          </Card>
        ))}
        {Object.keys(results).length === 0 && (
          <Card className="flex h-48 items-center justify-center p-5 text-sm text-muted-foreground">Run an analysis to see AI output here.</Card>
        )}
      </div>
    </div>
  );
}
