import { Injectable } from '@nestjs/common';
import type { AiProviderAdapter, AiCompletion } from '../ai.interface';
import type { PromptPair } from '@taxpilot/shared';

/**
 * Deterministic offline provider. Detects the requested task from the prompt and
 * returns realistic, well-formed output (JSON where the prompt asks for JSON) so
 * the entire product is demoable with zero API keys.
 */
@Injectable()
export class StubAiProvider implements AiProviderAdapter {
  readonly name = 'stub';

  async complete(prompt: PromptPair, opts?: { json?: boolean }): Promise<AiCompletion> {
    const started = Date.now();
    const u = prompt.user;
    let text: string;

    if (u.includes('"headline"')) {
      text = JSON.stringify({
        headline: 'Scrutiny of ITC mismatch between GSTR-3B and GSTR-2B',
        issuingAuthority: 'Office of the Superintendent, CGST Range',
        coreIssue: 'The department has flagged an apparent excess claim of input tax credit when comparing the returns filed with auto-populated data. Reconciliation and supporting invoices are sought.',
        amountInvolvedInr: 842000,
        legalBasis: ['Section 61 of the CGST Act, 2017', 'Rule 99 of the CGST Rules'],
        actionRequired: 'File a reconciliation with supporting documents within the stipulated period.',
        replyDeadline: 'as stated in the notice',
        keyDates: [{ label: 'Reply due', date: 'see notice' }],
      });
    } else if (u.includes('"level"') && u.includes('"score"')) {
      text = JSON.stringify({
        level: 'HIGH', score: 72, financialExposureInr: 842000,
        drivers: ['Genuine mismatch in 2 quarters', 'Short reply window', 'Interest under Section 50 accruing'],
        mitigants: ['Vendor invoices available', 'Timely filing history'],
        limitationClock: 'Reply window is short; prioritise within the next few days.',
        recommendation: 'Reconcile ITC, reverse the genuinely ineligible portion via DRC-03 and contest the balance.',
      });
    } else if (u.includes('"sections"') && u.includes('"caseLaw"')) {
      text = JSON.stringify({
        sections: [{ ref: 'Section 61, CGST Act', relevance: 'Empowers scrutiny of returns' }, { ref: 'Section 16, CGST Act', relevance: 'Conditions for availing ITC' }],
        rules: [{ ref: 'Rule 99, CGST Rules', relevance: 'Procedure for scrutiny (ASMT-10/11)' }],
        circulars: [{ ref: 'Circular 183/15/2022-GST', point: 'Treatment of 3B vs 2A ITC differences' }],
        caseLaw: [{ citation: 'Suncraft Energy (Cal. HC)', court: 'HIGH_COURT', principle: 'ITC not deniable to bona fide buyer for supplier default without inquiry', forTaxpayer: true }],
        openQuestions: ['Are all vendor payments made within 180 days per second proviso to Section 16(2)?'],
      });
    } else if (u.includes('"documents"')) {
      text = JSON.stringify({
        documents: [
          { name: 'GSTR-3B vs 2B reconciliation statement', why: 'Directly addresses the flagged mismatch', priority: 'MUST' },
          { name: 'Purchase invoices for disputed ITC', why: 'Substantiates eligibility of credit', priority: 'MUST' },
          { name: 'Vendor ledger & payment proofs', why: 'Shows payment within 180 days', priority: 'SHOULD' },
          { name: 'E-way bills / GRNs', why: 'Evidences receipt of goods/services', priority: 'OPTIONAL' },
        ],
      });
    } else if (u.includes('"strategies"')) {
      text = JSON.stringify({
        strategies: [
          { approach: 'Full reconciliation showing no real mismatch', rationale: 'If 2B lag is timing-only', strength: 'STRONG' },
          { approach: 'Partial reversal + contest balance', rationale: 'Where some credit is genuinely ineligible', strength: 'MODERATE' },
        ],
        recommendedPrimary: 'Full reconciliation showing no real mismatch',
        risksOfContesting: ['Interest under Section 50 if reversal is delayed', 'Escalation to Section 73 SCN'],
      });
    } else if (u.toLowerCase().includes('email')) {
      text = `Subject: Action needed — GST notice for your reply\n\nDear Client,\n\nWe have received a GST scrutiny notice concerning input tax credit for the noted tax period. The department has asked for a reconciliation with supporting invoices. To respond on time, please share the purchase invoices and vendor payment proofs for the flagged period at the earliest.\n\nWe will prepare and file the reply on your behalf once documents are received. Kindly confirm.\n\nWarm regards,\n[AR NAME]\n[FIRM NAME]\n\nThis is AI-assisted analysis and must be reviewed by a qualified practitioner before filing.`;
    } else if (u.includes('business owner')) {
      text = `In simple terms: the GST department has sent a scrutiny notice (a formal query, not yet a penalty) about the input tax credit — the GST you claimed back on purchases — for the mentioned period. Their software compared your filed returns with supplier data and found a gap.\n\nWhy you got it: gaps like this are common and often caused by suppliers filing late, not by any wrongdoing on your side. It does not automatically mean you owe money.\n\nWhat it could mean: if part of the credit turns out to be ineligible, that portion (plus interest) may need to be paid. If it is only a timing difference, likely nothing is payable.\n\nWhat we will do: reconcile your returns against supplier data, prepare a documented reply, and file it within the deadline. What we need from you: purchase invoices and proof of payment to suppliers for the period.\n\nThis is AI-assisted analysis and must be reviewed by a qualified practitioner before filing.`;
    } else {
      // DRAFT_REPLY and anything else -> formal reply text
      text = `To,\nThe Superintendent of CGST,\n[Range / Jurisdiction]\n\nRef: Notice No. [NUMBER] dated [DATE] | GSTIN: [GSTIN] | Tax Period: [PERIOD]\n\nSubject: Reply to notice regarding input tax credit reconciliation\n\nSir/Madam,\n\n1. We are in receipt of the above-referenced notice and thank the office for the opportunity to explain.\n2. The apparent difference between GSTR-3B and GSTR-2B arises substantially from timing differences in supplier filings and is reconciled in the enclosed statement.\n3. All input tax credit availed satisfies the conditions of Section 16 of the CGST Act, 2017, and is supported by tax invoices and proof of receipt enclosed herewith.\n4. To the extent any portion is found ineligible, the same is being reversed voluntarily along with applicable interest under Section 50.\n\nPrayer: It is respectfully prayed that the notice be dropped in view of the above submissions and enclosures.\n\nEnclosures: (i) 3B-2B reconciliation; (ii) Purchase invoices; (iii) Payment proofs.\n\nFor [FIRM NAME]\n[AR NAME], Authorised Representative\nDate: [DATE]\n\nThis is AI-assisted analysis and must be reviewed by a qualified practitioner before filing.`;
    }

    // Simulate a little latency deterministically.
    const outputTokens = Math.ceil(text.length / 4);
    return { text, model: 'stub-1', promptTokens: Math.ceil(u.length / 4), outputTokens, latencyMs: Date.now() - started + 40 };
  }
}
