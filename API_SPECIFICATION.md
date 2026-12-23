# HireTrack – REST API Specification

| Document Control | Details |
| :--- | :--- |
| **Document ID** | `HT-API-001` |
| **Version** | `1.0` |
| **Base Path** | `/api/v1` |
| **Format** | JSON (`application/json`), except resume uploads (`multipart/form-data`) and CSV exports (`text/csv`) |
| **Auth Mechanism** | `HttpOnly` cookie JWT (`ht_access` + rotating `ht_refresh`) — see [ARCHITECTURE.md §5](./ARCHITECTURE.md#5-authentication--rbac-architecture-dec-13) |
| **Status** | Contract Baseline — Ready for Postman Sync & Sprint 1 |

---

## 1. Standard Response & Error Envelopes

### Success (Single Resource)
```json
{
  "data": { "id": "..." },
  "warnings": [],
  "meta": { "requestId": "req_01J..." }
}
```

### Success (Paginated Collection)
```json
{
  "data": [],
  "pagination": { "page": 1, "limit": 20, "total": 42, "totalPages": 3 },
  "meta": { "requestId": "req_01J..." }
}
```
*Query params on all list endpoints:* `page` (default `1`), `limit` (default `20`, max `100`), `sort`, `order` (`asc|desc`).

### Error Envelope
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Please correct the highlighted fields.",
    "details": [{ "field": "email", "issue": "Already registered" }]
  },
  "meta": { "requestId": "req_01J..." }
}
```
**Standard HTTP Codes:** `200` OK · `201` Created · `400` Validation/Business Rule · `401` Unauthenticated · `403` Forbidden · `404` Not Found · `409` Conflict (duplicate) · `413` File Too Large · `415` Unsupported File Type · `429` Rate Limited · `500` Internal Error (generic message, no stack trace).

---

## 2. Endpoint Catalog

### 2.1 Health
| Method | Path | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Public | Process liveness check |
| `GET` | `/health/ready` | Public | PostgreSQL connectivity check |

### 2.2 Authentication (`/auth`)
| Method | Path | Access | Purpose / Notes |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Public | Creates `APPLICANT` user + profile + consent timestamp; rate-limited |
| `POST` | `/auth/login` | Public | Verifies credentials & `is_active`; sets `ht_access` + `ht_refresh` cookies |
| `POST` | `/auth/refresh` | Refresh Cookie | Rotates refresh token; revokes family on reuse |
| `POST` | `/auth/logout` | Authenticated | Revokes refresh token & clears cookies |
| `GET` | `/auth/me` | Authenticated | Returns current user identity, role, and `must_change_password` flag |

### 2.3 Admin Users & Master Data (`/admin`, `/departments`)
| Method | Path | Access | Purpose / Notes |
| :--- | :--- | :--- | :--- |
| `GET` | `/admin/overview` | `ADMIN` | Users by role, jobs by status, app totals, upcoming interviews |
| `GET` | `/admin/users` | `ADMIN` | Paginated users; filter by `role`, `is_active`, `q` |
| `POST` | `/admin/users` | `ADMIN` | Create internal user (`RECRUITER`/`HIRING_MANAGER`/`ADMIN`) |
| `PATCH` | `/admin/users/:id` | `ADMIN` | Update role or `is_active` (cannot self-deactivate); logs audit |
| `POST` | `/admin/users/:id/reset-password` | `ADMIN` | Admin-assisted reset; revokes tokens; logs audit |
| `GET` | `/admin/audit-logs` | `ADMIN` | Read-only paginated log; filter `actor_id`, `action`, `entity_type`, date range |
| `GET` | `/departments` | Public / Auth | List active departments (Admin can pass `includeInactive=true`) |
| `POST` | `/departments` | `ADMIN` | Create department |
| `PATCH` | `/departments/:id` | `ADMIN` | Rename or toggle `is_active` |

### 2.4 Jobs (`/jobs`)
| Method | Path | Access | Purpose / Notes |
| :--- | :--- | :--- | :--- |
| `GET` | `/jobs` | Public* | Lists `PUBLISHED` jobs publicly; internal roles may filter `DRAFT`/`CLOSED` (HM scoped to assigned) |
| `GET` | `/jobs/:id` | Public* | Public sees `PUBLISHED` only; HM assigned only; Recruiter/Admin all |
| `POST` | `/jobs` | `RECRUITER`, `ADMIN` | Create `DRAFT` job |
| `PATCH` | `/jobs/:id` | `RECRUITER`, `ADMIN` | Update job details |
| `PATCH` | `/jobs/:id/status` | `RECRUITER`, `ADMIN` | Transition `DRAFT ↔ PUBLISHED ↔ CLOSED`; writes audit log |

*Filters on `GET /jobs`:* `q`, `department_id`, `location`, `work_mode`, `employment_type`, `status` (internal only).

### 2.5 Candidate Profiles & Recruiter Notes (`/candidates`)
| Method | Path | Access | Purpose / Notes |
| :--- | :--- | :--- | :--- |
| `GET` | `/candidates/me` | `APPLICANT` | Own profile + uploaded resume list |
| `PATCH` | `/candidates/me` | `APPLICANT` | Update own profile fields |
| `GET` | `/candidates` | `RECRUITER`, `ADMIN` | Searchable directory (`q`, `skill`, `job_id`, `stage`) |
| `GET` | `/candidates/:id` | `RECRUITER`, `ADMIN`, `HIRING_MANAGER` (assigned) | Profile + scoped applications & resumes |
| `GET` | `/applications/:id/notes` | `RECRUITER`, `ADMIN`, `HIRING_MANAGER` (assigned & `visible_to_hm`) | Internal notes only — **`APPLICANT` → `403`** |
| `POST` | `/applications/:id/notes` | `RECRUITER`, `ADMIN` | Create internal note |
| `DELETE` | `/applications/:id/notes/:noteId` | Author / `ADMIN` | Soft-delete note |

### 2.6 Resumes (`/resumes`)
| Method | Path | Access | Purpose / Notes |
| :--- | :--- | :--- | :--- |
| `POST` | `/resumes` | `APPLICANT` | `multipart/form-data` (`file`); checks ext, MIME, magic bytes, `≤ 5 MB` |
| `GET` | `/resumes/me` | `APPLICANT` | List own resumes |
| `GET` | `/resumes/:id/download` | Owning `APPLICANT`, `RECRUITER`, `ADMIN`, assigned `HIRING_MANAGER` | Verifies scope, logs `RESUME_DOWNLOADED`, returns `{ downloadUrl, expiresIn: 300 }` (or streams w/ `attachment` + `nosniff`) |

### 2.7 Applications (`/applications`)
| Method | Path | Access | Purpose / Notes |
| :--- | :--- | :--- | :--- |
| `POST` | `/applications` | `APPLICANT` | Body: `{ job_id, resume_id, cover_note? }`. Enforces open job, owned resume, unique `(job_id, candidate_profile_id)` (`409`) |
| `GET` | `/applications/me` | `APPLICANT` | Candidate-safe DTO list (status, dates, upcoming interview summary; **NO notes/feedback/rejection codes**) |
| `POST` | `/applications/:id/withdraw` | Owning `APPLICANT` | *Optional — gated by `DEC-12`*; pre-`SELECTED`/`REJECTED` only |
| `GET` | `/applications` | `RECRUITER`, `ADMIN`, `HIRING_MANAGER` (assigned) | Pipeline list (`job_id`, `stage`, `q`, `date_from`, `date_to`) |
| `GET` | `/applications/:id` | Role-scoped | Returns `CandidateDTO` to Applicant, `InternalDTO` to Recruiter/Admin/assigned HM |
| `PATCH` | `/applications/:id/stage` | `RECRUITER`, `ADMIN` | Body: `{ to_stage, internal_note?, rejection_reason_code? }`; atomic tx + history + notification |
| `GET` | `/applications/:id/history` | `RECRUITER`, `ADMIN`, `HIRING_MANAGER` (assigned) | Full immutable history (`internal_note` stripped if not authorized) |

### 2.8 Interviews & Feedback (`/interviews`)
| Method | Path | Access | Purpose / Notes |
| :--- | :--- | :--- | :--- |
| `POST` | `/interviews` | `RECRUITER`, `ADMIN` | Schedule interview; returns `warnings[]` if interviewer overlap detected (`DEC-07`) |
| `GET` | `/interviews` | `RECRUITER`, `ADMIN`, `HIRING_MANAGER` (assigned), `APPLICANT` (own) | Filter `status`, `from`, `to`, `job_id`, `application_id` |
| `GET` | `/interviews/:id` | Role-scoped | Applicant excluded from internal feedback |
| `PATCH` | `/interviews/:id` | `RECRUITER`, `ADMIN` | Reschedule/update link/mode/instructions; notifies participants |
| `PATCH` | `/interviews/:id/status` | `RECRUITER`, `ADMIN` | `COMPLETED`, `CANCELLED` (requires reason), `NO_SHOW` |
| `POST` | `/interviews/:id/feedback` | Assigned `interviewer_id` | Create/update internal feedback (`rating 1–5`, `recommendation`, comments) |
| `GET` | `/interviews/:id/feedback` | `RECRUITER`, `ADMIN`, Assigned `interviewer_id` | **`APPLICANT` → `403`** |

### 2.9 Notifications (`/notifications`)
| Method | Path | Access | Purpose / Notes |
| :--- | :--- | :--- | :--- |
| `GET` | `/notifications` | Authenticated | Own paginated notifications + `unreadCount` |
| `PATCH` | `/notifications/:id/read` | Owner | Mark single notification read |
| `PATCH` | `/notifications/read-all` | Authenticated | Mark all own notifications read |

### 2.10 Reports & Export (`/reports`)
| Method | Path | Access | Purpose / Notes |
| :--- | :--- | :--- | :--- |
| `GET` | `/reports/summary` | `RECRUITER`, `ADMIN`, `HIRING_MANAGER` (assigned) | Total jobs, active jobs, total apps, under review, shortlisted, scheduled interviews, selected, rejected, stage-wise counts (`date_from`, `date_to`, `department_id`, `job_id`) |
| `GET` | `/reports/export/applications.csv` | `RECRUITER`, `ADMIN` | Formula-injection-safe RFC-4180 CSV; logs `REPORT_EXPORTED` in `audit_logs` |

---

## 3. Security Rate Limits (Default Baseline)
- `POST /auth/login`, `POST /auth/register`: `10` req / `15 min` per IP+email key.
- `POST /resumes`: `20` uploads / hour per user.
- General authenticated endpoints: `120` req / minute per IP/user.
