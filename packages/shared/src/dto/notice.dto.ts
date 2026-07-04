import { z } from 'zod';
import { NoticeType, NoticeStatus, Priority } from '../enums';

export const createNoticeSchema = z.object({
  clientId: z.string().cuid(),
  noticeType: z.nativeEnum(NoticeType).optional(),
  noticeNumber: z.string().max(60).optional(),
  taxPeriod: z.string().max(60).optional(),
  documentId: z.string().cuid().optional(), // already-uploaded source file
});
export type CreateNoticeInput = z.infer<typeof createNoticeSchema>;

export const updateNoticeSchema = z.object({
  noticeType: z.nativeEnum(NoticeType).optional(),
  noticeNumber: z.string().max(60).optional(),
  taxPeriod: z.string().max(60).optional(),
  officerName: z.string().max(120).optional(),
  demandAmount: z.number().nonnegative().optional(),
  issuedDate: z.string().datetime().optional(),
  dueDate: z.string().datetime().optional(),
  status: z.nativeEnum(NoticeStatus).optional(),
  priority: z.nativeEnum(Priority).optional(),
  assigneeId: z.string().cuid().nullable().optional(),
});
export type UpdateNoticeInput = z.infer<typeof updateNoticeSchema>;

export const analyzeNoticeSchema = z.object({
  types: z.array(z.enum([
    'SUMMARY', 'RISK', 'LEGAL_RESEARCH', 'DRAFT_REPLY',
    'CLIENT_EXPLANATION', 'PROFESSIONAL_EMAIL', 'REQUIRED_DOCUMENTS', 'DEFENCE_STRATEGY',
  ])).min(1),
  grounds: z.string().max(4000).optional(),
});
export type AnalyzeNoticeInput = z.infer<typeof analyzeNoticeSchema>;

export const listNoticeQuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  pageSize: z.coerce.number().min(1).max(100).default(20),
  status: z.nativeEnum(NoticeStatus).optional(),
  priority: z.nativeEnum(Priority).optional(),
  clientId: z.string().cuid().optional(),
  assigneeId: z.string().cuid().optional(),
  search: z.string().max(120).optional(),
  sort: z.enum(['dueDate', 'createdAt', 'priority']).default('dueDate'),
  order: z.enum(['asc', 'desc']).default('asc'),
});
export type ListNoticeQuery = z.infer<typeof listNoticeQuerySchema>;
