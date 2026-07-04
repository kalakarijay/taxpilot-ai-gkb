import Link from 'next/link';
import { Logo } from './logo';

const groups = [
  { title: 'Product', links: [['/features', 'Features'], ['/pricing', 'Pricing'], ['/faq', 'FAQ'], ['/app', 'Open app']] },
  { title: 'Company', links: [['/about', 'About'], ['/blog', 'Blog'], ['/contact', 'Contact']] },
  { title: 'Legal', links: [['/legal/privacy', 'Privacy'], ['/legal/terms', 'Terms'], ['/legal/cookies', 'Cookies']] },
];

export function Footer() {
  return (
    <footer className="border-t border-border bg-card/40">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-[1.5fr_repeat(3,1fr)]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm text-muted-foreground">
            The AI copilot that reads GST notices, scores risk and drafts replies — so your practice responds in minutes, not days.
          </p>
        </div>
        {groups.map((g) => (
          <div key={g.title}>
            <h4 className="mb-3 text-sm font-semibold">{g.title}</h4>
            <ul className="space-y-2">
              {g.links.map(([href, label]) => (
                <li key={href}><Link href={href} className="text-sm text-muted-foreground hover:text-foreground">{label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-5 py-6 text-sm text-muted-foreground md:flex-row">
          <p>© {new Date().getFullYear()} TaxPilot AI. Built for tax professionals.</p>
          <p>Not affiliated with any government body. AI output requires practitioner review.</p>
        </div>
      </div>
    </footer>
  );
}
