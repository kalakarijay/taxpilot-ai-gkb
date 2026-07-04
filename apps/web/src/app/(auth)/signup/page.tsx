'use client';
import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';
import { useAuth } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';
import { Card } from '@/components/ui/card';

export default function SignupPage() {
  const { signup } = useAuth();
  const [form, setForm] = useState({ orgName: '', name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try { await signup(form); } catch (err: any) { toast.error(err.message ?? 'Sign up failed'); } finally { setLoading(false); }
  };

  return (
    <Card className="w-full max-w-md p-8">
      <h1 className="font-display text-2xl font-bold">Create your workspace</h1>
      <p className="mt-1 text-sm text-muted-foreground">Free for 14 days. No credit card required.</p>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <div><Label>Firm name</Label><Input value={form.orgName} onChange={set('orgName')} placeholder="e.g. Meridian Tax Associates" required /></div>
        <div><Label>Your name</Label><Input value={form.name} onChange={set('name')} required /></div>
        <div><Label>Work email</Label><Input type="email" value={form.email} onChange={set('email')} required /></div>
        <div><Label>Password</Label><Input type="password" value={form.password} onChange={set('password')} placeholder="8+ chars, upper, lower, number" required /></div>
        <Button type="submit" className="w-full" disabled={loading}>{loading ? 'Creating…' : 'Create workspace'}</Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account? <Link href="/login" className="font-medium text-primary hover:underline">Sign in</Link>
      </p>
    </Card>
  );
}
