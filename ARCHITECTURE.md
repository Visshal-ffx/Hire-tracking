# HireTrack – Technical Architecture Document

| Document Control | Details |
| :--- | :--- |
| **Document ID** | `HT-ARCH-001` |
| **Version** | `1.0` |
| **Status** | Proposed Baseline — Pending `DEC-01`–`DEC-14` Sponsor Sign-Off |
| **Date** | 2026-12-23 |
| **Related Specs** | [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) · [API_SPECIFICATION.md](./API_SPECIFICATION.md) · [DECISION_LOG.md](./DECISION_LOG.md) |

---

## 1. Finalized Technical Stack Baseline (`DEC-01`)

| Layer | Technology Choice | Purpose |
| :--- | :--- | :--- |
| **Frontend** | **React 18+**, **Vite**, **TypeScript (`strict`)**, **Tailwind CSS** | Responsive SPA with clean design tokens and fast dev builds |
| **Frontend State & Data** | React Router v6, TanStack Query (server state), React Hook Form + Zod | Role-guarded routing, cached API queries, schema-driven validation |
| **Backend** | **Node.js 20 LTS**, **Express 4/5**, **TypeScript (`strict`)** | Stateless modular REST API server |
| **Backend Validation & Logging** | Zod (request/env validation), Pino (structured JSON logs), Helmet, CORS | Fail-fast validation, security headers, observability |
| **Database** | **PostgreSQL 16** *(with Prisma ORM or parameterized `pg` + SQL migrations)* | Relational integrity, `TIMESTAMPTZ`, partial/GIN indexes, transactions |
| **Object Storage** | **MinIO** (local Docker) / **AWS S3 Private Bucket** (production) | Decoupled private storage for `PDF`/`DOCX` resumes |
| **Auth & Security** | `bcrypt` (cost `12`), JWT (`15m` access + `7d` rotating refresh) in `HttpOnly` cookies | XSS-resistant auth with DB-backed revocation |
| **Local Dev Environment** | Docker Compose blueprint (`postgres:16-alpine` + `minio/minio`) | Consistent zero-cost local dependencies |
| **Testing** | Vitest / Jest, Supertest, Playwright (Phase 1.1/optional), Postman | Unit, API integration, RBAC matrix, and upload security tests |
| **Target Hosting (Future)** | AWS (containerized API, RDS PostgreSQL, S3 private bucket, CloudFront/static hosting) | Pending Sponsor approval (`DEC-10`); zero paid resources provisioned |

> **Why React (Vite) + Express instead of Next.js?** A separate SPA + Express REST API establishes crystal-clear frontend/backend boundaries, simplifies independent scaling and Postman API testing, matches the project brief directly, and reduces onboarding friction for a 3–5 developer team in a 15-day sprint.

---

## 2. System Architecture Diagram

```mermaid
flowchart TB
    subgraph Client["Client Tier (Browser)"]
        SPA["React 18 + Vite + TypeScript SPA<br/>(Desktop / Tablet / Mobile)"]
    end

    subgraph Edge["Security & Edge Layer (Prod)"]
        TLS["HTTPS / TLS 1.2+ Termination<br/>Reverse Proxy / Load Balancer"]
    end

    subgraph Backend["Application Tier (Node.js 20 + Express + TS)"]
        MW["Middleware Pipeline:<br/>Request ID → Helmet → CORS → Cookie Parser → Rate Limit → Auth/RBAC → Zod Validation"]
        CTRL["Controllers (HTTP ↔ DTO mapping)"]
        SVC["Domain Services (Business Rules, State Machine, Transactions)"]
        REPO["Data Access Layer (Repositories / ORM)"]
        ADAPT["Adapters: StorageAdapter (S3/MinIO) · NotificationDispatcher (In-App / Optional SMTP)"]
    end

    subgraph Data["Data & Storage Tier"]
        PG[("PostgreSQL 16<br/>(UTC TIMESTAMPTZ, FKs, Indexes)")]
        OBJ[("Private S3 / MinIO Bucket<br/>(UUID Resume Keys)")]
        EMAIL["Optional SMTP / SES<br/>(EMAIL_ENABLED=false default)"]
    end

    SPA -->|HTTPS + HttpOnly Cookies| TLS
    TLS --> MW
    MW --> CTRL --> SVC
    SVC --> REPO --> PG
    SVC --> ADAPT
    ADAPT --> OBJ
    ADAPT -.->|Async Non-Blocking| EMAIL
```

