# Deploy TaxPilot AI to Render — step by step

This deploys the whole stack (Next.js web, NestJS API, BullMQ worker, PostgreSQL,
Redis/Key Value) using the `render.yaml` Blueprint in the repo root. Budget ~15 minutes.

> **Cost note:** The Blueprint uses free tiers where they exist. Free web services
> **sleep** after ~15 min idle and free Postgres **expires after ~30 days**. The
> **background worker requires a paid instance** (no free tier). For a real deployment,
> change the `plan:` fields to `starter` / `basic-256mb`. You can also delete the worker
> to start — OCR/AI run inline in the API without it.

---

## 0. Prerequisites
1. A **Render account** → https://render.com (sign up with GitHub).
2. This project pushed to a **GitHub (or GitLab) repository**.

### Push to GitHub (if you haven't)
```bash
cd "your-project-folder"
git init
git add .
git commit -m "TaxPilot AI"
git branch -M main
git remote add origin https://github.com/<you>/taxpilot-ai.git
git push -u origin main
```
`.gitignore` already excludes `node_modules`, `.env`, and build output — good.

---

## 1. Create the Blueprint
1. In the Render dashboard click **New +** → **Blueprint**.
2. **Connect** your GitHub account and pick the `taxpilot-ai` repo.
3. Render detects `render.yaml` and lists what it will create:
   `taxpilot-db`, `taxpilot-redis`, `taxpilot-api`, `taxpilot-worker`, `taxpilot-web`.
