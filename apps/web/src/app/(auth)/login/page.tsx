'use client';
import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';
import { useAuth } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';
import { Card } from '@/components/ui/card';

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('admin@meridian.tax');
  const [password, setPassword] = useState('Password123!');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try { await login(email, password); } catch (err: any) { toast.error(err.message ?? 'Login failed'); } finally { setLoading(false); }
  };

  const demo = () => { window.location.href = '/app?demo=1'; };

  return (
    <Card className="w-full max-w-md p-8">
      <h1 className="font-display text-2xl font-bold">Welcome back</h1>
      <p className="mt-1 text-sm text-muted-foreground">Sign in to your TaxPilot workspace.</p>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <div><Label>Email</Label><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
        <div>
          <div className="flex items-center justify-between">
            <Label>Password</Label>
            <Link href="/forgot-password" className="text-xs text-primary hover:underline">Forgot?</Link>
          </div>
          <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>
        <Button type="submit" className="w-full" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'}</Button>
      </form>
      <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />or<span className="h-px flex-1 bg-border" /></div>
      <div className="space-y-2">
        <a href="/api/v1/auth/google"><Button variant="outline" className="w-full">Continue with Google</Button></a>
        <Button variant="ghost" className="w-full" onClick={demo}>Explore the live demo →</Button>
      </div>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        New to TaxPilot? <Link href="/signup" className="font-medium text-primary hover:underline">Create a workspace</Link>
      </p>
    </Card>
  );
}