---

## 3. Frontend vs. Backend Responsibilities

| Concern | Frontend (`frontend/`) | Backend (`backend/`) |
| :--- | :--- | :--- |
| **UI & UX** | Layouts, design system, responsive tables/Kanban, loading/empty/error/success states, accessibility | Not responsible (returns clean JSON/CSV only) |
| **Routing & Guards** | UX route guards redirecting unauthorized/unauthenticated users | **Authoritative security enforcement** (`401`/`403`) on every endpoint |
| **Validation** | Immediate inline UX feedback (Zod schemas) | **Authoritative validation** (Zod + business rules + DB constraints) |
| **Data Exposure** | Renders role-specific views | **Role-scoped DTO serializers** stripping internal notes/feedback from Applicants |
| **File Handling** | Client-side hint (`PDF`/`DOCX`, `≤ 5 MB`) + progress bar | Extension, MIME & **magic-byte verification**, UUID key, private upload, pre-signed URL |
| **State & History** | Optimistic/refetched cache via TanStack Query | Transactional stage state-machine, immutable history, audit logs |
| **Secrets** | **ZERO secrets** (only public `VITE_API_BASE_URL`) | All secrets loaded & validated at startup from environment variables |

---

## 4. Backend Modular Monolith Structure

To avoid premature microservices complexity during a 15-day sprint, the backend uses a **Modular Monolith** organized by domain module:

```text
backend/src/
├── config/          # Env validation (Zod), DB pool, S3 client, CORS, logger
├── middleware/      # requestId, errorHandler, authenticate, authorizeRole, scopeGuard, rateLimiter, uploadValidator
├── modules/
│   ├── auth/        # routes, controller, service, repository, dto, schema
│   ├── users/       # admin user provisioning, role updates, deactivation
│   ├── departments/ # master data CRUD
│   ├── jobs/        # job lifecycle, public discovery
│   ├── candidates/  # applicant profile, recruiter directory, internal notes
│   ├── resumes/     # validation, private storage, signed download
│   ├── applications/# submission, duplicate guard, stage machine, history, withdrawal
│   ├── interviews/  # scheduling, soft conflicts, reschedule/cancel, feedback
│   ├── notifications/# in-app feed + pluggable email dispatcher
│   ├── reports/     # admin KPIs, recruitment funnel, CSV export
│   └── audit/       # read-only audit log queries & writer helper
├── shared/          # ApiError, pagination helpers, CSV sanitizer, state transition maps, UTC date utils
├── app.ts           # Express app assembly (exportable for Supertest)
└── server.ts        # Startup, env check, graceful shutdown (SIGTERM/SIGINT)
```

---

## 5. Authentication & RBAC Architecture (`DEC-13`)

### 5.1 Token Lifecycle
1. **Login / Register:** Password checked via `bcrypt` (cost `12`). Server issues:
   - `ht_access` cookie: signed JWT (`HS256` or `RS256`, TTL `15 min`, payload: `{ sub, role, tv }`), `HttpOnly`, `Secure` (in prod), `SameSite=Lax`, `Path=/api`.
   - `ht_refresh` cookie: opaque CSPRNG token (`7 days` TTL), `HttpOnly`, `Secure` (in prod), `SameSite=Lax`, `Path=/api/v1/auth/refresh`. Its **SHA-256 hash** is stored in `refresh_tokens`.
