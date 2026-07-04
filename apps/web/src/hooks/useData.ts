'use client';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import * as demo from '@/lib/demo';

// Each hook returns live API data, or demo fixtures when demo mode is on.
const withDemo = <T,>(key: string[], fetcher: () => Promise<unknown>, demoValue: T) =>
  useQuery({ queryKey: key, queryFn: () => (demo.isDemo() ? Promise.resolve(demoValue) : fetcher()) as Promise<T> });

export const useDashboard = () => withDemo(['dashboard'], () => api.get('/dashboard/stats'), demo.demoDashboard);
export const useRecentNotices = () => withDemo(['recent-notices'], () => api.get('/dashboard/recent-notices'), demo.demoNotices.slice(0, 6));
export const useUpcomingDeadlines = () => withDemo(['upcoming-deadlines'], () => api.get('/dashboard/upcoming-deadlines'), demo.demoDeadlines.filter((d) => d.status === 'OPEN'));

export const useClients = (search = '') =>
  withDemo(['clients', search], () => api.get(`/clients?search=${encodeURIComponent(search)}`), { data: demo.demoClients, meta: { page: 1, pageSize: 20, total: demo.demoClients.length, totalPages: 1 } });

export const useNotices = (query = '') =>
  withDemo(['notices', query], () => api.get(`/notices?${query}`), { data: demo.demoNotices, meta: { page: 1, pageSize: 20, total: demo.demoNotices.length, totalPages: 1 } });

export const useNotice = (id: string) =>
  withDemo(['notice', id], () => api.get(`/notices/${id}`), { ...demo.demoNotices.find((n) => n.id === id), analyses: demo.demoAnalyses, documents: [], comments: [], client: demo.demoClients[0] });

export const useAnalyses = (noticeId: string) =>
  withDemo(['analyses', noticeId], () => api.get(`/notices/${noticeId}/analyses`), demo.demoAnalyses);

export const useDeadlines = () => withDemo(['deadlines'], () => api.get('/deadlines'), demo.demoDeadlines);

export const useKnowledgeBase = (q = '') =>
  withDemo(['kb', q], () => api.get(`/knowledge-base?q=${encodeURIComponent(q)}`), { data: demo.demoKb, meta: { page: 1, pageSize: 20, total: demo.demoKb.length, totalPages: 1 } });

export const useBilling = () =>
  withDemo(['billing'], () => api.get('/billing/overview'), {
    subscription: { plan: { name: 'Professional', aiCreditsMonth: 500, priceCentsInr: 399900 }, status: 'ACTIVE', currentPeriodEnd: new Date(Date.now() + 20 * 864e5).toISOString() },
    invoices: [{ id: 'i1', number: 'INV-2026-0001', status: 'PAID', amountCents: 399900, issuedAt: new Date(Date.now() - 10 * 864e5).toISOString() }],
    creditBalance: 372, plans: [],
  });

export const useTeam = () =>
  withDemo(['team'], () => api.get('/team'), [
    { id: 'u1', name: 'Aarav Mehta', email: 'admin@meridian.tax', role: 'ADMIN', status: 'ACTIVE', lastLoginAt: new Date().toISOString() },
    { id: 'u2', name: 'Priya Nair', email: 'partner@meridian.tax', role: 'PARTNER', status: 'ACTIVE', lastLoginAt: new Date(Date.now() - 864e5).toISOString() },
    { id: 'u3', name: 'Rohit Sharma', email: 'manager@meridian.tax', role: 'MANAGER', status: 'ACTIVE', lastLoginAt: new Date(Date.now() - 2 * 864e5).toISOString() },
    { id: 'u4', name: 'Sneha Iyer', email: 'staff@meridian.tax', role: 'STAFF', status: 'ACTIVE', lastLoginAt: new Date(Date.now() - 3 * 864e5).toISOString() },
  ]);

export const useAdminStats = () =>
  withDemo(['admin-stats'], () => api.get('/admin/stats'), { users: 4, clients: 5, notices: 6, analyses: 12, revenueInr: 39999, auditEventsToday: 27 });

export const useAuditLogs = () =>
  withDemo(['audit'], () => api.get('/admin/audit-logs'), [
    { id: 'al1', action: 'notice.upload', actor: { name: 'Sneha Iyer' }, createdAt: new Date().toISOString() },
    { id: 'al2', action: 'ai.analyze', actor: { name: 'Rohit Sharma' }, createdAt: new Date(Date.now() - 36e5).toISOString() },
    { id: 'al3', action: 'auth.login', actor: { name: 'Aarav Mehta' }, createdAt: new Date(Date.now() - 72e5).toISOString() },
  ]);
