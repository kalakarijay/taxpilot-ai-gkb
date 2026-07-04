# AI Prompt Library

Prompts live in `packages/shared/src/prompts.ts` as pure builder functions returning a
`{ system, user }` pair. They are **provider-agnostic** — the same pair is sent to
OpenAI, Anthropic or Gemini through the `AiProviderAdapter` interface.

## Guardrails (in every system prompt)
1. **Ground everything** in the supplied notice text — never fabricate numbers, sections or dates.
2. **Admit gaps**: say "not stated in the notice" instead of guessing.
3. **Cite precisely** (e.g. "Section 73 of the CGST Act, 2017") only when clearly applicable.
4. **Professional tone** fit for a practitioner.
5. **Disclaimer** appended to substantive output: *"This is AI-assisted analysis and must be
   reviewed by a qualified practitioner before filing."*

Each builder injects a **context block** (type, number, GSTIN, period, demand, dates, taxpayer)
and the OCR text (truncated to ~12k chars).

## The eight builders

| Type | Output | Purpose |
|---|---|---|
| `SUMMARY` | JSON | Headline, issuing authority, core issue, amount, legal basis, action, deadline, key dates |
| `RISK` | JSON | Level + 0–100 score, exposure, drivers, mitigants, limitation clock, recommendation |
| `LEGAL_RESEARCH` | JSON | Sections, rules, circulars, case law (with `forTaxpayer` flag), open questions |
| `REQUIRED_DOCUMENTS` | JSON | Documents to compile, each with `why` + `MUST/SHOULD/OPTIONAL` |
| `DEFENCE_STRATEGY` | JSON | Ranked strategies (`STRONG/MODERATE/WEAK`), recommended primary, risks of contesting |
| `DRAFT_REPLY` | text | Formal department reply: reference block, point-wise submissions, prayer, enclosures, signature |
| `CLIENT_EXPLANATION` | text | 180–260 word plain-language explainer for the business owner |
| `PROFESSIONAL_EMAIL` | text | Concise practitioner→client email with subject, deadline, documents, CTA |

JSON-returning types set `response_format: json_object` (OpenAI) and are `JSON.parse`d; a
`parseError` flag is stored if the model returns malformed JSON.

## Extending
- Add a builder to `prompts.ts` and register it in `PROMPT_BUILDERS`.
- Add the matching value to the `AiAnalysisType` enum (schema + `@taxpilot/shared`).
- Expose it in the notice `analyze` DTO and the frontend `AiPanel` action list.

## Cost & metering
`AiService` records `promptTokens`, `outputTokens`, `costCents` and `latencyMs` per run,
then writes a `CreditTxn` (−1 credit) with a running balance. Usage rolls up into the
dashboard and billing views.

## Offline stub
The `stub` provider inspects the prompt to detect the task and returns realistic,
well-formed output (valid JSON where required) — so the whole product is demoable with
**no API keys**. Switch to a real model by setting `AI_DRIVER` + the provider key.