2. **Refresh Rotation:** On `POST /api/v1/auth/refresh`, server verifies hash is active & unrevoked, rotates to a brand-new refresh token, marks the old token revoked (`replaced_by`), and re-issues cookies. **Reuse of a revoked token invalidates the entire token family** (mitigates theft).
3. **Logout / Deactivation:** Marks refresh token(s) revoked and checks `users.is_active` on every sensitive mutation/refresh so deactivated accounts lose access immediately.
4. **CSRF Protection:** `SameSite=Lax` + strict CORS `origin` allow-list + custom header check (`X-Requested-With` or `Origin` verification on state-changing requests).

### 5.2 Authorization Layers (Defense in Depth)
1. **Layer 1 — Authentication (`authenticate`):** Verifies valid `ht_access` cookie; attaches `{ userId, role }` to `req.auth`.
2. **Layer 2 — Role Guard (`requireRole(...roles)`):** Whitelist check (deny-by-default).
3. **Layer 3 — Record Ownership / Scope Guard (`requireScope`):**
   - `APPLICANT`: `record.candidate_user_id === req.auth.userId`.
   - `HIRING_MANAGER`: `job.hiring_manager_id === req.auth.userId`.
   - `RECRUITER`: org-wide across operational modules (no admin/user management).
   - `ADMIN`: full administrative scope (cannot delete/edit `audit_logs`).
4. **Layer 4 — Response DTO Serialization:** Explicit allow-list projections (`toApplicantApplicationDTO`, `toInternalApplicationDTO`) so internal notes, rejection reason codes, and feedback **cannot leak accidentally**.

---

## 6. Resume Storage & Security Architecture (`DEC-02`)

1. Client uploads `multipart/form-data` to `POST /api/v1/resumes` (streamed/buffered with strict `5 MB` cap).
2. Backend checks:
   - File extension is strictly `.pdf` or `.docx`.
   - MIME header matches allow-list (`application/pdf`, `application/vnd.openxmlformats-officedocument.wordprocessingml.document`).
   - **Magic-byte signature** matches (`25 50 44 46` for PDF; `50 4B 03 04` for DOCX/ZIP).
   - Original filename sanitized (strip path separators, control chars, truncate to 120 chars) for metadata display only.
3. Server generates storage key: `resumes/{yyyy}/{mm}/{uuidv4}.{ext}`.
4. Uploaded to **private S3/MinIO bucket** (`Block Public Access = ON`, encryption at rest enabled).
5. Metadata row inserted in PostgreSQL `resumes` table. If DB insert fails, uploaded object is deleted (compensating cleanup).
6. Downloads pass through `GET /api/v1/resumes/:id/download`: verifies Auth + RBAC + scope, records `RESUME_DOWNLOADED` in `audit_logs`, and returns a **short-lived pre-signed GET URL (`≤ 300 seconds`)** with `ResponseContentDisposition: attachment` *(or streams file with `X-Content-Type-Options: nosniff`)*.
7. **Pre-Production Requirement:** Integrate asynchronous ClamAV scanning before accepting live external candidate resumes.

---

## 7. Notification Adapter Architecture (`DEC-06`)

```text
Domain Service (Tx Committed)
   └──► NotificationService.dispatch(event)
           ├── [Always] Insert row into PostgreSQL `notifications` table
           └── [If EMAIL_ENABLED=true] Fire-and-forget EmailAdapter.send(template)
                   └── On error: log structured warning (never fail primary request)
```

---

## 8. Target Production Deployment Topology (Future — Pending `DEC-10`)

- **Frontend:** Static Vite build served via CDN (e.g., S3 + CloudFront or approved PaaS) with SPA fallback routing and security headers.
- **Backend:** Stateless Docker container behind HTTPS Load Balancer / Nginx reverse proxy (`GET /api/v1/health/ready`).
- **Database:** Managed PostgreSQL 16 (private subnet, automated daily backups, SSL required).
- **Storage:** Private AWS S3 bucket with Versioning + SSE-S3 encryption + IAM least-privilege role (no static AWS keys inside EC2/ECS where IAM roles apply).
- **CI/CD:** GitHub Actions (lint → typecheck → unit/integration tests → build → deploy). Blueprint documented in [docs/QUALITY_AND_SECURITY_STANDARDS.md](./docs/QUALITY_AND_SECURITY_STANDARDS.md).
