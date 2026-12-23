# HireTrack – Application API (`/api/v1/applications`)

| Method | Endpoint | Auth | Required Role / Scope |
| :--- | :--- | :---: | :--- |
| `POST` | `/applications` | Required | `CANDIDATE` |
| `GET` | `/applications` | Required | `ADMIN`, `RECRUITER` (company-scoped), `HIRING_MANAGER` (assigned), `CANDIDATE` (own only) |
| `GET` | `/applications/:id` | Required | Role-scoped (Safe DTO for `CANDIDATE`) |
| `PATCH` | `/applications/:id/status` | Required | `RECRUITER` (company-scoped), `ADMIN` |
| `GET` | `/applications/:id/history` | Required | Role-scoped (`internal_note` stripped for `CANDIDATE`) |
| `DELETE` | `/applications/:id` | Required | `ADMIN` (soft delete) or owning `CANDIDATE` *(only if `DEC-12` enabled)* |

### `POST /applications`
- **Body:** `{ "job_id": "uuid", "resume_version_id": "uuid", "cover_note": "Optional text" }`.
- **Business Rules:** Executes in **single ACID transaction** (`DBR-TX01`): verifies job is `PUBLISHED` & deadline not expired; verifies `resume_version_id` belongs to current candidate (`DEC-03` snapshot); enforces `UNIQUE (job_id, candidate_id)` (`409`); inserts `applications` (`status = 'APPLIED'`), initial `application_status_history` (`NULL → APPLIED`), and `notifications`.
- **Response `201`:** `{ "data": { "id": "uuid", "status": "APPLIED", "submitted_at": "..." } }`.
- **Errors:** `400 JOB_CLOSED_OR_EXPIRED`, `403 FOREIGN_RESUME`, `409 DUPLICATE_APPLICATION`.

### `GET /applications` & `GET /applications/:id`
- Filters: `job_id`, `status` (7 SRS stages), `q`, `date_from`, `date_to`, `page`, `limit`.
- **DTO Isolation (`BR-07`):** `CANDIDATE` never receives `rejection_reason_code`, `reviewed_by_recruiter_id`, `recruiter_notes`, or `interview_feedback`.

### `PATCH /applications/:id/status`
- **Mandated 7 Stages:** `APPLIED`, `UNDER_REVIEW`, `SHORTLISTED`, `INTERVIEW_SCHEDULED`, `INTERVIEW_COMPLETED`, `SELECTED`, `REJECTED`.
- **Body:** `{ "status": "REJECTED", "rejection_reason_code": "SKILL_GAP", "internal_note": "Missing PostgreSQL indexing depth" }`.
- **Rules:** `REJECTED` requires `rejection_reason_code`; backward correction requires non-empty `internal_note`. Atomic TX (`DBR-TX02`) updates status + appends `application_status_history` + writes `audit_logs` + creates notification.
- **Errors:** `400 INVALID_TRANSITION_OR_REASON`, `403 FORBIDDEN`, `404`.

### `GET /applications/:id/history`
- Chronological array of `{ from_status, to_status, changed_at, changed_by? }` (`internal_note` & internal actor omitted for `CANDIDATE`).

### `DELETE /applications/:id`
- Soft-deletes (`deleted_at = NOW()`) preserving `application_status_history` for audit. **`CANDIDATE` returns `403` unless `DEC-12` withdrawal is approved.**