4. It will prompt for the **`sync: false`** variables (you can leave them blank for now
   and fill them in Step 3 — they depend on URLs that don't exist yet):
   - `taxpilot-api` → `APP_URL`, `CORS_ORIGINS`
   - `taxpilot-web` → `API_URL`
5. Click **Apply**. Render provisions the database, Key Value, then builds the services.
   First build takes a few minutes (installing the monorepo + Prisma).

> The API's `preDeployCommand` (`npm run db:push`) creates all tables from the Prisma
> schema automatically on this first deploy. If your plan doesn't support pre-deploy
> commands, run it manually in Step 4 instead.

---

## 2. Note your service URLs
Once the services show **Live**, open each and copy its URL from the top of the page:
- API → e.g. `https://taxpilot-api.onrender.com`
- Web → e.g. `https://taxpilot-web.onrender.com`

(Names may get a random suffix if the plain name was taken — use whatever Render shows.)

---

## 3. Set the three URL variables, then redeploy
These wire the web ↔ API together and keep auth cookies first-party.

**`taxpilot-api`** → **Environment** tab → set:
| Key | Value |
|-----|-------|
| `APP_URL` | your **web** URL, e.g. `https://taxpilot-web.onrender.com` |
| `CORS_ORIGINS` | same **web** URL |

**`taxpilot-web`** → **Environment** tab → set:
| Key | Value |
|-----|-------|
| `API_URL` | your **API** URL, e.g. `https://taxpilot-api.onrender.com` |

Saving env vars triggers an automatic redeploy of each service. Wait for **Live**.

> **How the wiring works:** the browser only ever talks to the web origin and calls
> `/api/v1/...`. `next.config.mjs` proxies `/api/*` to `API_URL`, so the API's refresh
> cookie stays first-party (no cross-site cookie issues, no CORS headaches).

---

## 4. Initialise the database
The schema is created automatically by `preDeployCommand`. To verify or to run it
manually, open **`taxpilot-api`** → **Shell** (right-hand menu) and run:

```bash
npm run db:push        # create/update tables from the Prisma schema
```

### (Optional) load demo data
To populate the seeded demo firm (login `admin@meridian.tax` / `Password123!`):
```bash
npm run db:seed
```
> ⚠️ The seed is a **dev seed — it wipes existing data first**. Only run it on a fresh
> database, never on one with real client data.

---

## 5. Open the app
Visit your **web** URL. You should see the landing site. Click **Sign in** and either:
- log in with the seeded admin (if you ran the seed), or
- click **"Explore the live demo"** to browse with in-memory demo data.

Health check: `https://<your-api>.onrender.com/api/v1/health` → `{"status":"ok","db":"up"}`.
API docs (Swagger): `https://<your-api>.onrender.com/api/v1/docs`.

---

## 6. Production drivers (what the blueprint now ships with)

The blueprint deploys with **real** drivers pre-configured:

| Capability | Driver (default) | What you must do |
|-----------|------------------|------------------|
| AI analysis | `AI_DRIVER=anthropic` (Claude, model `claude-sonnet-5`) | Paste your key into **`ANTHROPIC_API_KEY`** when the dashboard prompts (get one at console.anthropic.com → API Keys). Without it, uploads still work but AI analyses return an error — you can temporarily set `AI_DRIVER=stub` for keyless demos. |
| OCR | `OCR_DRIVER=tesseract` | Nothing — zero keys. Reads the text layer of GST-portal PDFs directly and OCRs photographed notices with tesseract.js. Scanned image-only PDFs get a low-confidence warning asking for the portal PDF or page photos. |
| Knowledge base | auto-seeded | Nothing — ~70 curated entries (CGST Act sections, Rules, circulars, notifications, case law) are inserted automatically on first API boot. Your own entries are never overwritten. |

Optional swaps:

| Capability | Set driver | Add keys |
|-----------|------------|----------|
| AI (alternatives) | `AI_DRIVER=openai` \| `gemini` | `OPENAI_API_KEY` / `GEMINI_API_KEY` |
| Storage | `STORAGE_DRIVER=s3` | `S3_*` (bucket, region, keys) |
| Payments | `PAYMENTS_DRIVER=stripe` \| `razorpay` | provider keys + webhook secret |
| Google login | — | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL` |

> **Storage on Render:** the `local` driver writes to the container's ephemeral disk,
> which is wiped on each deploy. For persistent uploads either attach a Render **Disk**
> to the API service, or (recommended) set `STORAGE_DRIVER=s3` with an S3/R2 bucket.

For Google OAuth, set `GOOGLE_CALLBACK_URL` to
`https://<your-api>.onrender.com/api/v1/auth/google/callback` and add that as an
authorised redirect URI in Google Cloud Console.

---

## 7. Custom domain (optional)
On **`taxpilot-web`** → **Settings** → **Custom Domains** → add `app.yourdomain.com`
and follow the DNS instructions. Then update `APP_URL` and `CORS_ORIGINS` on the API to
the new domain and redeploy.

---

## Troubleshooting

| Symptom | Fix |
|--------|-----|
| Web loads but login/API calls fail | `API_URL` on the web service is wrong/empty. Set it to the API URL and redeploy. |
| API deploy fails at `db:push` | Confirm `DATABASE_URL` is wired (it is, via the Blueprint) and the DB is **Live** before the API deploys. |
| `401` loops after login | `APP_URL`/`CORS_ORIGINS` on the API don't match the web origin — set both to the exact web URL. |
| First request is slow | Free instances sleep; the first hit cold-starts. Upgrade to `starter` for always-on. |
| Uploads disappear after deploy | Expected with `STORAGE_DRIVER=local` on ephemeral disk — switch to S3 or attach a Disk. |
| Worker won't create on free plan | Background workers need a paid plan; either upgrade or remove the worker block. |

---

## Alternative: deploy each service by hand (no Blueprint)
If you prefer not to use `render.yaml`, create these manually with the same build/start
commands from the Blueprint:
1. **PostgreSQL** (New + → Postgres) and **Key Value** (New + → Key Value).
2. **Web Service** for the API — build `npm install && npm run build -w @taxpilot/shared && npm run db:generate && npm run build -w @taxpilot/api`, start `npm run start -w @taxpilot/api`, health path `/api/v1/health`.
3. **Web Service** for the web — build `npm install && npm run build -w @taxpilot/shared && npm run build -w @taxpilot/web`, start `npm run start -w @taxpilot/web`.
4. **Background Worker** — same build as the API, start `node apps/api/dist/worker.js`.
5. Add the env vars listed in `render.yaml` to each service.
