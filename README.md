# TaxPilot AI

**AI-powered GST notice management for tax professionals.** TaxPilot AI reads GST
notices (OCR), extracts the structured facts, scores risk, pulls relevant law, and
drafts replies and client communication — all inside a role-based, multi-tenant
workspace built for CA firms, GST consultants and corporate tax teams.

> This is an original product built from scratch. It is not affiliated with, and does
> not copy, any existing service. All AI output is assistive and must be reviewed by a
> qualified practitioner before filing.

---

## Monorepo layout

```
taxpilot-ai/
├── apps/
│   ├── api/          NestJS backend (REST, JWT+RBAC, BullMQ worker)
│   └── web/          Next.js 15 frontend (App Router, Tailwind, TanStack Query)
├── packages/
│   ├── database/     Prisma schema, client, seed
│   └── shared/       Types, enums, Zod DTOs, AI prompt library
├── infra/nginx/      Reverse-proxy config
├── docs/             Architecture, API, security, ER diagram, AI prompts
├── docker-compose.yml
└── ecosystem.config.js   PM2 (bare-metal/VM)
```

## Tech stack

| Layer         | Choice |
|---------------|--------|
| Frontend      | Next.js 15, React 19, TypeScript, TailwindCSS, Framer Motion, TanStack Query, Recharts |
| Backend       | Node.js, NestJS 11, Prisma 6, PostgreSQL 16 |
| Auth          | JWT access + rotating refresh tokens, Google OAuth, RBAC |
| Queue / cache | BullMQ on Redis 7 |
| Storage       | Pluggable — local FS or S3-compatible |
| AI            | Pluggable — OpenAI / Anthropic / Gemini, with an offline **stub** driver |
| OCR           | Pluggable — Google Vision / AWS Textract / Tesseract, with a **stub** driver |
| Payments      | Pluggable — Stripe / Razorpay, with a **stub** driver |

**Everything runs with zero API keys** via the stub drivers (`*_DRIVER=stub`). Swap in
real providers by setting the relevant environment variables — no code changes.

---

## Quick start (Docker — recommended)

```bash
cp .env.example .env
docker compose up -d postgres redis        # start infra
npm install                                 # install workspaces
npm run db:generate && npm run db:migrate   # create schema
npm run db:seed                             # demo firm + data
npm run dev                                  # api :4000  +  web :3000
```

Open **http://localhost:3000**. Sign in with the seeded admin:

```
admin@meridian.tax  /  Password123!
```

…or click **"Explore the live demo"** to browse the app with in-memory demo data
(no backend required — great for a first look).

### Full container stack

```bash
docker compose up --build         # postgres, redis, api, web, nginx (:8080)
```

---

## Manual (without Docker)

Requires Node 20+, a local PostgreSQL and Redis.

```bash
cp .env.example .env               # point DATABASE_URL / REDIS_URL at your instances
npm install
npm run db:generate
npm run db:migrate
npm run db:seed
npm run dev
```

Run the background worker (OCR/AI/reminders) separately:

```bash
npm run build -w @taxpilot/api
node apps/api/dist/worker.js
```

---

## Useful scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Run API + web together (hot reload) |
| `npm run build` | Build all workspaces |
| `npm run db:migrate` | Apply Prisma migrations |
| `npm run db:seed` | Reset + seed demo data |
| `npm run typecheck` | Type-check every workspace |
| `npm run lint` | Lint every workspace |

## API docs

With the API running, interactive OpenAPI docs are at
**http://localhost:4000/api/v1/docs**. A written reference lives in
[`docs/API.md`](docs/API.md).

## Documentation

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — system design & module map
- [`docs/ER-DIAGRAM.md`](docs/ER-DIAGRAM.md) — database entity-relationship diagram
- [`docs/API.md`](docs/API.md) — REST endpoint reference
- [`docs/SECURITY.md`](docs/SECURITY.md) — auth, RBAC, and hardening
- [`docs/AI-PROMPTS.md`](docs/AI-PROMPTS.md) — the prompt library
- [`docs/DEPLOY-RENDER.md`](docs/DEPLOY-RENDER.md) — step-by-step Render deployment

## Deployment

- **Render** (managed, one-click): a `render.yaml` Blueprint is included — see [`docs/DEPLOY-RENDER.md`](docs/DEPLOY-RENDER.md).

- **Docker Compose** for single-host / staging (`docker-compose.yml`).
- **PM2** cluster mode for VMs (`ecosystem.config.js`) — api, web and worker.
- **GitHub Actions** CI at `.github/workflows/ci.yml` (lint → typecheck → build → image).
- **Nginx** reverse proxy with security headers and rate limiting (`infra/nginx`).

## License

Provided as a starter for evaluation and internal use. Review the legal templates in
`apps/web/src/app/(marketing)/legal` with your own counsel before production use.
