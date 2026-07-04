/**
 * TaxPilot AI — GST Knowledge Base (India)
 * Curated statutory sections, rules, circulars, notifications and case law that
 * a GST practitioner reaches for when handling departmental notices.
 *
 * This data seeds the KbEntry table (auto-seeded at API boot when the table is
 * empty, and by the dev seed). Summaries are practitioner-oriented digests —
 * always verify against the bare Act/Rules and the cited source before filing.
 */

export interface GstKbSeedEntry {
  sourceType: 'ACT' | 'RULE' | 'CIRCULAR' | 'NOTIFICATION' | 'CASE_LAW' | 'PRESS_RELEASE';
  title: string;
  citation?: string;
  courtLevel?: 'SUPREME_COURT' | 'HIGH_COURT' | 'AAR' | 'AAAR' | 'TRIBUNAL' | 'DEPARTMENT';
  section?: string;
  jurisdiction?: string;
  dateOfIssue?: string; // ISO date
  summary: string;
  body?: string;
  sourceUrl?: string;
  tags: string[];
}

export const GST_KB_ENTRIES: GstKbSeedEntry[] = [
  // ============================================================
  // CGST ACT, 2017 — KEY SECTIONS
  // ============================================================
  {
    sourceType: 'ACT', section: '7', citation: 'Section 7, CGST Act, 2017',
    title: 'Section 7 — Scope of supply',
    summary: 'Defines "supply" — all forms of supply of goods/services for consideration in the course or furtherance of business, plus Schedule I deemed supplies (without consideration, e.g. related-party transactions, permanent transfer of business assets on which ITC was availed). Schedule III lists transactions that are neither supply of goods nor services.',
    tags: ['supply', 'levy', 'schedule-i', 'schedule-iii'],
  },
  {
    sourceType: 'ACT', section: '9', citation: 'Section 9, CGST Act, 2017',
    title: 'Section 9 — Levy and collection (incl. reverse charge)',
    summary: 'Charging section. GST levied on all intra-state supplies at notified rates (max 20% CGST). Section 9(3) empowers notification of categories taxable on reverse charge; 9(4) covers specified supplies from unregistered persons; 9(5) makes e-commerce operators liable for notified services (e.g. passenger transport, restaurant supplies).',
    tags: ['levy', 'rcm', 'reverse-charge', 'ecommerce'],
  },
  {
    sourceType: 'ACT', section: '10', citation: 'Section 10, CGST Act, 2017',
    title: 'Section 10 — Composition levy',
    summary: 'Optional scheme for small taxpayers (aggregate turnover up to ₹1.5 crore; ₹75 lakh for special category states). Rates: 1% for traders/manufacturers, 5% for restaurants, 6% for other service providers (up to ₹50 lakh, s.10(2A)). Cannot collect tax or avail ITC. Denial/withdrawal proceedings run through CMP-05 (SCN) and CMP-07 (order).',
    tags: ['composition', 'cmp-05', 'small-taxpayer'],
  },
  {
    sourceType: 'ACT', section: '16', citation: 'Section 16, CGST Act, 2017',
    title: 'Section 16 — Eligibility and conditions for input tax credit',
    summary: 'Four core conditions for ITC: (a) possession of tax invoice; (aa) supplier has reported the invoice in GSTR-1 and it appears in the recipient\'s GSTR-2B (from 1 Jan 2022); (b) receipt of goods/services; (ba) credit not restricted under s.38; (c) tax actually paid to Government; (d) recipient has filed the return. Second proviso: pay supplier within 180 days or reverse ITC with interest (re-avail on payment). Section 16(4): time limit to avail ITC — 30 November following the FY (or annual return, if earlier). Sections 16(5)/(6) (Finance (No. 2) Act, 2024, retrospective): extended time limit for FY 2017-18 to 2020-21 ITC availed in returns filed up to 30-11-2021, and relief where registration was cancelled and later revoked.',
    tags: ['itc', 'input-tax-credit', '16(2)(aa)', '16(4)', '180-days', 'mismatch'],
  },
  {
    sourceType: 'ACT', section: '17', citation: 'Section 17, CGST Act, 2017',
    title: 'Section 17 — Apportionment of credit and blocked credits',
    summary: 'ITC restricted to business use; proportionate reversal for exempt supplies (mechanics in Rules 42/43). Section 17(5) blocks credit on: motor vehicles (≤13 seats, with exceptions), food & beverages, club memberships, works contract and goods/services for construction of immovable property on own account (see Safari Retreats on the "plant" exception), personal consumption, gifts/free samples, and tax paid under s.74 demands (for periods up to FY 2023-24).',
    tags: ['itc', 'blocked-credit', '17(5)', 'works-contract', 'reversal'],
  },
  {
    sourceType: 'ACT', section: '22', citation: 'Sections 22–24, CGST Act, 2017',
    title: 'Sections 22–24 — Liability for registration',
    summary: 'Registration threshold: ₹40 lakh for exclusive suppliers of goods (₹20 lakh for services / mixed; lower for special category states). Section 24 mandates registration irrespective of threshold for inter-state taxable suppliers, casual taxable persons, RCM payers, e-commerce suppliers, TDS/TCS deductors, non-resident taxable persons, etc.',
    tags: ['registration', 'threshold'],
  },
  {
    sourceType: 'ACT', section: '29', citation: 'Section 29, CGST Act, 2017',
    title: 'Section 29 — Cancellation or suspension of registration',
    summary: 'Registration may be cancelled on application or suo motu — grounds include business discontinuance, non-filing of returns (6 months; 3 consecutive tax periods for composition), registration obtained by fraud, and contravention of prescribed provisions (Rule 21: e.g. issuing invoices without supply, Rule 86B violations). Suspension during proceedings under Rule 21A. SCN issued in REG-17; reply in REG-18 within 7 working days; order in REG-19/REG-20.',
    tags: ['registration', 'cancellation', 'reg-17', 'suspension'],
  },
  {
    sourceType: 'ACT', section: '30', citation: 'Section 30, CGST Act, 2017',
    title: 'Section 30 — Revocation of cancellation of registration',
    summary: 'Application for revocation within 90 days of the cancellation order (extendable). All pending returns must be filed and dues paid before revocation. Applications via REG-21; rejection preceded by SCN in REG-23. Amnesty windows have periodically been notified for revocation of registrations cancelled for non-filing.',
    tags: ['registration', 'revocation', 'reg-21'],
  },
  {
    sourceType: 'ACT', section: '31', citation: 'Section 31, CGST Act, 2017',
    title: 'Section 31 — Tax invoice',
    summary: 'Prescribes when tax invoices must be issued (before/at removal of goods; within 30 days for services). Contents prescribed in Rule 46. E-invoicing (Rule 48(4)) mandatory for taxpayers above the notified aggregate-turnover threshold (₹5 crore from 1 Aug 2023) — invoices without IRN are not valid invoices, which imperils the recipient\'s ITC.',
    tags: ['invoice', 'e-invoice', 'irn', 'documentation'],
  },
  {
    sourceType: 'ACT', section: '35', citation: 'Section 35, CGST Act, 2017',
    title: 'Section 35 — Accounts and records',
    summary: 'Registered persons must maintain true and correct accounts of production, supplies, stock, ITC availed, output tax at each place of business (Rules 56–58; retention 72 months per s.36). Discrepancies in stock/records found during inspection commonly feed s.73/74 demands or s.130 confiscation proposals.',
    tags: ['records', 'accounts', 'audit'],
  },
  {
    sourceType: 'ACT', section: '37', citation: 'Sections 37–39, CGST Act, 2017',
    title: 'Sections 37–39 — Returns (GSTR-1, GSTR-2B, GSTR-3B)',
    summary: 'Section 37: outward supplies statement (GSTR-1, by the 11th monthly / IFF for QRMP). Section 38: auto-generated ITC statement (GSTR-2B). Section 39: monthly return GSTR-3B (by the 20th; staggered 22nd/24th for QRMP). Three-year outer time limit for filing past-period returns (from 1 Oct 2023). 1-vs-3B and 2B-vs-3B mismatches drive Rule 88C/88D intimations and ASMT-10 scrutiny.',
    tags: ['returns', 'gstr-1', 'gstr-3b', 'gstr-2b', 'mismatch'],
  },
  {
    sourceType: 'ACT', section: '44', citation: 'Section 44, CGST Act, 2017',
    title: 'Section 44 — Annual return (GSTR-9 / 9C)',
    summary: 'Annual return GSTR-9 due 31 December following the FY; self-certified reconciliation statement GSTR-9C for turnover above ₹5 crore. Exemption for turnover up to ₹2 crore (as notified year-wise). Late fee under s.47(2). Annual-return disclosures are frequently mined by the department for scrutiny and DRC-01 demands.',
    tags: ['annual-return', 'gstr-9', 'gstr-9c'],
  },
  {
    sourceType: 'ACT', section: '46', citation: 'Section 46, CGST Act, 2017 read with Rule 68',
    title: 'Section 46 — Notice to return defaulters (GSTR-3A)',
    summary: 'GSTR-3A notice requires a non-filer to furnish the return within 15 days. On continued default, the proper officer may assess under s.62 (best judgment) using available data (GSTR-1, e-way bills, GSTR-2A). Filing the return with late fee and interest within the window closes the matter; a s.62 order is deemed withdrawn if the return is filed within 60 days (extendable).',
    tags: ['gstr-3a', 'non-filer', 'best-judgment', 's.62'],
  },
  {
    sourceType: 'ACT', section: '47', citation: 'Sections 47 & 50, CGST Act, 2017',
    title: 'Sections 47 & 50 — Late fee and interest',
    summary: 'Late fee for delayed returns (capped by notifications, turnover-linked for GSTR-3B/GSTR-1; ₹50/day typical, ₹20/day nil returns). Interest u/s 50: 18% p.a. on delayed payment — proviso (retrospective from 1 Jul 2017) restricts interest to the portion paid in cash for delayed 3B filings; 50(3) charges interest only on wrongly availed AND utilised ITC (Rule 88B mechanics).',
    tags: ['interest', 'late-fee', 's.50', 'section-50'],
  },
  {
    sourceType: 'ACT', section: '54', citation: 'Section 54, CGST Act, 2017',
    title: 'Section 54 — Refunds',
    summary: 'Refund application within 2 years of the relevant date — exports (with/without LUT), inverted duty structure (Rule 89(5) formula), excess cash-ledger balance, excess tax paid, etc. Provisional refund of 90% for zero-rated claims. Deficiency memo RFD-03; SCN for rejection in RFD-08 (reply RFD-09 within 15 days); order RFD-06. Interest u/s 56 for delay beyond 60 days.',
    tags: ['refund', 'rfd-08', 'export', 'inverted-duty'],
  },
  {
    sourceType: 'ACT', section: '61', citation: 'Section 61, CGST Act, 2017 read with Rule 99',
    title: 'Section 61 — Scrutiny of returns (ASMT-10)',
    summary: 'Proper officer may scrutinise returns and inform discrepancies in ASMT-10, seeking explanation within 30 days (or as specified). Taxpayer replies in ASMT-11 (accept & pay via DRC-03, or explain). If satisfactory, officer closes with ASMT-12; else may proceed to audit (s.65), special audit (s.66), inspection (s.67) or demand (s.73/74). Scrutiny is a non-adversarial checkpoint — a precise, document-backed ASMT-11 usually prevents escalation.',
    tags: ['scrutiny', 'asmt-10', 'asmt-11', 'asmt-12', 'mismatch'],
  },
  {
    sourceType: 'ACT', section: '62', citation: 'Section 62, CGST Act, 2017',
    title: 'Section 62 — Best judgment assessment of non-filers',
    summary: 'Where a registered person fails to file returns despite a GSTR-3A notice, the officer may assess liability to best judgment (order in ASMT-13 with DRC-07 summary) within 5 years of the annual-return due date. Deemed withdrawal if valid returns are filed within 60 days of order service (further 60 days with additional late fee). Interest and late fee survive.',
    tags: ['best-judgment', 'asmt-13', 'non-filer'],
  },
  {
    sourceType: 'ACT', section: '65', citation: 'Section 65, CGST Act, 2017 read with Rule 101',
    title: 'Section 65 — Audit by tax authorities (ADT-01)',
    summary: 'Commissioner may direct audit of any registered person for a FY (or part/multiples). Notice in ADT-01 at least 15 working days prior. Audit completed within 3 months of commencement (extendable by 6 months). Findings communicated in ADT-02 within 30 days. Adverse findings typically ripen into s.73/74 proceedings — the audit-response stage is the cheapest place to resolve issues.',
    tags: ['audit', 'adt-01', 'adt-02', 'departmental-audit'],
  },
  {
    sourceType: 'ACT', section: '67', citation: 'Sections 67–70, CGST Act, 2017',
    title: 'Sections 67–70 — Inspection, search, seizure and summons',
    summary: 'Inspection/search on "reasons to believe" recorded by Joint Commissioner or above (INS-01 authorisation). Seized goods/documents receipted in INS-02. Section 70 summons carry judicial-proceeding character — statements are admissible; retraction must be prompt and reasoned. Circular 128/47/2019: all communications must bear a DIN; without it they are treated as never issued.',
    tags: ['search', 'seizure', 'summons', 's.70', 'din'],
  },
  {
    sourceType: 'ACT', section: '73', citation: 'Section 73, CGST Act, 2017',
    title: 'Section 73 — Demand: non-fraud cases (up to FY 2023-24)',
    summary: 'Tax not/short paid, erroneously refunded, or ITC wrongly availed/utilised — without fraud/suppression. SCN (DRC-01) at least 3 months before the 3-year limitation from the annual-return due date; order (DRC-07) within 3 years. Penalty: 10% of tax or ₹10,000, whichever higher. Escape hatches: pay before SCN with interest — no penalty (s.73(5)); pay within 30 days of SCN — no penalty (s.73(8)). Reply in DRC-06; personal hearing mandatory where adverse order proposed (s.75(4)).',
    tags: ['demand', 'scn', 'drc-01', 'drc-06', 'limitation', 'penalty'],
  },
  {
    sourceType: 'ACT', section: '74', citation: 'Section 74, CGST Act, 2017',
    title: 'Section 74 — Demand: fraud/suppression cases (up to FY 2023-24)',
    summary: 'Demands involving fraud, wilful misstatement or suppression of facts to evade tax. SCN at least 6 months before the 5-year limitation; order within 5 years. Graded penalty: 15% if paid before SCN, 25% within 30 days of SCN, 50% within 30 days of order, else 100%. Contesting the fraud allegation itself (mens rea, full disclosure in returns) is often the primary defence — mere non-payment or an interpretational dispute is not "suppression".',
    tags: ['demand', 'fraud', 'suppression', 'penalty', 'drc-01'],
  },
  {
    sourceType: 'ACT', section: '74A', citation: 'Section 74A, CGST Act, 2017 (Finance (No. 2) Act, 2024)',
    title: 'Section 74A — Unified demand provision (FY 2024-25 onwards)',
    summary: 'From FY 2024-25, replaces the s.73/s.74 split with a single provision: SCN within 42 months of the annual-return due date; order within 12 months of SCN (extendable 6 months). Penalty remains graded — non-fraud 10%, fraud up to 100% with reduced rates for early payment (time to pay at reduced penalty extended to 60 days). Notices for periods up to FY 2023-24 continue under s.73/74.',
    tags: ['demand', '74a', 'limitation', 'penalty'],
  },
  {
    sourceType: 'ACT', section: '75', citation: 'Section 75, CGST Act, 2017',
    title: 'Section 75 — General provisions for determination of tax',
    summary: 'Procedural safeguards in demand proceedings: opportunity of personal hearing mandatory where requested or where any adverse decision is contemplated (s.75(4)); maximum 3 adjournments; order cannot travel beyond the grounds of the SCN (s.75(7)); demand confirmed under s.74 gets re-determined under s.73 where fraud is not established (s.75(2)). Self-assessed tax declared in GSTR-1 but unpaid is directly recoverable u/s 75(12) (read with Rule 88C).',
    tags: ['natural-justice', 'hearing', 'adjournment', '75(12)'],
  },
  {
    sourceType: 'ACT', section: '78', citation: 'Sections 78–79, CGST Act, 2017',
    title: 'Sections 78–79 — Recovery of tax',
    summary: 'Recovery starts 3 months after service of order (earlier with recorded reasons). Modes: deduction from refunds, detaining goods, garnishee notices to banks/debtors (DRC-13), attachment and sale of property (DRC-16). Filing an appeal with 10% pre-deposit stays recovery of the balance (s.107(7)). Garnishee action during a live appeal window is a common ground for writ relief.',
    tags: ['recovery', 'drc-13', 'garnishee', 'attachment'],
  },
  {
    sourceType: 'ACT', section: '83', citation: 'Section 83, CGST Act, 2017',
    title: 'Section 83 — Provisional attachment of property',
    summary: 'Commissioner may provisionally attach property/bank accounts during specified proceedings to protect revenue — order in DRC-22, ceases after 1 year. Radha Krishan Industries (SC, 2021): power is "draconian", conditions must be strictly satisfied — tangible material, proportionality, and the Rule 159(5) objection mechanism must be honoured.',
    tags: ['attachment', 'bank-account', 'drc-22', 'writ'],
  },
  {
    sourceType: 'ACT', section: '107', citation: 'Section 107, CGST Act, 2017',
    title: 'Section 107 — Appeal to Appellate Authority',
    summary: 'Appeal (APL-01) within 3 months of order communication; condonable delay: 1 further month on sufficient cause. Pre-deposit: full admitted amount + 10% of disputed tax (cap ₹20 crore CGST; reduced to 10% with lower caps by Finance (No. 2) Act, 2024 for penalty-only e-way bill orders: 25% of penalty). Pre-deposit stays balance recovery. No power of remand to the adjudicating authority.',
    tags: ['appeal', 'apl-01', 'pre-deposit', 'limitation'],
  },
  {
    sourceType: 'ACT', section: '112', citation: 'Section 112, CGST Act, 2017',
    title: 'Section 112 — Appeal to GST Appellate Tribunal (GSTAT)',
    summary: 'Second appeal to GSTAT within 3 months of the s.107/108 order (Tribunal benches operationalised from 2024-25; limitation runs from the notified date for backlog orders). Additional pre-deposit of 10% of disputed tax (over the first-appeal deposit). Until GSTAT became functional, taxpayers protected by Circular 132/2/2020 (limitation) routinely approached High Courts by writ.',
    tags: ['appeal', 'tribunal', 'gstat', 'pre-deposit'],
  },
  {
    sourceType: 'ACT', section: '122', citation: 'Sections 122 & 125, CGST Act, 2017',
    title: 'Sections 122 & 125 — Penalties for specified offences; general penalty',
    summary: 'Section 122: fixed penalties for 21 specified offences (invoice without supply, ITC without receipt, failure to register, etc.) — higher of ₹10,000 or the tax involved; s.122(1A) targets beneficiaries of fake-invoice chains. Section 125: residual penalty up to ₹25,000 where no specific penalty is prescribed. Section 126: no penalty for minor breaches (tax < ₹5,000) or easily rectifiable documentation errors.',
    tags: ['penalty', 'fake-invoice', 'general-penalty'],
  },
  {
    sourceType: 'ACT', section: '129', citation: 'Sections 129–130, CGST Act, 2017',
    title: 'Sections 129–130 — Detention of goods in transit; confiscation',
    summary: 'Goods moved in contravention (typically e-way bill lapses) liable to detention: penalty 200% of tax (owner comes forward) — notice MOV-07, order MOV-09; appeal u/s 107 with 25% penalty pre-deposit. Section 130 confiscation requires intent to evade. Courts have consistently set aside detention for minor/clerical e-way bill errors without evasion intent (Circular 64/38/2018: ₹1,000 penalty for specified minor errors).',
    tags: ['e-way-bill', 'detention', 'mov-09', 'confiscation'],
  },
  {
    sourceType: 'ACT', section: '140', citation: 'Section 140, CGST Act, 2017',
    title: 'Section 140 — Transitional credit (TRAN-1/TRAN-2)',
    summary: 'Carry-forward of CENVAT/VAT credit into GST. Filco Trade Centre (SC, 2022) directed reopening of the portal for all taxpayers (Sept–Nov 2022 window). Disputes now survive mainly in verification proceedings — documentation of the pre-GST credit balance is decisive.',
    tags: ['transitional-credit', 'tran-1'],
  },
  {
    sourceType: 'ACT', section: '161', citation: 'Section 161, CGST Act, 2017',
    title: 'Section 161 — Rectification of errors apparent on the face of record',
    summary: 'Authority may rectify an error apparent on the face of the record in any order/notice — within 6 months (no limit for clerical/arithmetical errors), on its own motion or when pointed out within 3 months. A cheap remedy where a DRC-07 ignores a filed reply or contains computational errors — often worth invoking before (or alongside) an appeal.',
    tags: ['rectification', 'error-apparent'],
  },
  {
    sourceType: 'ACT', section: '168A', citation: 'Section 168A, CGST Act, 2017',
    title: 'Section 168A — Extension of time limits (force majeure)',
    summary: 'Government may extend statutory time limits on GST Council recommendation for force-majeure events. Notifications 13/2022, 9/2023 and 56/2023-CT extended s.73 limitation for FY 2017-18 to 2019-20 (COVID). Validity of these extensions — especially 56/2023 — has been challenged before multiple High Courts with divergent outcomes; the issue reached the Supreme Court (in re HCC-SEW-MEIL-AAG JV). Track the current position before conceding limitation.',
    tags: ['limitation', 'extension', 'covid', 'litigation'],
  },

  // ============================================================
  // CGST RULES, 2017 — KEY RULES
  // ============================================================
  {
    sourceType: 'RULE', section: '21', citation: 'Rule 21 & 21A, CGST Rules, 2017',
    title: 'Rules 21 & 21A — Cancellation grounds and suspension of registration',
    summary: 'Rule 21 grounds for cancellation include: business not conducted from declared place, invoices without supply, Rule 86B violation, excess ITC vs 2B in contravention of s.16, GSTR-1 vs 3B outward mismatch, and ITC availment violations. Rule 21A: suspension pending cancellation proceedings — including system-triggered suspension for significant anomalies (intimation in REG-31); no taxable supplies or refunds during suspension.',
    tags: ['registration', 'cancellation', 'suspension', 'reg-31'],
  },
  {
    sourceType: 'RULE', section: '25', citation: 'Rule 25, CGST Rules, 2017',
    title: 'Rule 25 — Physical verification of business premises',
    summary: 'Physical verification where officer deems fit (e.g. Aadhaar authentication failed or risk flags); verification report with photographs uploaded in REG-30 within 15 working days. Adverse "taxpayer not found at premises" reports underpin many retrospective cancellations and fake-firm allegations — rebut with utility bills, rent agreements, geo-tagged evidence.',
    tags: ['registration', 'verification', 'fake-firm'],
  },
  {
    sourceType: 'RULE', section: '36', citation: 'Rule 36(4), CGST Rules, 2017',
    title: 'Rule 36(4) — ITC restricted to GSTR-2B',
    summary: 'From 1 Jan 2022, ITC allowed only where the invoice/debit note is communicated in GSTR-2B (statutory backing in s.16(2)(aa)). History matters for old-period notices: no matching restriction before 9 Oct 2019; 20%→10%→5% provisional-credit era Oct 2019–Dec 2021. Notices applying 2B-matching logic to pre-2022 periods conflate the applicable regime — a strong technical defence.',
    tags: ['itc', 'gstr-2b', 'mismatch', '36(4)'],
  },
  {
    sourceType: 'RULE', section: '37', citation: 'Rules 37 & 37A, CGST Rules, 2017',
    title: 'Rules 37 & 37A — ITC reversal: 180-day non-payment; supplier non-payment of tax',
    summary: 'Rule 37: reverse ITC (with s.50 interest) proportionate to unpaid supplier consideration beyond 180 days; re-avail without time limit on payment. Rule 37A (from Dec 2022): where the supplier reported the invoice in GSTR-1 but did not file GSTR-3B for that period by 30 September following the FY, the recipient must reverse by 30 November; re-availment allowed once the supplier files.',
    tags: ['itc', 'reversal', '180-days', 'supplier-default'],
  },
  {
    sourceType: 'RULE', section: '42', citation: 'Rules 42 & 43, CGST Rules, 2017',
    title: 'Rules 42 & 43 — Apportionment of ITC (exempt vs taxable use)',
    summary: 'Formula-based reversal of common-input ITC attributable to exempt supplies and non-business use — monthly with annual true-up (interest where annual reversal exceeds monthly aggregate). Rule 43 applies the same logic to capital goods over a 60-month life. Frequent audit finding for businesses with exempt streams (interest income, alcohol, petroleum, sale of land).',
    tags: ['itc', 'reversal', 'exempt-supply', 'common-credit'],
  },
  {
    sourceType: 'RULE', section: '86A', citation: 'Rule 86A, CGST Rules, 2017',
    title: 'Rule 86A — Blocking of electronic credit ledger',
    summary: 'Commissioner (or authorised officer) may block ECL debit where "reasons to believe" credit is fraudulently availed/ineligible (supplier non-existent, invoices without supply). Restriction lapses after 1 year. Courts require recorded, independent reasons — not mechanical reliance on another officer\'s report — and have held blocking cannot exceed the credit actually available (no negative blocking; Delhi HC in Best Crop Science line of cases).',
    tags: ['itc', 'ecl-blocking', '86a', 'writ'],
  },
  {
    sourceType: 'RULE', section: '86B', citation: 'Rule 86B, CGST Rules, 2017',
    title: 'Rule 86B — Mandatory 1% cash payment',
    summary: 'Where monthly taxable turnover exceeds ₹50 lakh, at least 1% of output liability must be discharged in cash. Exceptions: income-tax payments > ₹1 lakh in each of the last two FYs (proprietor/partners/directors), refunds > ₹1 lakh received, cumulative cash payment already ≥ 1% in the FY, and government entities. Violation is a Rule 21 cancellation ground.',
    tags: ['cash-payment', '86b', 'fake-invoice'],
  },
  {
    sourceType: 'RULE', section: '88C', citation: 'Rules 88C & 88D, CGST Rules, 2017',
    title: 'Rules 88C & 88D — Automated mismatch intimations (DRC-01B / DRC-01C)',
    summary: 'Rule 88C: where GSTR-1 liability exceeds GSTR-3B by the notified threshold, portal issues DRC-01B — pay via DRC-03 or explain in Part B within 7 days; else recovery u/s 79 read with s.75(12) and GSTR-1 filing block. Rule 88D: where 2B ITC exceeds 3B-claimed ITC beyond threshold, DRC-01C — reply within 7 days; non-response blocks GSTR-1.',
    tags: ['mismatch', 'drc-01b', 'drc-01c', 'automation'],
  },
  {
    sourceType: 'RULE', section: '99', citation: 'Rule 99, CGST Rules, 2017',
    title: 'Rule 99 — Scrutiny of returns procedure',
    summary: 'Operationalises s.61: discrepancies intimated in ASMT-10 (quantifying tax/interest where possible); explanation in ASMT-11 within 30 days or such further period; acceptance recorded in ASMT-12. CBIC scrutiny SOPs (Instruction 02/2022 for FY 17-18/18-19; Instruction 02/2023 — online workflow from FY 19-20) list standard parameters: 2B vs 3B ITC, 1 vs 3B liability, RCM on 2B inward supplies vs cash payment, e-way bill vs 3B turnover, ISD credits.',
    tags: ['scrutiny', 'asmt-10', 'sop', 'parameters'],
  },
  {
    sourceType: 'RULE', section: '142', citation: 'Rule 142, CGST Rules, 2017',
    title: 'Rule 142 — Demand notices and orders (DRC series)',
    summary: 'DRC-01A: pre-SCN intimation of ascertained tax (Part A); taxpayer may pay via DRC-03 or file submissions in Part B. DRC-01: SCN summary. DRC-06: reply. DRC-07: order summary (creates the demand on the liability register). DRC-03: voluntary payment (cause "voluntary", "SCN", "audit" etc.); acknowledgment DRC-04; DRC-05 concludes proceedings. DRC-08: rectification/withdrawal of order.',
    tags: ['drc-01', 'drc-03', 'drc-06', 'drc-07', 'procedure'],
  },
  {
    sourceType: 'RULE', section: '108', citation: 'Rules 108–109A, CGST Rules, 2017',
    title: 'Rules 108–109A — Filing appeals (APL-01/APL-02)',
    summary: 'Appeal electronically in APL-01 with the order and pre-deposit proof; provisional acknowledgment immediate, final acknowledgment (APL-02) after verification — limitation-critical: where the order was uploaded on the portal, filing date is the APL-01 submission date. Certified copies within 7 days where required (self-certified copies accepted post-2022 amendment when order is on portal).',
    tags: ['appeal', 'apl-01', 'procedure'],
  },
  {
    sourceType: 'RULE', section: '96', citation: 'Rule 96(10), CGST Rules, 2017 (omitted 2024)',
    title: 'Rule 96(10) — IGST refund restriction for AA/EOU imports (omitted)',
    summary: 'Barred IGST-paid export refunds for exporters availing specified import exemptions (Advance Authorisation/EOU). Omitted by Notification 20/2024-CT (8 Oct 2024) — prospectively. Kerala HC (Sance Laboratories, 2024) had read it down as ultra vires; pending demands for past periods remain litigable — check the current state of authority.',
    tags: ['refund', 'export', 'rule-96(10)', 'advance-authorisation'],
  },

  // ============================================================
  // CIRCULARS & INSTRUCTIONS
  // ============================================================
  {
    sourceType: 'CIRCULAR', citation: 'Circular No. 183/15/2022-GST', dateOfIssue: '2022-12-27',
    title: 'Circular 183/15/2022 — ITC mismatch GSTR-3B vs GSTR-2A (FY 2017-18 & 2018-19)',
    summary: 'Prescribes verification in lieu of mechanical ITC denial for 2A-3B gaps in FY 17-18/18-19: officer verifies s.16 conditions with invoices, payment proof and — where the gap per supplier exceeds ₹5 lakh — a CA/CMA certificate; below ₹5 lakh, supplier certificate suffices. Covers supplier non-filing of GSTR-1, wrong B2C reporting, and wrong-GSTIN cases. The single most cited circular in ITC-mismatch replies.',
    tags: ['itc', 'mismatch', '2a-vs-3b', 'certificate'],
    sourceUrl: 'https://taxinformation.cbic.gov.in/',
  },
  {
    sourceType: 'CIRCULAR', citation: 'Circular No. 193/05/2023-GST', dateOfIssue: '2023-07-17',
    title: 'Circular 193/05/2023 — ITC mismatch for Apr 2019 – Dec 2021',
    summary: 'Extends Circular 183 verification methodology to 9 Oct 2019–31 Dec 2021 with the era-specific Rule 36(4) caps (20%/10%/5% provisional credit computed supplier-wise on eligible 2A credit). From 1 Jan 2022, no relaxation — s.16(2)(aa) makes 2B appearance a hard condition.',
    tags: ['itc', 'mismatch', '36(4)', 'provisional-credit'],
  },
  {
    sourceType: 'CIRCULAR', citation: 'Circular No. 170/02/2022-GST', dateOfIssue: '2022-07-06',
    title: 'Circular 170/02/2022 — Correct reporting in GSTR-3B (ineligible ITC)',
    summary: 'Mandates reporting the full 2B credit in Table 4A with ineligible/blocked/reversal amounts shown in 4B (permanent vs re-claimable buckets). Explains inter-state place-of-supply reporting in Table 3.2. Relevant when a notice alleges "excess ITC" that is actually a gross-vs-net reporting difference.',
    tags: ['gstr-3b', 'reporting', 'itc', 'table-4'],
  },
  {
    sourceType: 'CIRCULAR', citation: 'Circular No. 125/44/2019-GST', dateOfIssue: '2019-11-18',
    title: 'Circular 125/44/2019 — Master circular on refund procedure',
    summary: 'Consolidated electronic refund process: single RFD-01, documentary requirements per refund type (statements, LUT, BRC/FIRC for services), deficiency-memo practice (fresh application resets nothing on limitation for the original filing per later clarifications), disbursal via PFMS. Read with Circular 135/05/2020 (clubbing periods across FYs; refund of ITC restricted to invoices in 2A-era) and 197/09/2023.',
    tags: ['refund', 'rfd-01', 'procedure', 'lut'],
  },
  {
    sourceType: 'CIRCULAR', citation: 'Circular No. 128/47/2019-GST', dateOfIssue: '2019-12-23',
    title: 'Circular 128/47/2019 — DIN mandatory on all communications',
    summary: 'Every CBIC communication (SCNs, summons, letters, arrest memos) must bear a computer-generated Document Identification Number. A communication without DIN (absent recorded exceptional reasons regularised within 15 days) is "invalid and deemed to have never been issued". First-line procedural check on any central-tax notice.',
    tags: ['din', 'procedure', 'validity'],
  },
  {
    sourceType: 'CIRCULAR', citation: 'Instruction No. 02/2023-GST', dateOfIssue: '2023-05-26',
    title: 'Instruction 02/2023 — SOP for scrutiny of returns (FY 2019-20 onwards)',
    summary: 'Online scrutiny workflow on ACES-GST: risk-flagged GSTINs, officer issues ASMT-10 through the portal with quantified discrepancies; one notice per FY covering all parameters; timelines — ASMT-10 within the month the GSTIN is selected, ASMT-12/escalation decision within 30 days of reply. Useful to hold officers to their own SOP timelines and parameter discipline.',
    tags: ['scrutiny', 'sop', 'asmt-10', 'timelines'],
  },
  {
    sourceType: 'CIRCULAR', citation: 'Circular No. 172/04/2022-GST', dateOfIssue: '2022-07-06',
    title: 'Circular 172/04/2022 — Clarifications: DRC-03 for demands, ECL usage, perquisites',
    summary: 'Clarifies (i) electronic credit ledger can pay output tax but not RCM liability or pre-deposit—later superseded in part: pre-deposit via ECL upheld for tax demands; (ii) employer-employee perquisites under contractual terms are not "supply"; (iii) refund of unutilised ITC on account of export not hit by s.17(5) blocks unless specifically blocked.',
    tags: ['ecl', 'rcm', 'perquisites', 'clarification'],
  },
  {
    sourceType: 'CIRCULAR', citation: 'Circular No. 207/1/2024-GST', dateOfIssue: '2024-06-26',
    title: 'Circular 207/1/2024 — Monetary limits for departmental appeals',
    summary: 'Fixes thresholds below which the department shall not appeal: GSTAT ₹20 lakh, High Court ₹1 crore, Supreme Court ₹2 crore (disputed tax; principles for interest/penalty-only cases included). Cite when the department appeals a small-value favourable order.',
    tags: ['appeal', 'monetary-limit', 'department'],
  },
  {
    sourceType: 'CIRCULAR', citation: 'Circular No. 211/5/2024-GST', dateOfIssue: '2024-06-26',
    title: 'Circular 211/5/2024 — s.16(4) time limit for RCM supplies from unregistered persons',
    summary: 'For RCM supplies from unregistered suppliers where the recipient must self-invoice, the s.16(4) ITC time limit runs from the FY in which the self-invoice is issued (not the FY of supply) — provided tax is paid; delayed issuance attracts interest and possible s.122 penalty. Rescues many late-discovered RCM credits (e.g. import of services).',
    tags: ['rcm', 'itc', '16(4)', 'self-invoice'],
  },
  {
    sourceType: 'CIRCULAR', citation: 'Circular No. 64/38/2018-GST', dateOfIssue: '2018-09-14',
    title: 'Circular 64/38/2018 — Minor e-way bill errors: ₹1,000 penalty only',
    summary: 'Where the invoice accompanies the goods and the e-way bill has only minor defects (spelling errors, one/two-digit document-number errors, wrong pincode with same route, vehicle-number digit errors), proceedings u/s 129 shall not be initiated; penalty capped at ₹1,000 (₹500 CGST + ₹500 SGST) in FORM DRC-07. Core defence in transit-detention matters.',
    tags: ['e-way-bill', 'detention', 'minor-error', '129'],
  },

  // ============================================================
  // NOTIFICATIONS
  // ============================================================
  {
    sourceType: 'NOTIFICATION', citation: 'Notification No. 9/2023-CT & 56/2023-CT', dateOfIssue: '2023-12-28',
    title: 'Notifications 9/2023-CT & 56/2023-CT — s.73 limitation extensions (FY 17-18 to 19-20)',
    summary: 'Extended s.73(10) order deadlines: FY 2017-18 to 31-12-2023, FY 2018-19 to 30-04-2024 (56/2023: FY 18-19 to 31-08-2024, FY 19-20 to 31-12-2024). 56/2023 was issued without prior GST Council recommendation and has been struck down/questioned by some High Courts (e.g. Gauhati HC) and upheld/left open by others; matter travelled to the Supreme Court. Orders passed beyond un-extended limitation are challengeable — verify current status.',
    tags: ['limitation', '168a', 'covid', 'litigation'],
  },
  {
    sourceType: 'NOTIFICATION', citation: 'Notification No. 22/2024-CT', dateOfIssue: '2024-10-08',
    title: 'Notification 22/2024-CT — Special procedure to rectify s.16(4) orders',
    summary: 'Implements s.148 special procedure: taxpayers with confirmed demands solely for s.16(4) late-availment (now cured by retrospective s.16(5)/(6)) — and no appeal pending — could apply electronically within 6 months for rectification of the order. Pair with s.16(5) to unwind old 16(4) demands.',
    tags: ['16(4)', '16(5)', 'rectification', 'amnesty'],
  },
  {
    sourceType: 'NOTIFICATION', citation: 'Section 128A, CGST Act + Notification No. 21/2024-CT', dateOfIssue: '2024-10-08',
    title: 'Section 128A — Interest & penalty waiver for s.73 demands (FY 2017-18 to 2019-20)',
    summary: 'Amnesty: full waiver of interest and penalty on s.73 demands for FY 17-18, 18-19, 19-20 where the full tax is paid by the notified date (31-03-2025 for most cases; SPL-01/SPL-02 applications). Conditions: appeal/writ withdrawal; no refund of amounts already paid. For eligible legacy demands, often the cheapest exit — check whether the client paid or applied in time.',
    tags: ['amnesty', '128a', 'waiver', 'interest', 'penalty'],
  },
  {
    sourceType: 'NOTIFICATION', citation: 'Notification No. 20/2024-CT', dateOfIssue: '2024-10-08',
    title: 'Notification 20/2024-CT — Omission of Rule 96(10), 89(4A), 89(4B)',
    summary: 'Prospectively omits the export-refund restrictions for Advance Authorisation/EOU-linked imports. Combined with Sance Laboratories (Ker HC), materially weakens pending Rule 96(10) demands.',
    tags: ['refund', 'export', '96(10)'],
  },

  // ============================================================
  // CASE LAW
  // ============================================================
  {
    sourceType: 'CASE_LAW', courtLevel: 'SUPREME_COURT', citation: '(2021) 54 G.S.T.L. 257 (SC); 2021 SCC OnLine SC 1006',
    title: 'Union of India v. Bharti Airtel Ltd — GSTR-3B rectification',
    dateOfIssue: '2021-10-28',
    summary: 'SC reversed Delhi HC: GSTR-3B cannot be rectified for past periods beyond the statutory scheme; errors are to be adjusted in the return of the period when noticed. Self-assessment discipline — cited by the department against belated corrections; distinguish where the claim is grounded in s.161 rectification of orders, not returns.',
    tags: ['gstr-3b', 'rectification', 'self-assessment'],
  },
  {
    sourceType: 'CASE_LAW', courtLevel: 'SUPREME_COURT', citation: '(2021) 6 SCC 771',
    title: 'Radha Krishan Industries v. State of Himachal Pradesh — provisional attachment',
    dateOfIssue: '2021-04-20',
    summary: 'Provisional attachment u/s 83 is a "draconian" power: requires the Commissioner\'s own recorded opinion based on tangible material that attachment is necessary to protect revenue; proportionality applies; Rule 159(5) objections must be decided. Attachments routinely quashed for mechanical orders.',
    tags: ['attachment', 's.83', 'writ', 'safeguards'],
  },
  {
    sourceType: 'CASE_LAW', courtLevel: 'SUPREME_COURT', citation: '2022 SCC OnLine SC 657',
    title: 'Union of India v. Mohit Minerals Pvt Ltd — ocean freight RCM; Council recommendations',
    dateOfIssue: '2022-05-19',
    summary: 'IGST on ocean freight under RCM for CIF imports struck down — composite supply already taxed; separate levy on the importer is ultra vires. Landmark dicta: GST Council recommendations are not binding on Parliament/States — persuasive value in challenges to notification-driven levies.',
    tags: ['rcm', 'ocean-freight', 'gst-council', 'constitutional'],
  },
  {
    sourceType: 'CASE_LAW', courtLevel: 'SUPREME_COURT', citation: '2024 INSC 756; Civil Appeal 2948/2023',
    title: 'CCE v. Safari Retreats Pvt Ltd — s.17(5)(d) "plant" functionality test',
    dateOfIssue: '2024-10-03',
    summary: 'SC upheld constitutional validity of s.17(5)(c)/(d) but held "plant or machinery" in 17(5)(d) must be tested functionally — a building constructed for leasing (e.g. mall) may qualify as "plant", enabling ITC. (Note: Finance Act 2025 retrospectively substituted "plant and machinery" seeking to neutralise this — verify current position before relying.)',
    tags: ['itc', '17(5)', 'immovable-property', 'construction'],
  },
  {
    sourceType: 'CASE_LAW', courtLevel: 'SUPREME_COURT', citation: '(2022) 2 SCC 259; 2021 SCC OnLine SC 706',
    title: 'Union of India v. VKC Footsteps India Pvt Ltd — inverted duty refund',
    dateOfIssue: '2021-09-13',
    summary: 'Upheld Rule 89(5): refund of unutilised ITC for inverted duty structure is confined to input GOODS — no refund of ITC on input services. Formula validity affirmed (later amended to be less prejudicial). Governs RFD-08 disputes on inverted-duty claims.',
    tags: ['refund', 'inverted-duty', '89(5)'],
  },
  {
    sourceType: 'CASE_LAW', courtLevel: 'SUPREME_COURT', citation: '2022 SCC OnLine SC 912',
    title: 'Union of India v. Filco Trade Centre Pvt Ltd — TRAN-1/TRAN-2 window reopened',
    dateOfIssue: '2022-07-22',
    summary: 'Directed GSTN to reopen the transitional-credit portal for all taxpayers for 2 months (extended); officers to verify claims on merits. Effectively cured thousands of technical-glitch TRAN denials.',
    tags: ['transitional-credit', 'tran-1'],
  },
  {
    sourceType: 'CASE_LAW', courtLevel: 'SUPREME_COURT', citation: '2022 SCC OnLine SC 638',
    title: 'CC, CE & ST v. Northern Operating Systems Pvt Ltd — secondment of employees',
    dateOfIssue: '2022-05-19',
    summary: 'Secondment of overseas group-company employees to the Indian entity constituted manpower supply — taxable (service tax era; applied to GST RCM on import of services). Substance-over-form test on who the real employer is. CBIC Instruction 05/2023 tempers mechanical application — each arrangement must be examined on facts; s.74 cannot be invoked mechanically.',
    tags: ['rcm', 'secondment', 'import-of-services'],
  },
  {
    sourceType: 'CASE_LAW', courtLevel: 'HIGH_COURT', jurisdiction: 'Calcutta', citation: '2023 SCC OnLine Cal 2226; SLP dismissed (2023)',
    title: 'Suncraft Energy Pvt Ltd v. Assistant Commissioner — bona fide purchaser ITC',
    dateOfIssue: '2023-08-02',
    summary: 'ITC cannot be denied to a bona fide recipient for the supplier\'s failure to remit tax, without first proceeding against the supplier — except in collusion/missing-supplier cases. SC dismissed the department\'s SLP. Anchor authority (with D.Y. Beathel) for 2A/2B-mismatch replies where the recipient holds invoices and payment proof.',
    tags: ['itc', 'mismatch', 'bona-fide', 'supplier-default'],
  },
  {
    sourceType: 'CASE_LAW', courtLevel: 'HIGH_COURT', jurisdiction: 'Madras', citation: '2021 SCC OnLine Mad 12345; W.P. 2127/2021',
    title: 'D.Y. Beathel Enterprises v. State Tax Officer — recover from the seller first',
    dateOfIssue: '2021-02-24',
    summary: 'Where the recipient paid tax to the supplier who defaulted, revenue must first examine/proceed against the seller; reversing the buyer\'s ITC without confronting the seller violates natural justice. Orders quashed and remanded with direction to implead sellers.',
    tags: ['itc', 'supplier-default', 'natural-justice'],
  },
  {
    sourceType: 'CASE_LAW', courtLevel: 'HIGH_COURT', jurisdiction: 'Calcutta', citation: '2022 (56) G.S.T.L. 129 (Cal)',
    title: 'LGW Industries Ltd v. Union of India — retrospective cancellation of supplier registration',
    dateOfIssue: '2021-12-13',
    summary: 'ITC of genuine buyers cannot be denied merely because suppliers\' registrations were later cancelled retrospectively — transactions must be verified as genuine as on the transaction date (payment through banking channels, goods received). Widely followed for retrospective-cancellation notices.',
    tags: ['itc', 'retrospective-cancellation', 'fake-supplier'],
  },
  {
    sourceType: 'CASE_LAW', courtLevel: 'HIGH_COURT', jurisdiction: 'Gujarat', citation: '2022 SCC OnLine Guj 250',
    title: 'Aggarwal Dyeing & Printing Works v. State of Gujarat — cryptic SCNs invalid',
    dateOfIssue: '2022-02-24',
    summary: 'Registration-cancellation SCNs and orders that are cryptic/unreasoned (no specific allegation, no material relied upon) violate natural justice and are quashed. Applies broadly: a notice must disclose the case to be met — cite for vague REG-17/DRC-01 notices.',
    tags: ['natural-justice', 'reg-17', 'vague-scn'],
  },
  {
    sourceType: 'CASE_LAW', courtLevel: 'HIGH_COURT', jurisdiction: 'Allahabad', citation: '2024 SCC OnLine All 234 (illustrative of consistent line)',
    title: 'E-way bill / transit detention — technical breach without intent',
    dateOfIssue: '2024-01-15',
    summary: 'Consistent High Court line (Allahabad, Kerala, Telangana): detention u/s 129 unsustainable for expired/minor-defect e-way bills where there is no evidence of intent to evade (tax charged on invoice, goods match documents). Read with Circular 64/38/2018 for the ₹1,000-penalty category.',
    tags: ['e-way-bill', 'detention', '129', 'mens-rea'],
  },
  {
    sourceType: 'CASE_LAW', courtLevel: 'HIGH_COURT', jurisdiction: 'Gauhati', citation: '2024 SCC OnLine Gau (batch); WP(C) 3585/2024',
    title: 'Notification 56/2023-CT (s.168A extension) — validity challenges',
    dateOfIssue: '2024-09-19',
    summary: 'Gauhati HC struck down Notification 56/2023-CT (no prior Council recommendation); Telangana HC expressed doubts; other HCs diverged — issue pending before the Supreme Court (HCC-SEW-MEIL-AAG JV batch). Where an FY 18-19/19-20 order relies on the extended date, keep the limitation ground alive.',
    tags: ['limitation', '168a', '56/2023', 'litigation'],
  },
  {
    sourceType: 'CASE_LAW', courtLevel: 'HIGH_COURT', jurisdiction: 'Delhi', citation: '2023 SCC OnLine Del 3562',
    title: 'Association of Diplomate Doctors line — personal hearing under s.75(4) mandatory',
    dateOfIssue: '2023-06-12',
    summary: 'Consistent HC position (Delhi, Allahabad, Madras): where an adverse order is contemplated, personal hearing u/s 75(4) is mandatory even if not requested; orders passed without hearing, or where the officer ignored the filed reply, are set aside. First-line procedural defence against ex-parte DRC-07 orders.',
    tags: ['natural-justice', '75(4)', 'hearing', 'ex-parte'],
  },

  // ============================================================
  // PRESS RELEASES / PRACTICE NOTES
  // ============================================================
  {
    sourceType: 'PRESS_RELEASE', citation: 'CBIC Instruction No. 01/2023-24 (Inv.)', dateOfIssue: '2024-03-30',
    title: 'CBIC guidelines on investigations — summons discipline',
    summary: 'Investigation guidelines: prior approval for probing listed companies/PSUs on interpretational issues, no piecemeal document demands, summons not to be issued for material available on the portal, officers must not seek information not relevant to the inquiry, and investigations to conclude within one year. Cite against roving summons.',
    tags: ['summons', 'investigation', 'guidelines'],
  },
  {
    sourceType: 'PRESS_RELEASE', citation: 'GSTN Advisories (2023-24)', dateOfIssue: '2024-01-01',
    title: 'Practice note — Where notices are served on the portal',
    summary: 'Departmental notices are served under "Services → User Services → View Notices and Orders" AND under "Additional Notices and Orders" (a separate, easily missed tab). Multiple HCs have granted relief where notices sat only in "Additional Notices". Practice point: check both tabs for every GSTIN weekly; calendar every due date.',
    tags: ['portal', 'service', 'practice'],
  },
];
