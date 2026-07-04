'use client';
import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';
import { Card } from '@/components/ui/card';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try { await api.post('/auth/forgot-password', { email }); } catch { /* do not reveal existence */ }
    setSent(true);
    toast.success('If that email exists, a reset link is on its way.');
  };
  return (
    <Card className="w-full max-w-md p-8">
      <h1 className="font-display text-2xl font-bold">Reset your password</h1>
      <p className="mt-1 text-sm text-muted-foreground">We’ll email you a secure link to set a new one.</p>
      {sent ? (
        <div className="mt-6 rounded-xl border border-border bg-muted/40 p-5 text-sm text-muted-foreground">
          Check your inbox for <span className="font-medium text-foreground">{email}</span>. The link expires in 30 minutes.
        </div>
      ) : (
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div><Label>Email</Label><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
          <Button type="submit" className="w-full">Send reset link</Button>
        </form>
      )}
      <p className="mt-6 text-center text-sm text-muted-foreground"><Link href="/login" className="font-medium text-primary hover:underline">← Back to sign in</Link></p>
    </Card>
  );
}
