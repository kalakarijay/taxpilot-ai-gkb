'use client';
import { Suspense, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { setAccessToken } from '@/lib/api';

function CallbackInner() {
  const router = useRouter();
  const params = useSearchParams();
  useEffect(() => {
    const token = params.get('token');
    if (token) { setAccessToken(token); router.replace('/app'); } else router.replace('/login');
  }, [params, router]);
  return <div className="flex min-h-screen items-center justify-center text-muted-foreground">Signing you in…</div>;
}

export default function AuthCallbackPage() {
  return <Suspense><CallbackInner /></Suspense>;
}
