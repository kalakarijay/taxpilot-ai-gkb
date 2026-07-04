import { Reveal } from '@/components/marketing/section';

export function LegalDoc({ title, updated, sections }: { title: string; updated: string; sections: { h: string; p: string[] }[] }) {
  return (
    <div className="mx-auto max-w-3xl px-5 py-20">
      <Reveal>
        <h1 className="font-display text-4xl font-bold">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">Last updated: {updated}</p>
        <div className="mt-4 rounded-xl border border-border bg-card/50 p-4 text-sm text-muted-foreground">
          This is a template provided with the TaxPilot AI starter and must be reviewed by your own counsel before production use.
        </div>
      </Reveal>
      <div className="mt-10 space-y-8">
        {sections.map((s, i) => (
          <Reveal key={s.h} delay={i * 0.02}>
            <section>
              <h2 className="font-display text-xl font-semibold">{s.h}</h2>
              <div className="mt-3 space-y-3 text-sm leading-relaxed text-muted-foreground">
                {s.p.map((para, j) => <p key={j}>{para}</p>)}
              </div>
            </section>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
