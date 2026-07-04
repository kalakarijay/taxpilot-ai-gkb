import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { formatDate } from '@/lib/utils';
import { getPost, posts } from '@/lib/blog';

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  return post ? { title: post.title, description: post.excerpt } : { title: 'Article' };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();
  return (
    <article className="mx-auto max-w-3xl px-5 py-20">
      <Link href="/blog" className="text-sm text-muted-foreground hover:text-foreground">← All articles</Link>
      <div className="mt-6 flex items-center gap-3 text-xs text-muted-foreground">
        <Badge tone="indigo">{post.category}</Badge>
        <span>{formatDate(post.date)}</span><span>·</span><span>{post.readMins} min read</span>
      </div>
      <h1 className="mt-4 font-display text-4xl font-bold leading-tight">{post.title}</h1>
      <p className="mt-4 text-lg text-muted-foreground">{post.excerpt}</p>
      <div className="mt-8 space-y-5 leading-relaxed text-foreground/90">
        {post.body.map((para, i) => <p key={i}>{para}</p>)}
      </div>
      <div className="mt-10 rounded-2xl border border-border bg-card/50 p-5 text-sm text-muted-foreground">
        This article is general information, not legal or tax advice. Always review AI-assisted output before filing.
      </div>
    </article>
  );
}
