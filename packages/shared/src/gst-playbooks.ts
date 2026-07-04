/**
 * TaxPilot AI — per-notice-type playbooks.
 * Domain knowledge injected into AI prompts and used by the ingest pipeline
 * (default reply windows, reply form, escalation path, standard defences).
 */
import { NoticeType } from './enums';

export interface NoticePlaybook {
  label: string;
  statute: string;                 // governing section/rule
  replyForm: string | null;        // the form the reply is filed in
  defaultReplyDays: number | null; // statutory/typical reply window (days from issue)
  escalation: string;              // what happens on non-response
  typicalIssues: string[];
  defenceAngles: string[];
  documentsUsuallyNeeded: string[];
}

export const NOTICE_PLAYBOOKS: Record<NoticeType, NoticePlaybook> = {
  GSTR_3A: {
    label: 'GSTR-3A — Notice to return defaulter',
    statute: 'Section 46, CGST Act read with Rule 68',
    replyForm: 'File the pending return(s) (GSTR-3B/GSTR-1) with late fee and interest',
    defaultReplyDays: 15,
    escalation: 'Best-judgment assessment under Section 62 (ASMT-13 + DRC-07) using GSTR-1/e-way bill/2A data; registration cancellation risk under Section 29(2)(c).',
    typicalIssues: ['Non-filing of GSTR-3B/GSTR-1 for one or more periods'],
    defenceAngles: [
      'File the return within 15 days — the notice is then satisfied; no separate reply needed',
      'If a Section 62 order already exists: file the return within 60 days of order service for deemed withdrawal (further 60 days with extra late fee)',
      'Verify late fee caps and interest computed only on cash component (proviso to Section 50(1))',
    ],
    documentsUsuallyNeeded: ['Sales/purchase data for the pending period', 'Challan for tax, interest, late fee'],
  },
  ASMT_10: {
    label: 'ASMT-10 — Scrutiny of returns',
    statute: 'Section 61, CGST Act read with Rule 99',
    replyForm: 'ASMT-11',
    defaultReplyDays: 30,
    escalation: 'Audit (s.65), special audit (s.66), inspection (s.67) or demand proceedings under Section 73/74/74A.',
    typicalIssues: [
      'ITC in GSTR-3B exceeding GSTR-2A/2B',
      'GSTR-1 vs GSTR-3B liability mismatch',
      'RCM liability visible in 2B but not paid in cash',
      'E-way bill turnover vs GSTR-3B turnover gap',
      'Rule 42/43 reversal not made; ISD credit mismatches',
    ],
    defenceAngles: [
      'Reconciliation statement quantifying and explaining each line of the alleged discrepancy',
      'For 2A/2B gaps in FY 17-18/18-19: Circular 183/15/2022 verification route (CA certificate above ₹5 lakh per supplier)',
      'For Apr 2019–Dec 2021: Circular 193/05/2023 with era-specific Rule 36(4) caps',
      'Bona fide purchaser line: Suncraft Energy (Cal HC, SLP dismissed), D.Y. Beathel (Mad HC)',
      'Accept small genuine errors and pay via DRC-03 with interest — closes the point cheaply and shows bona fides',
    ],
    documentsUsuallyNeeded: ['GSTR-3B vs 2B reconciliation', 'Purchase invoices for disputed ITC', 'Vendor ledgers & payment proofs', 'E-way bill summary', 'DRC-03 challan for conceded amounts'],
  },
  ADT_01: {
    label: 'ADT-01 — Departmental audit',
    statute: 'Section 65, CGST Act read with Rule 101',
    replyForm: 'Produce records; respond to audit observations/queries; final findings in ADT-02',
    defaultReplyDays: 15,
    escalation: 'Adverse findings proceed to Section 73/74/74A demands; non-cooperation invites Section 122/125 penalties and Section 67 inspection.',
    typicalIssues: ['Multi-year record examination', 'ITC eligibility & reversals', 'RCM compliance', 'Classification/rate', 'Related-party valuation'],
    defenceAngles: [
      'Respond to each audit observation in writing with documents — the audit-reply stage is the cheapest resolution point',
      'Concede clear errors via DRC-03 (pre-SCN payment caps penalty exposure: nil u/s 73(5), 15% u/s 74(5))',
      'Insist observations beyond the audit period/scope are dropped',
      'Audit must complete within 3 months of commencement (+6 months extension with recorded reasons)',
    ],
    documentsUsuallyNeeded: ['Financial statements & trial balance', 'GSTR-1/3B/9/9C for audit years', 'ITC register with invoices', 'RCM workings', 'E-way bill data', 'Agreements for major revenue/expense streams'],
  },
  DRC_01A: {
    label: 'DRC-01A — Pre-SCN intimation of tax ascertained',
    statute: 'Section 73(5)/74(5), CGST Act read with Rule 142(1A)',
    replyForm: 'Part B of DRC-01A (submissions) and/or payment via DRC-03',
    defaultReplyDays: null,
    escalation: 'Formal SCN in DRC-01 under Section 73/74/74A.',
    typicalIssues: ['Officer quantifies proposed tax + interest + penalty before SCN, inviting voluntary payment'],
    defenceAngles: [
      'Golden window: pay agreed portions now — u/s 73 pre-SCN payment means NO penalty; u/s 74 caps penalty at 15%',
      'Contest disagreed portions in Part B with documents — a strong Part B often shrinks or kills the eventual SCN',
      'Partial acceptance is allowed: pay what is genuinely due, contest the rest',
    ],
    documentsUsuallyNeeded: ['Reconciliations for each proposed head', 'Supporting invoices/agreements', 'DRC-03 challans for accepted amounts'],
  },
  DRC_01: {
    label: 'DRC-01 — Show cause notice (demand)',
    statute: 'Section 73/74/74A, CGST Act read with Rule 142',
    replyForm: 'DRC-06',
    defaultReplyDays: 30,
    escalation: 'Adjudication order with DRC-07 summary; recovery under Sections 78–79 three months after order; appeal window under Section 107.',
    typicalIssues: ['ITC disallowance (mismatch, fake-supplier allegations, blocked credit)', 'Short payment of output tax', 'RCM non-payment', 'Classification/rate disputes', 'E-commerce/turnover reconciliations'],
    defenceAngles: [
      'Limitation: check the SCN and order dates against s.73(2)/(10) or s.74(2)/(10) timelines — including validity of s.168A extensions (Notifications 9/2023, 56/2023 — under SC challenge)',
      'If s.74 invoked: attack the fraud/suppression allegation — interpretational disputes and disclosed positions are not suppression; seek re-determination u/s 75(2)',
      'Merits: invoice-wise rebuttal, Circular 183/193 route for old ITC mismatches, bona fide purchaser case law',
      'Procedure: DIN check (Circular 128/47/2019), personal hearing u/s 75(4), order cannot exceed SCN grounds (s.75(7))',
      'Payment strategy: pay within 30 days of SCN u/s 73(8) → zero penalty; u/s 74 → 25% penalty; consider s.128A waiver for FY 17-18 to 19-20 legacy demands',
    ],
    documentsUsuallyNeeded: ['Notice + annexures (RUDs)', 'Invoice-wise reconciliations', 'Purchase invoices, payment proofs, e-way bills, GRNs', 'Contracts for classification issues', 'Prior correspondence'],
  },
  DRC_03: {
    label: 'DRC-03 — Voluntary payment intimation',
    statute: 'Section 73(5)/74(5), CGST Act read with Rule 142(2)/(3)',
    replyForm: 'Not a notice — taxpayer-initiated payment; acknowledgment in DRC-04',
    defaultReplyDays: null,
    escalation: 'If payment found short, officer may proceed for the balance under Section 73/74.',
    typicalIssues: ['Voluntary payment before/after SCN', 'Payment against audit observations or annual-return true-ups'],
    defenceAngles: [
      'Select the correct "cause of payment" (voluntary / SCN / audit / annual return) and reference number — wrong tagging causes credit-mapping disputes later',
      'Pay interest computed on the cash component; keep working papers',
      'A DRC-03 with a clear covering letter usually concludes the specific issue (DRC-05)',
    ],
    documentsUsuallyNeeded: ['Tax + interest computation', 'Reference of the related notice/audit para'],
  },
  REG_17: {
    label: 'REG-17 — SCN for cancellation of registration',
    statute: 'Section 29, CGST Act read with Rules 21, 21A, 22',
    replyForm: 'REG-18',
    defaultReplyDays: 7,
    escalation: 'Cancellation order in REG-19 (often with retrospective effect); registration usually suspended meanwhile (Rule 21A) — no taxable supplies/refunds during suspension.',
    typicalIssues: ['Non-filing of returns for 6 months', 'Business not found at principal place (Rule 25 verification)', 'Alleged fake/paper firm', 'Rule 86B/other contraventions'],
    defenceAngles: [
      'Act within 7 working days — this is the shortest window in GST practice',
      'Non-filing cases: file all pending returns with late fee before/with the reply — cancellation is then usually dropped (proviso to Rule 22(4))',
      'Premises cases: rent agreement, utility bills, photographs, geo-tagged evidence; request fresh verification in your presence',
      'Cryptic/unreasoned SCNs are quashable — Aggarwal Dyeing (Guj HC)',
      'If cancelled: revocation u/s 30 (REG-21) within 90 days, or appeal u/s 107; retrospective cancellation harms customers\' ITC — press for prospective effect at worst',
    ],
    documentsUsuallyNeeded: ['Filed-return evidence', 'Premises proof (rent deed, electricity bill, photos)', 'Bank statements showing business activity', 'Purchase/sales registers'],
  },
  RFD_08: {
    label: 'RFD-08 — SCN for rejection of refund',
    statute: 'Section 54, CGST Act read with Rule 92(3)',
    replyForm: 'RFD-09',
    defaultReplyDays: 15,
    escalation: 'Rejection order in RFD-06; re-credit of debited ITC via PMT-03; appeal under Section 107.',
    typicalIssues: ['Alleged ineligible ITC in the refund claim', 'Limitation (2 years from relevant date)', 'Deficient documentation (BRC/FIRC, LUT)', 'Inverted-duty formula disputes (Rule 89(5))'],
    defenceAngles: [
      'Reply within 15 days addressing each proposed rejection ground with the master-circular (125/44/2019) documentation matrix',
      'Limitation objections: compute the "relevant date" precisely (export date / return filing / payment date per Explanation to s.54); exclude deficiency-memo periods per Circular 125 practice',
      'Inverted duty: VKC Footsteps confines refund to input goods — structure the claim accordingly',
      'Rule 96(10) objections for AA/EOU: omitted by Notification 20/2024-CT; Sance Laboratories (Ker HC) read it down',
    ],
    documentsUsuallyNeeded: ['Refund statements & annexures', 'Shipping bills/BRC/FIRC or LUT', 'ITC ledgers and invoices', 'Rule 89 computation working'],
  },
  CMP_05: {
    label: 'CMP-05 — SCN on composition-scheme eligibility',
    statute: 'Section 10, CGST Act read with Rule 6(4)',
    replyForm: 'CMP-06',
    defaultReplyDays: 15,
    escalation: 'Denial order in CMP-07 (within 30 days of reply) — scheme exit, regular-scheme tax from the contravention date, possible s.73/74 demand for the differential.',
    typicalIssues: ['Turnover crossing the limit', 'Inter-state outward supplies', 'Supplies through e-commerce operators requiring TCS', 'Ineligible goods (ice cream, pan masala, tobacco)'],
    defenceAngles: [
      'Reply in CMP-06 within 15 days with turnover computation — aggregate turnover is PAN-level; verify the officer\'s number',
      'If genuinely ineligible: exit via CMP-04 and limit the differential-tax window with precise contravention dating',
    ],
    documentsUsuallyNeeded: ['Turnover workings (PAN-level)', 'Sales register', 'E-commerce statements if alleged'],
  },
  PMT_09: {
    label: 'PMT-09 — Cash-ledger transfer',
    statute: 'Section 49(10)/(11), CGST Act read with Rule 87(13)',
    replyForm: 'Not adversarial — taxpayer form to move cash-ledger balances between heads (incl. to distinct persons)',
    defaultReplyDays: null,
    escalation: 'N/A',
    typicalIssues: ['Cash paid under the wrong major/minor head (e.g. CGST instead of IGST, penalty instead of tax)'],
    defenceAngles: ['Use PMT-09 to reallocate instead of paying twice and claiming refund'],
    documentsUsuallyNeeded: ['Challan history (PMT-06)'],
  },
  OTHER: {
    label: 'Other / uncategorised communication',
    statute: 'Identify the section/rule and form number from the document heading',
    replyForm: null,
    defaultReplyDays: null,
    escalation: 'Depends on the underlying proceeding.',
    typicalIssues: ['Summons (s.70)', 'DRC-13 garnishee', 'Rule 88C/88D intimations (DRC-01B/01C)', 'Appeal-related notices', 'Letters seeking documents'],
    defenceAngles: [
      'First identify the form number and statutory basis — the reply route and deadline follow from it',
      'Check DIN validity for central-tax communications (Circular 128/47/2019)',
      'Never ignore: even "soft" letters feed later SCNs; respond or seek time in writing',
    ],
    documentsUsuallyNeeded: ['The notice itself with annexures', 'Portal screenshots of both notice tabs'],
  },
};

/** Statutory/typical reply window in days for a notice type (null = not fixed). */
export function defaultReplyDays(type: NoticeType): number | null {
  return NOTICE_PLAYBOOKS[type]?.defaultReplyDays ?? null;
}
