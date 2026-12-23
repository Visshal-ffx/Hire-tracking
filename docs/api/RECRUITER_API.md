# HireTrack – Recruiter Notes API (`/api/v1/recruiter-notes`)

| Method | Endpoint | Auth | Required Role / Scope |
| :--- | :--- | :---: | :--- |
| `POST` | `/recruiter-notes` | Required | `RECRUITER` (company-scoped), `ADMIN` |
| `GET` | `/recruiter-notes/:candidateId` | Required | `RECRUITER` (company-scoped), `ADMIN`, assigned `HIRING_MANAGER` (`is_private = false` only) |
| `PATCH` | `/recruiter-notes/:id` | Required | Note author (`RECRUITER`) or `ADMIN` |
| `DELETE` | `/recruiter-notes/:id` | Required | Note author (`RECRUITER`) or `ADMIN` (soft delete) |

> **Strict Confidentiality Rule (`BR-07`):** **ALL `/recruiter-notes/*` endpoints unconditionally return `403 FORBIDDEN` to `CANDIDATE` users**, including when a candidate passes their own `:candidateId`.

### `POST /recruiter-notes`
- **Body:** `{ "candidate_id": "uuid", "application_id"?: "uuid", "content": "Strong PostgreSQL indexing knowledge.", "is_private": true, "follow_up_date"?: "2026-12-30" }`.
- **Validation:** `content` `1–4000` chars; verifies recruiter's `company_id` owns the linked application/job.
- **Response `201`:** Created note record (`author_recruiter_id` derived from auth session — never client input).

### `GET /recruiter-notes/:candidateId`
- Filters: `application_id?`, `page`, `limit`. Excludes `deleted_at IS NOT NULL`.
- `HIRING_MANAGER` sees only notes where `is_private = false` AND the linked application belongs to a job assigned to that HM.

### `PATCH /recruiter-notes/:id`
- Updates `content`, `is_private`, or `follow_up_date`. Only author or `ADMIN` permitted (`403` otherwise).

### `DELETE /recruiter-notes/:id`
- Soft deletes (`deleted_at = NOW()`). Logs `RECRUITER_NOTE_DELETED` in `audit_logs`.
