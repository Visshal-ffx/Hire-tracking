# HireTrack – REST API Overview & Security Architecture

| Control | Details |
| :--- | :--- |
| **Document ID** | `HT-API-OV-001` |
| **Base URL** | `/api/v1` |
| **Runtime Stack** | Node.js 20 LTS · Express.js · TypeScript (`strict`) · Zod · PostgreSQL 16 |
| **OpenAPI 3.1 Spec** | [openapi.yaml](./openapi.yaml) |
| **Implementation Status** | **Planning & Contract Only — zero endpoints implemented yet** |

## 1. API Module Catalog (**52 HTTP Operations Across 38 Paths**)

| Module Doc | Route Group | Endpoints |
| :--- | :--- | :---: |
| [AUTHENTICATION_API.md](./AUTHENTICATION_API.md) | `/auth/*` | `7` |
| [USER_API.md](./USER_API.md) | `/users/*` | `4` |
| [CANDIDATE_API.md](./CANDIDATE_API.md) | `/candidates/*` | `6` |
| [JOB_API.md](./JOB_API.md) | `/jobs/*` | `6` |
| [APPLICATION_API.md](./APPLICATION_API.md) | `/applications/*` | `6` |
| [RESUME_API.md](./RESUME_API.md) | `/resumes/*`, `/candidates/:id/resumes` | `4` |
| [INTERVIEW_API.md](./INTERVIEW_API.md) | `/interviews/*` | `6` |
| [RECRUITER_API.md](./RECRUITER_API.md) | `/recruiter-notes/*` | `4` |
| *AI Extension (Planned)* | `/ai/*` (see [docs/ai/GROK_API_INTEGRATION.md](../ai/GROK_API_INTEGRATION.md)) | `7` *(gated by `AI_FEATURES_ENABLED`)* |
| *System Health* | `/health`, `/health/ready` | `2` |

## 2. Standard Response & Pagination Envelopes

- **Single resource:** `{ "data": { ... }, "warnings": [], "meta": { "requestId": "..." } }`
- **Paginated list:** `{ "data": [ ... ], "pagination": { "page": 1, "limit": 20, "total": 42, "totalPages": 3 }, "meta": { "requestId": "..." } }`
- Query parameters: `page` (min `1`, default `1`), `limit` (min `1`, max `100`, default `20`), `sort`, `order` (`asc|desc`).

## 3. Security & Authorization Architecture

- **Password Hashing:** `Argon2id` (preferred) or `bcrypt` (cost ≥ `12`).
- **JWT + Cookie Strategy (`DEC-13`):** `15m` signed access token + `7d` rotating opaque refresh token (SHA-256 hashed in `refresh_tokens`), delivered via `HttpOnly`, `Secure` (prod), `SameSite=Lax` cookies.
- **RBAC + Ownership Scoping:**
  - `ADMIN`: full governance, user management, read-only audit logs.
  - `RECRUITER`: scoped to own `company_id` & authorized jobs/candidates; private `recruiter_notes` permitted.
  - `HIRING_MANAGER`: assigned jobs (`jobs.hiring_manager_user_id`) & assigned interviews/feedback (`DEC-05`).
  - `CANDIDATE`: strictly own profile, resumes, applications, and interview schedules. Zero access to other candidates or `recruiter_notes`.
- **Hardening:** Helmet security headers, strict CORS allow-list (`credentials: true`), Zod `.strip()` request validation, parameterized SQL/ORM, rate limiting (`10/15m` auth, `20/hr` uploads, `60/hr` AI), append-only `audit_logs`.
- **Error Contract:** See [API_ERROR_HANDLING.md](./API_ERROR_HANDLING.md).
