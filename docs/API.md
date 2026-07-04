# REST API Reference

Base URL: `/api/v1` · Interactive docs (Swagger): `/api/v1/docs`

## Conventions
- **Auth:** send `Authorization: Bearer <accessToken>`. The refresh token is an
  httpOnly cookie; `POST /auth/refresh` rotates it and returns a new access token.
- **Errors:** `{ statusCode, message, error, path, timestamp }`. `message` may be an array (validation).
- **Pagination:** list endpoints return `{ data: [], meta: { page, pageSize, total, totalPages } }`.
- **RBAC:** roles rank ADMIN(4) > PARTNER(3) > MANAGER(2) > STAFF(1). An endpoint marked
  `@Roles(MANAGER)` allows MANAGER and above.

---

## Auth  `/auth`
| Method | Path | Auth | Body | Description |
|---|---|---|---|---|
| POST | `/auth/signup` | public | `{orgName,name,email,password}` | Create firm + admin, returns `{user,accessToken}` |
| POST | `/auth/login` | public | `{email,password}` | Login, sets refresh cookie |
| POST | `/auth/refresh` | cookie | — | Rotate refresh token, new access token |
| POST | `/auth/logout` | bearer | — | Revoke current refresh token |
| GET  | `/auth/me` | bearer | — | Current session user |
| GET  | `/auth/google` | public | — | Begin Google OAuth |
| GET  | `/auth/google/callback` | public | — | OAuth callback → redirects to web with token |

## Dashboard  `/dashboard`
| Method | Path | Description |
|---|---|---|
| GET | `/dashboard/stats` | KPIs, notices by status/type, weekly activity |
| GET | `/dashboard/recent-notices` | 6 most recent notices |
| GET | `/dashboard/upcoming-deadlines` | Next 6 open deadlines |

## Clients  `/clients`
| Method | Path | Role | Description |
|---|---|---|---|
| GET | `/clients?search=&page=&pageSize=` | any | List/search clients |
| GET | `/clients/:id` | any | Client detail + recent notices |
| POST | `/clients` | MANAGER+ | Create client |
| PATCH | `/clients/:id` | MANAGER+ | Update client |
| DELETE | `/clients/:id` | PARTNER+ | Delete client |

## Notices  `/notices`
| Method | Path | Description |
|---|---|---|
| GET | `/notices?status=&priority=&clientId=&assigneeId=&search=&sort=&order=&page=&pageSize=` | List/filter |
| GET | `/notices/:id` | Full notice (client, analyses, documents, deadlines, comments) |
| POST | `/notices/upload` | Multipart `file` + `clientId` → OCR + parse → create notice |
| PATCH | `/notices/:id` | Update fields/status/assignee |
| DELETE | `/notices/:id` | Delete notice |
| GET | `/notices/:id/analyses` | List AI analyses |
| POST | `/notices/:id/analyze` | Body `{types:[...], grounds?}` → run analyses |

**Analyze `types`:** `SUMMARY`, `RISK`, `LEGAL_RESEARCH`, `REQUIRED_DOCUMENTS`,
`DEFENCE_STRATEGY`, `DRAFT_REPLY`, `CLIENT_EXPLANATION`, `PROFESSIONAL_EMAIL`.

## Comments  `/notices/:noticeId/comments`
| Method | Path | Description |
|---|---|---|
| GET | `/notices/:noticeId/comments` | Thread |
| POST | `/notices/:noticeId/comments` | `{body, mentionIds?}` — notifies mentioned users |

## Deadlines  `/deadlines`
| Method | Path | Description |
|---|---|---|
| GET | `/deadlines?from=&to=&status=` | List (calendar range) |
| POST | `/deadlines` | `{title,type,dueAt,noticeId?,clientId?,recurrence?}` |
| PATCH | `/deadlines/:id/complete` | Mark done |
| DELETE | `/deadlines/:id` | Remove |

## Knowledge base  `/knowledge-base`
| Method | Path | Description |
|---|---|---|
| GET | `/knowledge-base?q=&sourceType=&courtLevel=&page=` | Search acts/rules/circulars/case law |
| GET | `/knowledge-base/:id` | Entry detail |

## Files  `/files`
| Method | Path | Description |
|---|---|---|
| GET | `/files/folders?parentId=` | List folders |
| POST | `/files/folders` | `{name,parentId?}` |
| GET | `/files/documents?folderId=&noticeId=` | List documents |
| GET | `/files/:id/signed-url` | Signed download URL (S3) |
| GET | `/files/raw/:key` | Stream file (local driver) |

## Billing  `/billing`
| Method | Path | Role | Description |
|---|---|---|---|
| GET | `/billing/overview` | any | Subscription, invoices, credit balance, plans |
| POST | `/billing/checkout` | ADMIN | `{planCode}` → checkout session |
| POST | `/billing/activate` | ADMIN | `{planCode}` → activate (stub/success) |
| POST | `/billing/webhook` | public | Provider webhook (signature-verified in prod) |

## Team  `/team`
| Method | Path | Role | Description |
|---|---|---|---|
| GET | `/team` | any | List members |
| POST | `/team/invite` | ADMIN | `{name,email,role}` |
| PATCH | `/team/:id/role` | ADMIN | `{role}` |
| PATCH | `/team/:id/status` | ADMIN | `{status}` |

## Notifications  `/notifications`
| Method | Path | Description |
|---|---|---|
| GET | `/notifications` | Current user's notifications |
| PATCH | `/notifications/read-all` | Mark all read |
| PATCH | `/notifications/:id/read` | Mark one read |

## Admin  `/admin`  (ADMIN only)
| Method | Path | Description |
|---|---|---|
| GET | `/admin/stats` | Platform stats |
| GET | `/admin/audit-logs?page=` | Audit trail |
| GET | `/admin/feature-flags` | Flags + per-org overrides |
| PUT | `/admin/feature-flags/:id` | `{enabled}` override |

## Health  `/health`
| Method | Path | Description |
|---|---|---|
| GET | `/health` | Liveness + DB check (public) |

---

### Example: upload + analyze
```bash
# 1) Upload a notice
curl -X POST http://localhost:4000/api/v1/notices/upload \
  -H "Authorization: Bearer $TOKEN" \
  -F "clientId=$CLIENT_ID" -F "file=@asmt10.pdf"

# 2) Run summary + risk
curl -X POST http://localhost:4000/api/v1/notices/$NOTICE_ID/analyze \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"types":["SUMMARY","RISK"]}'
```
