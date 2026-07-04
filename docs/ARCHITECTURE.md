# Architecture

TaxPilot AI is a multi-tenant SaaS. Each **Organization** is a tenant (a tax firm);
all tenant data carries `orgId` and every query is scoped to the caller's org.

## High-level

```
                    ┌──────────────────────────┐
   Browser  ───────▶│   Next.js 15 (apps/web)  │   SSR/CSR, TanStack Query
                    │  Landing + App workspace │
                    └─────────────┬────────────┘
                                  │  /api/v1  (JWT bearer + refresh cookie)
                    ┌─────────────▼────────────┐
                    │    NestJS 11 (apps/api)  │
                    │  Guards: JWT + RBAC      │
                    │  Rate limit · Audit log  │
                    └───┬───────┬───────┬──────┘
              Prisma    │       │       │  enqueue
              ┌─────────▼─┐  ┌──▼───┐ ┌─▼───────────┐
              │PostgreSQL │  │Redis │ │ Provider     │
              │           │  │BullMQ│ │ adapters     │
              └───────────┘  └──┬───┘ │ AI/OCR/Store │
                                │     │ /Pay/Notify  │
                    ┌───────────▼──┐  └──────────────┘
                    │  Worker proc │  OCR · AI · reminders
                    │ (worker.ts)  │
                    └──────────────┘
```

## Backend module map (`apps/api/src`)

**Cross-cutting (`common/`)**
- `prisma/` — Prisma service + global module.
- `guards/` — `JwtAuthGuard` (global, opt out with `@Public()`), `RolesGuard` (rank-based).
- `decorators/` — `@Public()`, `@Roles()`, `@CurrentUser()`.
- `pipes/zod-validation.pipe.ts` — validates DTOs with Zod schemas from `@taxpilot/shared`.
- `filters/` — uniform error envelope. `interceptors/` — response transform + audit logging.

**Provider layer (swappable, global)** — each has an interface + a `stub` implementation
selected by a `*_DRIVER` env var via a factory provider:
- `ai/` — `AiProviderAdapter` → stub | openai | anthropic | gemini. Uses the shared prompt library.
- `ocr/` — `OcrEngineAdapter` → stub | google-vision | textract | tesseract, plus a heuristic field parser.
- `storage/` — `StorageDriver` → local | s3 (lazy AWS SDK import).
- `payments/` — `PaymentProviderAdapter` → stub | stripe | razorpay.
- `notifications/` — email / SMS / WhatsApp channels (stubbed to logs).
- `queue/` — BullMQ queues + processors (run in the worker process).

**Feature layer** — `auth`, `users` (team), `clients`, `notices`, `ai`, `dashboard`,
`deadlines`, `knowledge-base`, `billing`, `files`, `comments`, `admin`, `health`.

## The notice pipeline

1. **Upload** (`POST /notices/upload`) — file stored via `StorageService`.
2. **OCR** — `OcrService.extract()` returns text + confidence.
3. **Parse** — `OcrService.parse()` heuristically extracts notice number, GSTIN, tax
   period, demand amount and officer, and classifies the notice type.
4. **Persist** — a `Notice` + source `Document` row are created (status `PARSED`).
5. **Analyse** — `POST /notices/:id/analyze` runs one or more AI analyses through the
   prompt library; results are stored as `AiAnalysis` rows and a credit is consumed.
   Summary/risk snapshots are written back to the notice for fast display.
6. **Respond & track** — drafted reply is exported; a `Deadline` + `Reminder` keep the
   reply window visible; the worker dispatches reminders.

In production, steps 2–3 and auto-analysis run on the BullMQ `notice-processing` queue
so uploads return immediately; the reference build runs them inline for instant feedback.

## Frontend structure (`apps/web/src`)

- `app/(marketing)/` — public site (home, features, pricing, faq, about, contact, blog, legal).
- `app/(auth)/` — login, signup, forgot-password (wrapped in `AuthProvider`).
- `app/app/` — authenticated workspace with sidebar/topbar shell and role-aware nav.
- `components/ui/` — original design-system primitives (button, card, badge, input, …).
- `lib/` — `api.ts` (typed fetch + refresh), `auth.tsx` (session context), `demo.ts`
  (fixtures for offline demo mode), `utils.ts`.
- `hooks/useData.ts` — TanStack Query hooks that return live API data or demo fixtures.

### Theming
A single CSS-variable palette in `globals.css` drives both light and dark modes; the
`class` strategy (`next-themes`) flips `--*` tokens consumed by Tailwind. Glassmorphism,
gradient mesh backgrounds and Framer Motion reveals give the premium feel.

## Data model

See [`ER-DIAGRAM.md`](ER-DIAGRAM.md). Roughly: `Organization` → `User`/`Client`/`Notice`
→ `AiAnalysis`/`Document`/`Deadline`/`Comment`, plus billing (`Subscription`,
`Invoice`, `CreditTxn`), platform (`FeatureFlag`, `AuditLog`, `Notification`) and a
global `KbEntry` knowledge base.

## Scaling notes

- Stateless API → horizontal scale behind Nginx/ALB; sticky sessions not required (JWT).
- Heavy work (OCR, AI, reminders) offloaded to the BullMQ worker; scale workers independently.
- Prisma connection pooling via a singleton client; add PgBouncer for high concurrency.
- Storage and AI are external and swappable, so the app tier stays light.
