'use client';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { api, setAccessToken } from '@/lib/api';
import { isDemo, demoUser } from '@/lib/demo';
import type { SessionUser } from '@taxpilot/shared';

interface AuthState {
  user: SessionUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (input: { orgName: string; name: string; email: string; password: string }) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    (async () => {
      if (isDemo()) { setUser(demoUser); setLoading(false); return; }
      try {
        const me = await api.get<SessionUser>('/auth/me');
        setUser(me);
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const login = async (email: string, password: string) => {
    const res = await api.post<{ user: SessionUser; accessToken: string }>('/auth/login', { email, password });
    setAccessToken(res.accessToken);
    setUser(res.user);
    router.push('/app');
  };

  const signup = async (input: { orgName: string; name: string; email: string; password: string }) => {
    const res = await api.post<{ user: SessionUser; accessToken: string }>('/auth/signup', input);
    setAccessToken(res.accessToken);
    setUser(res.user);
    router.push('/app');
  };

  const logout = async () => {
    if (!isDemo()) { try { await api.post('/auth/logout'); } catch { /* ignore */ } }
    setAccessToken(null);
    if (typeof window !== 'undefined') localStorage.removeItem('tp_demo');
    setUser(null);
    router.push('/login');
  };

  return <AuthContext.Provider value={{ user, loading, login, signup, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
