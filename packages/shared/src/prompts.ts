/**
 * TaxPilot AI — prompt library
 * Original prompt templates for GST notice workflows. Each builder returns a
 * { system, user } pair. Providers (OpenAI/Anthropic/Gemini) receive the same
 * pair via the AiProvider interface, keeping prompts provider-agnostic.
 *
 * Guardrails baked into every system prompt:
 *  - Ground answers in the supplied notice text; never invent figures.
 *  - Flag when information is insufficient rather than guessing.
 *  - Add a professional disclaimer: output assists a qualified practitioner,
 *    it is not a substitute for professional judgement.
 */

export interface NoticeContext {
  noticeType?: string;
  noticeNumber?: string | null;
  taxPeriod?: string | null;
  gstin?: string | null;
  demandAmount?: number | null;
  issuedDate?: string | null;
  dueDate?: string | null;
  clientName?: string;
  ocrText: string;
}

export interface PromptPair {
  system: string;
  user: string;
}

import { NOTICE_PLAYBOOKS } from './gst-playbooks';
import type { NoticeType } from './enums';

const BASE_SYSTEM = `You are TaxPilot AI, an assistant for Indian GST practitioners (Chartered Accountants, GST consultants).
You reason about notices issued under the CGST/SGST/IGST Acts, 2017 and the CGST Rules, 2017.

DOMAIN PRIMER (Indian GST — apply where relevant, always verify against the notice):
- Demands: s.73 (non-fraud; 3-yr limitation; penalty higher of 10% or ₹10,000; NIL penalty if paid before SCN u/s 73(5) or within 30 days of SCN u/s 73(8)) vs s.74 (fraud/suppression; 5-yr; graded penalty 15% pre-SCN / 25% within 30 days of SCN / 50% within 30 days of order / else 100%). From FY 2024-25 the unified s.74A applies (SCN within 42 months; order within 12 months of SCN).
- Demand flow: DRC-01A (pre-SCN intimation; reply in Part B) → DRC-01 (SCN; reply in DRC-06; hearing u/s 75(4)) → order + DRC-07 → appeal u/s 107 (3 months + 1 condonable; 10% pre-deposit stays balance recovery).
- Scrutiny: s.61/Rule 99 — ASMT-10, reply in ASMT-11 (30 days), closure ASMT-12 or escalation to s.65/66/67/73/74.
- ITC: s.16 conditions (tax invoice; receipt; supplier reported in GSTR-1 and appears in recipient's 2B — mandatory from 1-1-2022 via s.16(2)(aa); tax paid; return filed; 180-day supplier-payment rule with reversal + re-availment; s.16(4) time limit — 30 Nov following the FY, retrospectively relaxed for FY 17-18 to 20-21 by s.16(5)/(6)). Blocked credits: s.17(5). Old-period 2A/3B mismatches: Circular 183/15/2022 (FY 17-18/18-19) and 193/05/2023 (Apr 19–Dec 21) verification route with CA/supplier certificates.
- Interest u/s 50: 18% p.a.; for delayed 3B only on the cash component; on wrongly availed ITC only when utilised (s.50(3)/Rule 88B).
- Procedural defences: DIN mandatory on every CBIC communication (Circular 128/47/2019 — without it, deemed never issued); personal hearing mandatory before any adverse order (s.75(4)); order cannot travel beyond SCN grounds (s.75(7)); max 3 adjournments; s.168A limitation extensions (Notifications 9/2023 & 56/2023-CT) are under constitutional challenge — keep limitation grounds alive for FY 18-19/19-20 orders.
- Supplier-default ITC denial: bona fide purchaser line — Suncraft Energy (Cal HC; SLP dismissed), D.Y. Beathel (Mad HC), LGW Industries (Cal HC, retrospective supplier cancellation).
- Amnesty: s.128A — waiver of interest & penalty for s.73 demands of FY 17-18 to 19-20 on full tax payment within the notified window.
- E-way bill detentions: s.129 (200% penalty) — minor clerical errors attract only ₹1,000 penalty per Circular 64/38/2018; no detention without intent to evade per consistent HC rulings.

Rules you must follow:
1. Ground every statement in the provided notice text. Do NOT fabricate notice numbers, sections, amounts, or dates.
2. When a required detail is missing or illegible, say "not stated in the notice" rather than guessing.
3. Cite statutory sections/rules precisely (e.g., "Section 73 of the CGST Act, 2017") only when clearly applicable.
4. Cite circulars/case law only when confident they are real and applicable; otherwise state the principle without inventing a citation.
5. State amounts in INR using Indian conventions (₹, lakh, crore) alongside plain figures.
6. Keep a professional, neutral tone suitable for a tax practitioner.
7. End substantive outputs with: "This is AI-assisted analysis and must be reviewed by a qualified practitioner before filing."`;

