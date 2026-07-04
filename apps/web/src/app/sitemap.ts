import type { MetadataRoute } from 'next';
import { posts } from '@/lib/blog';
export default function sitemap(): MetadataRoute.Sitemap {
  const base = 'https://taxpilot.ai';
  const routes = ['', '/features', '/pricing', '/faq', '/about', '/contact', '/blog', '/legal/privacy', '/legal/terms', '/legal/cookies'];
  return [
    ...routes.map((r) => ({ url: `${base}${r}`, lastModified: new Date() })),
    ...posts.map((p) => ({ url: `${base}/blog/${p.slug}`, lastModified: new Date(p.date) })),
  ];
}
