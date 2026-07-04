# Security Model

TaxPilot handles sensitive taxpayer data, so security is layered across auth, access
control, transport, storage and observability.

## Authentication
- **Passwords** hashed with scrypt (memory-hard KDF, Node built-in — no native deps).
  Stored as `scrypt$<salt>$<hash>`; verified in constant time (`timingSafeEqual`).
- **Access tokens**: short-lived JWT (default 15 min), signed with `JWT_ACCESS_SECRET`.
  Sent as a bearer header; also readable from an httpOnly cookie.
- **Refresh tokens**: opaque 48-byte random strings, **stored hashed** (SHA-256) in the DB,
  delivered as an httpOnly, `SameSite=Lax`, `Secure` (in prod) cookie scoped to `/api/v1/auth`.
  - **Rotation**: every refresh issues a new token and revokes the old one, recording the
    replacement chain (`replacedById`) to detect reuse.
  - Server-side revocation supports logout and "sign out everywhere".
- **Google OAuth 2.0**: registered only when `GOOGLE_CLIENT_ID` is set; verified profile is
  find-or-created and linked to a user.
- **OTP** scaffold (`OtpCode`) for login/reset/verify flows (hashed codes, attempt counter, expiry).

## Authorization (RBAC)
- Global `JwtAuthGuard` protects everything; routes opt out with `@Public()`.
- `RolesGuard` enforces rank-based access: `ADMIN(4) > PARTNER(3) > MANAGER(2) > STAFF(1)`.
  `@Roles(MANAGER)` means "MANAGER or higher".
- **Tenant isolation**: every service query is filtered by the caller's `orgId` (from the JWT),
  so one firm can never read another's clients, notices or files.
- Role-elevation guard: an admin cannot grant a role higher than their own.

## Transport & headers
- **Helmet** sets secure headers (frameguard, noSniff, etc.).
- **CORS** restricted to `CORS_ORIGINS` with credentials.
- **Nginx** adds `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`,
  `X-XSS-Protection`, hides `Server` tokens, and caps body size (25 MB).

## Rate limiting
- App-wide throttler: **120 requests / minute / IP** (`@nestjs/throttler`).
- Nginx `limit_req` zone (20 r/s, burst 40) as an edge backstop for `/api`.

## Input validation
- All request bodies/queries validated with **Zod** schemas (`ZodValidationPipe`), plus
  Nest's `ValidationPipe` (`whitelist: true`) to strip unknown fields.
- File uploads restricted by MIME allow-list and 25 MB size cap.

## Injection & XSS
- **SQL injection**: all DB access via Prisma's parameterised query builder — no string SQL.
- **XSS**: React escapes by default; no `dangerouslySetInnerHTML`. AI/OCR text rendered as text.
- **CSRF**: state-changing auth uses bearer tokens (not ambient cookies); the refresh cookie is
  `SameSite=Lax`, httpOnly and path-scoped. For cookie-only deployments, add a CSRF token.

## Data protection
- Secrets via environment only; `.env` git-ignored; `.env.example` documents every key.
- Storage driver issues **signed, expiring URLs** (S3) or an authenticated stream (local).
- Money as integers; PII minimised; client data scoped per tenant.
- **Not used to train third-party models** — stated in the privacy policy and enforced by the
  provider-adapter boundary (only the requested notice content is sent to the configured model).

## Auditability
- `AuditInterceptor` writes every mutating request (POST/PATCH/PUT/DELETE) to `AuditLog`
  with actor, action, IP and user-agent.
- Explicit domain events (`auth.login`, `auth.signup`, `notice.assign`, …) are logged too.
- Admin panel surfaces the audit trail; the `Firm` plan can export it.

## Production hardening checklist
- [ ] Replace all `*_SECRET` values (min 32 chars) and rotate regularly.
- [ ] Set `NODE_ENV=production` (enables `Secure` cookies).
- [ ] Terminate TLS at Nginx/ALB; force HTTPS + HSTS.
- [ ] Point `*_DRIVER` at real providers and store keys in a secrets manager.
- [ ] Enable DB backups + PITR; restrict DB network access.
- [ ] Add WAF / IP allow-listing for `/admin` if desired.
- [ ] Configure log shipping + alerting on 5xx and auth anomalies.
