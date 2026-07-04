// Framework-agnostic mirrors of the Prisma enums so the frontend can use them
// without importing the Prisma client. Keep in sync with schema.prisma.

export const Role = { ADMIN: 'ADMIN', PARTNER: 'PARTNER', MANAGER: 'MANAGER', STAFF: 'STAFF' } as const;
export type Role = (typeof Role)[keyof typeof Role];

export const NoticeType = {
  GSTR_3A: 'GSTR_3A', ASMT_10: 'ASMT_10', ADT_01: 'ADT_01', DRC_01A: 'DRC_01A',
  DRC_01: 'DRC_01', DRC_03: 'DRC_03', REG_17: 'REG_17', RFD_08: 'RFD_08',
  CMP_05: 'CMP_05', PMT_09: 'PMT_09', OTHER: 'OTHER',
} as const;
export type NoticeType = (typeof NoticeType)[keyof typeof NoticeType];

export const NoticeStatus = {
  UPLOADED: 'UPLOADED', PROCESSING: 'PROCESSING', PARSED: 'PARSED', UNDER_REVIEW: 'UNDER_REVIEW',
  DRAFTING: 'DRAFTING', AWAITING_CLIENT: 'AWAITING_CLIENT', FILED: 'FILED', RESOLVED: 'RESOLVED',
  CLOSED: 'CLOSED', ARCHIVED: 'ARCHIVED',
} as const;
export type NoticeStatus = (typeof NoticeStatus)[keyof typeof NoticeStatus];

export const Priority = { LOW: 'LOW', MEDIUM: 'MEDIUM', HIGH: 'HIGH', URGENT: 'URGENT' } as const;
export type Priority = (typeof Priority)[keyof typeof Priority];

export const RiskLevel = { LOW: 'LOW', MEDIUM: 'MEDIUM', HIGH: 'HIGH', CRITICAL: 'CRITICAL' } as const;
export type RiskLevel = (typeof RiskLevel)[keyof typeof RiskLevel];

export const AiAnalysisType = {
  SUMMARY: 'SUMMARY', RISK: 'RISK', LEGAL_RESEARCH: 'LEGAL_RESEARCH', DRAFT_REPLY: 'DRAFT_REPLY',
  CLIENT_EXPLANATION: 'CLIENT_EXPLANATION', PROFESSIONAL_EMAIL: 'PROFESSIONAL_EMAIL',
  REQUIRED_DOCUMENTS: 'REQUIRED_DOCUMENTS', DEFENCE_STRATEGY: 'DEFENCE_STRATEGY',
} as const;
export type AiAnalysisType = (typeof AiAnalysisType)[keyof typeof AiAnalysisType];

export const KbSourceType = {
  ACT: 'ACT', RULE: 'RULE', CIRCULAR: 'CIRCULAR', NOTIFICATION: 'NOTIFICATION',
  CASE_LAW: 'CASE_LAW', PRESS_RELEASE: 'PRESS_RELEASE',
} as const;
export type KbSourceType = (typeof KbSourceType)[keyof typeof KbSourceType];

export const CourtLevel = {
  SUPREME_COURT: 'SUPREME_COURT', HIGH_COURT: 'HIGH_COURT', AAR: 'AAR',
  AAAR: 'AAAR', TRIBUNAL: 'TRIBUNAL', DEPARTMENT: 'DEPARTMENT',
} as const;
export type CourtLevel = (typeof CourtLevel)[keyof typeof CourtLevel];

export const DeadlineType = {
  NOTICE_REPLY: 'NOTICE_REPLY', HEARING: 'HEARING', PAYMENT: 'PAYMENT',
  APPEAL: 'APPEAL', FILING: 'FILING', CUSTOM: 'CUSTOM',
} as const;
export type DeadlineType = (typeof DeadlineType)[keyof typeof DeadlineType];
