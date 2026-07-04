'use client';
import { useState } from 'react';
import { toast } from 'sonner';
import { Mail, MessageSquare, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input, Textarea, Label } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Reveal, Eyebrow } from '@/components/marketing/section';

export default function ContactPage() {
  const [sent, setSent] = useState(false);
  return (
    <div className="mx-auto max-w-6xl px-5 py-20">
      <Reveal className="text-center">
        <Eyebrow>Contact</Eyebrow>
        <h1 className="mt-5 font-display text-4xl font-bold md:text-5xl">Let’s talk about your practice</h1>
        <p className="mt-4 text-muted-foreground">Questions, demos or enterprise needs — we usually reply within one business day.</p>
      </Reveal>
      <div className="mt-14 grid gap-8 md:grid-cols-[1fr_1.4fr]">
        <div className="space-y-4">
          {[
            { icon: Mail, title: 'Email', body: 'hello@taxpilot.ai' },
            { icon: MessageSquare, title: 'Sales', body: 'Book a 20-min walkthrough' },
            { icon: MapPin, title: 'Office', body: 'Pune · Bengaluru · Remote' },
          ].map((c) => (
            <Card key={c.title} className="flex items-center gap-4 p-5">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary/12 text-primary"><c.icon className="h-5 w-5" /></div>
              <div><p className="font-medium">{c.title}</p><p className="text-sm text-muted-foreground">{c.body}</p></div>
            </Card>
          ))}
        </div>
        <Card className="p-7">
          <form
            onSubmit={(e) => { e.preventDefault(); setSent(true); toast.success('Thanks — we’ll be in touch shortly.'); }}
            className="space-y-4"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div><Label>Name</Label><Input required placeholder="Your name" /></div>
              <div><Label>Work email</Label><Input required type="email" placeholder="you@firm.in" /></div>
            </div>
            <div><Label>Firm</Label><Input placeholder="Your firm’s name" /></div>
            <div><Label>How can we help?</Label><Textarea required placeholder="Tell us about your workflow…" /></div>
            <Button type="submit" className="w-full" disabled={sent}>{sent ? 'Message sent ✓' : 'Send message'}</Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