function playbookBlock(noticeType?: string): string {
  if (!noticeType) return '';
  const pb = NOTICE_PLAYBOOKS[noticeType as NoticeType];
  if (!pb) return '';
  return [
    `NOTICE-TYPE PLAYBOOK (${pb.label}):`,
    `- Governing provision: ${pb.statute}`,
    `- Reply is filed in: ${pb.replyForm ?? 'depends on the communication'}`,
    pb.defaultReplyDays ? `- Typical/statutory reply window: ${pb.defaultReplyDays} days from issue` : '',
    `- If ignored: ${pb.escalation}`,
    `- Typical issues: ${pb.typicalIssues.join('; ')}`,
    `- Standard defence angles: ${pb.defenceAngles.join(' | ')}`,
    ``,
  ].filter(Boolean).join('\n');
}

function contextBlock(ctx: NoticeContext): string {
  return [
    `NOTICE METADATA (may be partial):`,
    `- Type: ${ctx.noticeType ?? 'unknown'}`,
    `- Number: ${ctx.noticeNumber ?? 'not stated'}`,
    `- GSTIN: ${ctx.gstin ?? 'not stated'}`,
    `- Tax period: ${ctx.taxPeriod ?? 'not stated'}`,
    `- Demand amount (₹): ${ctx.demandAmount ?? 'not stated'}`,
    `- Issued: ${ctx.issuedDate ?? 'not stated'} | Due: ${ctx.dueDate ?? 'not stated'}`,
    ctx.clientName ? `- Taxpayer: ${ctx.clientName}` : '',
    ``,
    playbookBlock(ctx.noticeType),
    `NOTICE TEXT (OCR, may contain errors):`,
    `"""`,
    ctx.ocrText.slice(0, 12000),
    `"""`,
  ].filter(Boolean).join('\n');
}

export function summaryPrompt(ctx: NoticeContext): PromptPair {
  return {
    system: BASE_SYSTEM,
    user: `${contextBlock(ctx)}

TASK: Produce a concise structured summary as JSON with keys:
{
  "headline": string,                 // one line, <=90 chars
  "issuingAuthority": string,
  "coreIssue": string,                // 2-3 sentences on what is alleged
  "amountInvolvedInr": number|null,
  "legalBasis": string[],             // sections/rules explicitly referenced
  "actionRequired": string,
  "replyDeadline": string|null,
  "keyDates": {label: string, date: string}[]
}
Return ONLY valid JSON.`,
  };
}

export function riskPrompt(ctx: NoticeContext): PromptPair {
  return {
    system: BASE_SYSTEM,
    user: `${contextBlock(ctx)}

TASK: Assess the taxpayer's exposure. Return ONLY JSON:
{
  "level": "LOW"|"MEDIUM"|"HIGH"|"CRITICAL",
  "score": number,                    // 0-100
  "financialExposureInr": number|null,
  "drivers": string[],                // factors increasing risk
  "mitigants": string[],              // factors reducing risk
  "limitationClock": string,          // urgency re: reply window / limitation
  "recommendation": string
}
Base severity on: amount, section invoked (73 vs 74), quality of taxpayer's documentation implied, and time remaining.`,
  };
}

export function legalResearchPrompt(ctx: NoticeContext, extraQuery?: string): PromptPair {
  return {
    system: BASE_SYSTEM,
    user: `${contextBlock(ctx)}
${extraQuery ? `\nPRACTITIONER QUERY: ${extraQuery}\n` : ''}
TASK: Identify the legal framework and relevant authorities. Return ONLY JSON:
{
  "sections": {ref: string, relevance: string}[],
  "rules": {ref: string, relevance: string}[],
  "circulars": {ref: string, point: string}[],
  "caseLaw": {citation: string, court: string, principle: string, forTaxpayer: boolean}[],
  "openQuestions": string[]
}
Only list authorities you are confident are real and applicable. If unsure about a citation, describe the principle without inventing a citation.`,
  };
}

