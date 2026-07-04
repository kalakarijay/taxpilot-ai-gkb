import { NoticeType, NoticeStatus, Priority, RiskLevel, Role } from './enums';

// Human-friendly labels + descriptions for GST notice categories.
export const NOTICE_TYPE_META: Record<NoticeType, { label: string; description: string }> = {
  GSTR_3A: { label: 'GSTR-3A', description: 'Notice for non-filing of GST returns' },
  ASMT_10: { label: 'ASMT-10', description: 'Scrutiny notice for discrepancies in returns' },
  ADT_01: { label: 'ADT-01', description: 'Notice for conducting departmental audit' },
  DRC_01A: { label: 'DRC-01A', description: 'Intimation of tax ascertained before SCN' },
  DRC_01: { label: 'DRC-01', description: 'Show cause notice / demand of tax' },
  DRC_03: { label: 'DRC-03', description: 'Voluntary payment / intimation' },
  REG_17: { label: 'REG-17', description: 'SCN for cancellation of registration' },
  RFD_08: { label: 'RFD-08', description: 'Show cause for rejection of refund' },
  CMP_05: { label: 'CMP-05', description: 'SCN on eligibility for composition scheme' },
  PMT_09: { label: 'PMT-09', description: 'Transfer of amount within electronic cash ledger' },
  OTHER: { label: 'Other', description: 'Uncategorised communication' },
};

export const NOTICE_STATUS_META: Record<NoticeStatus, { label: string; tone: string }> = {
  UPLOADED: { label: 'Uploaded', tone: 'slate' },
  PROCESSING: { label: 'Processing', tone: 'blue' },
  PARSED: { label: 'Parsed', tone: 'indigo' },
  UNDER_REVIEW: { label: 'Under review', tone: 'amber' },
  DRAFTING: { label: 'Drafting reply', tone: 'violet' },
  AWAITING_CLIENT: { label: 'Awaiting client', tone: 'orange' },
  FILED: { label: 'Filed', tone: 'cyan' },
  RESOLVED: { label: 'Resolved', tone: 'emerald' },
  CLOSED: { label: 'Closed', tone: 'green' },
  ARCHIVED: { label: 'Archived', tone: 'gray' },
};

export const PRIORITY_META: Record<Priority, { label: string; tone: string; weight: number }> = {
  LOW: { label: 'Low', tone: 'slate', weight: 1 },
  MEDIUM: { label: 'Medium', tone: 'blue', weight: 2 },
  HIGH: { label: 'High', tone: 'amber', weight: 3 },
  URGENT: { label: 'Urgent', tone: 'red', weight: 4 },
};

export const RISK_META: Record<RiskLevel, { label: string; tone: string; score: number }> = {
  LOW: { label: 'Low risk', tone: 'emerald', score: 25 },
  MEDIUM: { label: 'Medium risk', tone: 'amber', score: 50 },
  HIGH: { label: 'High risk', tone: 'orange', score: 75 },
  CRITICAL: { label: 'Critical risk', tone: 'red', score: 95 },
};

export const ROLE_META: Record<Role, { label: string; rank: number; description: string }> = {
  ADMIN: { label: 'Admin', rank: 4, description: 'Full control including billing and team' },
  PARTNER: { label: 'Partner', rank: 3, description: 'Sees all clients, manages managers' },
  MANAGER: { label: 'Manager', rank: 2, description: 'Manages a team and a client book' },
  STAFF: { label: 'Staff', rank: 1, description: 'Works assigned notices' },
};

export const INDIAN_STATES = [
  'Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat','Haryana',
  'Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur',
  'Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana',
  'Tripura','Uttar Pradesh','Uttarakhand','West Bengal','Delhi','Jammu and Kashmir','Ladakh',
  'Puducherry','Chandigarh','Andaman and Nicobar Islands','Dadra and Nagar Haveli and Daman and Diu','Lakshadweep',
] as const;

// GSTIN format: 2-digit state + 10-char PAN + entity/Z/checksum.
export const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
export const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;

export const PLANS = [
  { code: 'starter', name: 'Starter', priceInr: 1499, aiCredits: 100, seats: 2,
    highlights: ['100 AI credits / month', '2 team seats', 'PDF exports', 'Knowledge base'] },
  { code: 'pro', name: 'Professional', priceInr: 3999, aiCredits: 500, seats: 8, popular: true,
    highlights: ['500 AI credits / month', '8 team seats', 'PDF · DOCX · Excel exports', 'Bulk upload', 'WhatsApp reminders'] },
  { code: 'firm', name: 'Firm', priceInr: 9999, aiCredits: 2500, seats: 30,
    highlights: ['2,500 AI credits / month', '30 team seats', 'SSO', 'Audit export', 'Priority support'] },
] as const;

export const API_VERSION = 'v1';
export const APP_NAME = 'TaxPilot AI';
