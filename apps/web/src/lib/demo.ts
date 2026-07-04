// Demo-mode fixtures. When demo mode is active (?demo=1 or NEXT_PUBLIC_DEMO=1),
// data hooks return these instead of calling the API, so the full app is
// browsable with no backend running. Mirrors the DB seed.
export function isDemo(): boolean {
  if (process.env.NEXT_PUBLIC_DEMO === '1') return true;
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  if (params.get('demo') === '1') { localStorage.setItem('tp_demo', '1'); return true; }
  return localStorage.getItem('tp_demo') === '1';
}

export const demoUser = { id: 'u_admin', orgId: 'org_demo', email: 'admin@meridian.tax', name: 'Aarav Mehta', role: 'ADMIN' as const, avatarUrl: null };

export const demoDashboard = {
  clients: 5, noticesTotal: 6, noticesPending: 4, noticesResolved: 1, deadlinesThisWeek: 3,
  aiCreditsUsed: 128, aiCreditsTotal: 500, revenueThisMonthInr: 39999,
  noticesByStatus: [
    { status: 'UNDER_REVIEW', count: 1 }, { status: 'DRAFTING', count: 1 }, { status: 'PARSED', count: 1 },
    { status: 'AWAITING_CLIENT', count: 1 }, { status: 'RESOLVED', count: 1 }, { status: 'UPLOADED', count: 1 },
  ],
  noticesByType: [
    { type: 'ASMT_10', count: 1 }, { type: 'DRC_01', count: 1 }, { type: 'GSTR_3A', count: 1 },
    { type: 'REG_17', count: 1 }, { type: 'RFD_08', count: 1 }, { type: 'ADT_01', count: 1 },
  ],
  weeklyActivity: [
    { day: 'Mon', uploaded: 2, resolved: 1 }, { day: 'Tue', uploaded: 3, resolved: 2 }, { day: 'Wed', uploaded: 1, resolved: 1 },
    { day: 'Thu', uploaded: 4, resolved: 2 }, { day: 'Fri', uploaded: 2, resolved: 3 }, { day: 'Sat', uploaded: 1, resolved: 0 }, { day: 'Sun', uploaded: 0, resolved: 1 },
  ],
};

const daysFromNow = (d: number) => new Date(Date.now() + d * 864e5).toISOString();

export const demoClients = [
  { id: 'c1', businessName: 'Nimbus Retail Pvt Ltd', gstin: '27AAACN4321F1Z9', pan: 'AAACN4321F', city: 'Pune', state: 'Maharashtra', manager: { id: 'm1', name: 'Rohit Sharma' }, tags: [], _count: { notices: 2 } },
  { id: 'c2', businessName: 'Zephyr Logistics LLP', gstin: '29AAECZ8765K1Z2', pan: 'AAECZ8765K', city: 'Bengaluru', state: 'Karnataka', manager: { id: 'm1', name: 'Rohit Sharma' }, tags: [], _count: { notices: 1 } },
  { id: 'c3', businessName: 'Aurora Textiles', gstin: '24AAFCA1122M1Z7', pan: 'AAFCA1122M', city: 'Surat', state: 'Gujarat', manager: { id: 'p1', name: 'Priya Nair' }, tags: [], _count: { notices: 1 } },
  { id: 'c4', businessName: 'Kettle & Co Foods', gstin: '33AAGCK5566P1Z1', pan: 'AAGCK5566P', city: 'Chennai', state: 'Tamil Nadu', manager: { id: 'm1', name: 'Rohit Sharma' }, tags: [], _count: { notices: 1 } },
  { id: 'c5', businessName: 'Vertex Software Services', gstin: '36AAHCV7788Q1Z4', pan: 'AAHCV7788Q', city: 'Hyderabad', state: 'Telangana', manager: { id: 'p1', name: 'Priya Nair' }, tags: [], _count: { notices: 1 } },
];