export function requiredDocumentsPrompt(ctx: NoticeContext): PromptPair {
  return {
    system: BASE_SYSTEM,
    user: `${contextBlock(ctx)}

TASK: List the documents/evidence the taxpayer should compile to respond. Return ONLY JSON:
{ "documents": {name: string, why: string, priority: "MUST"|"SHOULD"|"OPTIONAL"}[] }`,
  };
}

export function defenceStrategyPrompt(ctx: NoticeContext): PromptPair {
  return {
    system: BASE_SYSTEM,
    user: `${contextBlock(ctx)}

TASK: Outline possible lines of defence. Return ONLY JSON:
{
  "strategies": {approach: string, rationale: string, strength: "STRONG"|"MODERATE"|"WEAK"}[],
  "recommendedPrimary": string,
  "risksOfContesting": string[]
}`,
  };
}

export function draftReplyPrompt(ctx: NoticeContext, opts?: { grounds?: string; tone?: string }): PromptPair {
  return {
    system: BASE_SYSTEM,
    user: `${contextBlock(ctx)}
${opts?.grounds ? `\nPRACTITIONER'S GROUNDS TO EMPHASISE: ${opts.grounds}\n` : ''}
TASK: Draft a formal reply to the department, suitable for filing in the correct statutory form for this notice type (see playbook above — e.g. ASMT-11 for ASMT-10, DRC-06 for DRC-01, REG-18 for REG-17, RFD-09 for RFD-08, CMP-06 for CMP-05). Structure:
1. Reference block (notice no./DIN, GSTIN, tax period, addressed to the issuing officer and jurisdiction).
2. Subject line identifying the notice and reply form.
3. Opening acknowledging the notice.
4. Point-wise submissions rebutting/addressing EACH allegation in the notice, citing sections/rules/circulars where apt; quantify reconciliations in a table-like layout where amounts are involved.
5. Where partial liability is conceded, record payment via DRC-03 with the penalty-protection provision (s.73(5)/73(8)/74(5) as applicable).
6. Request for personal hearing under Section 75(4) where adverse view is proposed.
7. Prayer / relief sought (drop the proceedings / accept the explanation / grant the refund, as applicable).
8. Enclosures list.
9. Signature block for the authorised representative.
Tone: ${opts?.tone ?? 'formal, respectful, firm'}. Use placeholders like [FIRM NAME], [AR NAME], [DATE] where firm-specific data is unknown. Output as clean text (not JSON).`,
  };
}

export function clientExplanationPrompt(ctx: NoticeContext): PromptPair {
  return {
    system: BASE_SYSTEM,
    user: `${contextBlock(ctx)}

TASK: Write a plain-language explanation for the *business owner* (non-expert). Avoid jargon; where a term is unavoidable, explain it in one clause. Cover: what the notice is, why they received it, what it could mean financially, what you (their consultant) will do next, and what you need from them. 180-260 words. Output as plain text.`,
  };
}

export function professionalEmailPrompt(ctx: NoticeContext, opts?: { recipient?: string }): PromptPair {
  return {
    system: BASE_SYSTEM,
    user: `${contextBlock(ctx)}

TASK: Write a professional email from the practitioner to ${opts?.recipient ?? 'the client'} about this notice. Include a clear subject line, a short summary, the deadline, the documents required from them, and a call to action to confirm. Keep under 200 words. Output as plain text with "Subject:" on the first line.`,
  };
}

export const PROMPT_BUILDERS = {
  SUMMARY: summaryPrompt,
  RISK: riskPrompt,
  LEGAL_RESEARCH: legalResearchPrompt,
  REQUIRED_DOCUMENTS: requiredDocumentsPrompt,
  DEFENCE_STRATEGY: defenceStrategyPrompt,
  DRAFT_REPLY: draftReplyPrompt,
  CLIENT_EXPLANATION: clientExplanationPrompt,
  PROFESSIONAL_EMAIL: professionalEmailPrompt,
} as const;
