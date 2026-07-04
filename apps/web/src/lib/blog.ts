// Original blog content bundled for the marketing site (no CMS dependency).
export interface Post {
  slug: string; title: string; excerpt: string; date: string; readMins: number; category: string; body: string[];
}

export const posts: Post[] = [
  {
    slug: 'reading-asmt-10-faster',
    title: 'A calmer way to handle an ASMT-10 scrutiny notice',
    excerpt: 'ITC-mismatch scrutiny notices arrive in bulk each quarter. Here is a repeatable workflow to triage and respond without the last-minute scramble.',
    date: '2026-05-18', readMins: 6, category: 'Workflows',
    body: [
      'ASMT-10 is an intimation of discrepancies found during scrutiny of returns. The most common trigger is a difference between input tax credit claimed in GSTR-3B and the auto-populated GSTR-2B. On their own, these differences are often timing-related — a supplier filing late shifts credit into the next period.',
      'The trap is volume. When dozens land in the same window, the genuinely risky ones — large amounts, repeated quarters, or a Section 74 flavour — get the same attention as routine timing gaps. A triage step fixes this: score each notice by amount, section invoked and reply window, then work the queue in risk order.',
      'Once triaged, the response is mechanical: reconcile 3B against 2B, attach the supporting invoices and payment proofs, and where a portion is genuinely ineligible, reverse it via DRC-03 while contesting the rest. Documenting the reconciliation clearly is usually what closes the file.',
      'The point of automation here is not to remove judgement but to remove typing. Extraction, summarisation and a first-draft reconciliation letter can all be produced in seconds, leaving the practitioner to verify figures and decide strategy.',
    ],
  },
  {
    slug: 'section-73-vs-74',
    title: 'Section 73 vs 74: why the wording of a notice changes everything',
    excerpt: 'The same demand under Section 73 and Section 74 carries very different penalties and limitation. Spotting which one you are dealing with is step zero.',
    date: '2026-04-02', readMins: 5, category: 'Law',
    body: [
      'Section 73 of the CGST Act deals with tax not paid or short paid without any element of fraud or wilful misstatement. Section 74 covers the same shortfall where fraud or suppression is alleged. The distinction drives both the penalty exposure and the limitation period available to the department.',
      'For the taxpayer, identifying the section early shapes the entire defence. A Section 74 allegation invites a rebuttal of the fraud element itself, not just the quantum. Treating a 74 like a 73 can waste the reply on figures while conceding the more damaging characterisation.',
      'A good intake process surfaces the section on the first pass and links it to the relevant authorities, so the drafter starts from the correct footing rather than discovering it late.',
    ],
  },
  {
    slug: 'deadlines-that-dont-slip',
    title: 'Deadlines that do not slip: designing a reminder system for a firm',
    excerpt: 'Reply windows are short and unforgiving. A layered reminder system keeps a whole team ahead of every due date.',
    date: '2026-03-11', readMins: 4, category: 'Operations',
    body: [
      'Most missed deadlines are not knowledge failures — they are tracking failures. A notice is read, understood, and then buried under the next twenty. The fix is to compute the reply window at intake and attach it to a shared calendar the moment the notice is parsed.',
      'Layering reminders across channels — an in-app nudge, an email a day before, and a WhatsApp message to the responsible staff member — turns a single point of failure into three. Recurring obligations get their own cadence so nothing depends on memory.',
      'The measure of a good system is boring: every due date has an owner, a reminder, and an audit trail showing it was actioned.',
    ],
  },
];

export const getPost = (slug: string) => posts.find((p) => p.slug === slug);
