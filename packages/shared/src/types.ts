// Shared API contract types (transport shapes) used by web + api.

export interface ApiError {
  statusCode: number;
  message: string | string[];
  error?: string;
}

export interface Paginated<T> {
  data: T[];
  meta: { page: number; pageSize: number; total: number; totalPages: number };
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface SessionUser {
  id: string;
  orgId: string;
  email: string;
  name: string;
  role: import('./enums').Role;
  avatarUrl?: string | null;
}

export interface DashboardStats {
  clients: number;
  noticesTotal: number;
  noticesPending: number;
  noticesResolved: number;
  deadlinesThisWeek: number;
  aiCreditsUsed: number;
  aiCreditsTotal: number;
  revenueThisMonthInr: number;
  noticesByStatus: { status: string; count: number }[];
  noticesByType: { type: string; count: number }[];
  weeklyActivity: { day: string; uploaded: number; resolved: number }[];
}
