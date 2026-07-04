# Entity-Relationship Diagram

Multi-tenant model. `Organization` is the tenant root; everything else hangs off it.
Rendered with Mermaid (GitHub renders this natively).

```mermaid
erDiagram
    Organization ||--o{ User : "has"
    Organization ||--o{ Client : "has"
    Organization ||--o{ Notice : "has"
    Organization ||--o{ Document : "has"
    Organization ||--o{ Folder : "has"
    Organization ||--o{ Deadline : "has"
    Organization ||--o{ Comment : "has"
    Organization ||--o{ AuditLog : "has"
    Organization ||--o{ Notification : "has"
    Organization ||--o{ AiAnalysis : "meters"
    Organization ||--o{ Invoice : "billed"
    Organization ||--o{ CreditTxn : "ledger"
    Organization ||--|| Subscription : "subscribes"
    Organization ||--o{ Tag : "defines"
    Organization ||--o{ ApiKey : "issues"

    User ||--o{ RefreshToken : "sessions"
    User ||--o{ OtpCode : "codes"
    User ||--o{ Notice : "created / assigned"
    User ||--o{ Comment : "authors"
    User ||--o{ CommentMention : "mentioned in"
    User }o--o{ Client : "manages"

    Client ||--o{ ClientContact : "contacts"
    Client ||--o{ Notice : "receives"
    Client ||--o{ Deadline : "has"
    Client }o--o{ Tag : "tagged"

    Notice ||--o{ AiAnalysis : "analysed by"
    Notice ||--o{ Document : "attachments"
    Notice ||--o{ Deadline : "reply window"
    Notice ||--o{ Comment : "discussion"
    Notice }o--o{ Tag : "tagged"

    Deadline ||--o{ Reminder : "reminders"
    Comment ||--o{ CommentMention : "mentions"
    Folder ||--o{ Document : "contains"
    Folder ||--o{ Folder : "subfolders"
    Document ||--o{ Document : "versions"

    Plan ||--o{ Subscription : "chosen by"
    FeatureFlag ||--o{ FeatureFlagOverride : "overridden per org"

    Organization {
      string id PK
      string name
      string slug UK
      string gstin
      string timezone
    }
    User {
      string id PK
      string orgId FK
      string email
      string passwordHash
      enum   role "ADMIN|PARTNER|MANAGER|STAFF"
      enum   status
      string googleId
    }
    Client {
      string id PK
      string orgId FK
      string businessName
      string gstin
      string pan
      string managerId FK
    }
    Notice {
      string  id PK
      string  orgId FK
      string  clientId FK
      string  assigneeId FK
      string  noticeNumber
      enum    noticeType
      enum    status
      enum    priority
      enum    riskLevel
      decimal demandAmount
      datetime dueDate
      text    ocrText
    }
    AiAnalysis {
      string id PK
      string noticeId FK
      enum   type
      enum   provider
      json   result
      int    costCents
    }
    Deadline {
      string   id PK
      string   orgId FK
      string   noticeId FK
      enum     type
      enum     status
      datetime dueAt
      string   recurrence "RRULE"
    }
    Subscription {
      string id PK
      string orgId FK
      string planId FK
      enum   status
      enum   provider
    }
    KbEntry {
      string id PK
      enum   sourceType "ACT|RULE|CIRCULAR|CASE_LAW|.."
      string citation
      enum   courtLevel
      string section
      text   summary
    }
```

## Notes
- `KbEntry` is intentionally **org-agnostic** — a shared legal library across all tenants.
- Money is stored in the smallest unit (`*Cents`) as integers, except `Notice.demandAmount`
  which uses `Decimal(14,2)` to preserve exact rupee-paise from parsed notices.
- All tenant tables cascade-delete from `Organization`; `SetNull` is used where history
  should survive actor deletion (e.g. `AuditLog.actorId`, `Notice.assigneeId`).