export const demoNotices = [
  { id: 'n1', noticeNumber: 'ZA2709240001234', noticeType: 'ASMT_10', taxPeriod: 'Apr 2023 - Mar 2024', status: 'UNDER_REVIEW', priority: 'HIGH', riskLevel: 'HIGH', demandAmount: '842000', dueDate: daysFromNow(12), client: { id: 'c1', businessName: 'Nimbus Retail Pvt Ltd', gstin: '27AAACN4321F1Z9' }, assignee: { id: 's1', name: 'Sneha Iyer', avatarUrl: null }, tags: [], _count: { analyses: 2, documents: 1, comments: 1 } },
  { id: 'n2', noticeNumber: 'ZD2909240005678', noticeType: 'DRC_01', taxPeriod: 'Jul 2023 - Sep 2023', status: 'DRAFTING', priority: 'URGENT', riskLevel: 'CRITICAL', demandAmount: '2156000', dueDate: daysFromNow(5), client: { id: 'c2', businessName: 'Zephyr Logistics LLP', gstin: '29AAECZ8765K1Z2' }, assignee: { id: 'm1', name: 'Rohit Sharma', avatarUrl: null }, tags: [{ tag: { name: 'Urgent', color: '#ef4444' } }], _count: { analyses: 1, documents: 1, comments: 0 } },
  { id: 'n3', noticeNumber: 'ZG2409240009012', noticeType: 'GSTR_3A', taxPeriod: 'Feb 2024', status: 'PARSED', priority: 'MEDIUM', riskLevel: 'LOW', demandAmount: null, dueDate: daysFromNow(20), client: { id: 'c3', businessName: 'Aurora Textiles', gstin: '24AAFCA1122M1Z7' }, assignee: { id: 's1', name: 'Sneha Iyer', avatarUrl: null }, tags: [], _count: { analyses: 0, documents: 1, comments: 0 } },
  { id: 'n4', noticeNumber: 'ZR3309240003456', noticeType: 'REG_17', taxPeriod: '-', status: 'AWAITING_CLIENT', priority: 'HIGH', riskLevel: 'HIGH', demandAmount: null, dueDate: daysFromNow(3), client: { id: 'c4', businessName: 'Kettle & Co Foods', gstin: '33AAGCK5566P1Z1' }, assignee: { id: 'm1', name: 'Rohit Sharma', avatarUrl: null }, tags: [], _count: { analyses: 0, documents: 1, comments: 2 } },
  { id: 'n5', noticeNumber: 'ZF3609240007890', noticeType: 'RFD_08', taxPeriod: 'Oct 2023 - Dec 2023', status: 'RESOLVED', priority: 'LOW', riskLevel: 'MEDIUM', demandAmount: '315000', dueDate: daysFromNow(-4), client: { id: 'c5', businessName: 'Vertex Software Services', gstin: '36AAHCV7788Q1Z4' }, assignee: { id: 's1', name: 'Sneha Iyer', avatarUrl: null }, tags: [{ tag: { name: 'Refund', color: '#10b981' } }], _count: { analyses: 3, documents: 2, comments: 1 } },
  { id: 'n6', noticeNumber: null, noticeType: 'ADT_01', taxPeriod: 'FY 2022-23', status: 'UPLOADED', priority: 'MEDIUM', riskLevel: null, demandAmount: null, dueDate: daysFromNow(30), client: { id: 'c1', businessName: 'Nimbus Retail Pvt Ltd', gstin: '27AAACN4321F1Z9' }, assignee: null, tags: [], _count: { analyses: 0, documents: 1, comments: 0 } },
];

export const demoDeadlines = demoNotices.filter((n) => n.dueDate).map((n, i) => ({
  id: `d${i}`, title: `Reply to ${n.noticeType} — ${n.client.businessName}`, type: 'NOTICE_REPLY',
  status: n.status === 'RESOLVED' ? 'DONE' : 'OPEN', dueAt: n.dueDate,
  client: { businessName: n.client.businessName }, notice: { noticeNumber: n.noticeNumber, noticeType: n.noticeType },
}));

export const demoKb = [
  { id: 'k1', sourceType: 'ACT', title: 'Section 73 — Determination of tax not paid (non-fraud)', citation: 'Section 73, CGST Act 2017', section: '73', summary: 'Empowers the proper officer to determine tax not paid / short paid without fraud. Reply window and penalty structure defined.', courtLevel: null },
  { id: 'k2', sourceType: 'ACT', title: 'Section 74 — Determination of tax not paid (fraud/suppression)', citation: 'Section 74, CGST Act 2017', section: '74', summary: 'Higher penalties and extended limitation where non-payment involves fraud or wilful misstatement.', courtLevel: null },
  { id: 'k3', sourceType: 'CIRCULAR', title: 'Circular 183/15/2022 — ITC mismatch GSTR-3B vs 2A', citation: 'Circular No. 183/15/2022-GST', section: null, summary: 'Clarifies handling of ITC differences between GSTR-3B and GSTR-2A for FY 2017-18 and 2018-19.', courtLevel: null },
  { id: 'k4', sourceType: 'CASE_LAW', title: 'Suncraft Energy Pvt Ltd v. Assistant Commissioner', citation: '2023 (78) G.S.T.L. 41 (Cal.)', section: null, summary: 'ITC cannot be denied to a bona fide purchaser solely for supplier default without inquiry.', courtLevel: 'HIGH_COURT' },
  { id: 'k5', sourceType: 'CASE_LAW', title: 'Bharti Airtel Ltd v. Union of India', citation: '2021 (54) G.S.T.L. 257 (SC)', section: null, summary: 'Supreme Court on rectification of GSTR-3B; scope of self-assessment corrections.', courtLevel: 'SUPREME_COURT' },
];

export const demoAnalyses = [
  { id: 'a1', type: 'SUMMARY', createdAt: new Date().toISOString(), resultText: 'Scrutiny notice under Section 61 flagging ITC mismatch between GSTR-3B and GSTR-2B for FY 2023-24. Proposed liability ₹8.42L.', result: { headline: 'ITC mismatch scrutiny (Sec 61)', coreIssue: 'Excess ITC claimed vs auto-populated 2B; reconciliation sought.', amountInvolvedInr: 842000, legalBasis: ['Section 61, CGST Act', 'Rule 99, CGST Rules'] } },
  { id: 'a2', type: 'RISK', createdAt: new Date().toISOString(), resultText: 'HIGH — mismatch is genuine for 2 of 4 quarters; partial reversal likely required.', result: { level: 'HIGH', score: 72, drivers: ['ITC mismatch across 2 quarters', 'Short reply window'], mitigants: ['Vendor invoices available'], recommendation: 'Reconcile ITC, reverse ineligible portion via DRC-03, contest the balance.' } },
];
