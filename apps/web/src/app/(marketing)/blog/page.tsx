import type { Metadata } from 'next';
import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Reveal, Eyebrow } from '@/components/marketing/section';
import { formatDate } from '@/lib/utils';
import { posts } from '@/lib/blog';

export const metadata: Metadata = { title: 'Blog', description: 'Practical notes on GST notices, workflows and tax-practice operations.' };

export default function BlogPage() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-20">
      <Reveal className="text-center">
        <Eyebrow>Blog</Eyebrow>
        <h1 className="mt-5 font-display text-4xl font-bold md:text-5xl">Notes for the modern tax practice</h1>
      </Reveal>
      <div className="mt-12 grid gap-6">
        {posts.map((p, i) => (
          <Reveal key={p.slug} delay={i * 0.05}>
            <Link href={`/blog/${p.slug}`}>
              <Card className="card-hover p-7">
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <Badge tone="indigo">{p.category}</Badge>
                  <span>{formatDate(p.date)}</span><span>·</span><span>{p.readMins} min read</span>
                </div>
                <h2 className="mt-3 font-display text-2xl font-bold">{p.title}</h2>
                <p className="mt-2 text-muted-foreground">{p.excerpt}</p>
                <span className="mt-4 inline-block text-sm font-medium text-primary">Read article →</span>
              </Card>
            </Link>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
