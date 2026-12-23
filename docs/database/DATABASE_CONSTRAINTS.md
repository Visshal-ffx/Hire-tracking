# HireTrack – Database Constraints & Data Integrity Rules

| Control | Details |
| :--- | :--- |
| **Document ID** | `HT-DB-CON-001` |
| **Engine** | PostgreSQL 16+ |

## 1. Unique Constraints
- `users`: `UNIQUE (email)` — case-normalized via `LOWER(email)` unique index.
- `roles`: `UNIQUE (code)` · `permissions`: `UNIQUE (code)`.
- `refresh_tokens`: `UNIQUE (token_hash)` · `password_reset_tokens`: `UNIQUE (token_hash)`.
- `companies`: `UNIQUE (name)` · `departments`: `UNIQUE (company_id, name)`.
- `candidates`: `UNIQUE (user_id)` · `candidate_profiles`: `UNIQUE (candidate_id)`.
- `recruiters`: `UNIQUE (user_id)` · `recruiter_profiles`: `UNIQUE (recruiter_id)`.
- `skills`: `UNIQUE (LOWER(name))` · `job_categories`: `UNIQUE (name)`.
- `jobs`: `UNIQUE (job_code)`.
- `resumes`: partial `UNIQUE (candidate_id) WHERE is_primary = TRUE AND deleted_at IS NULL`.
- `resume_versions`: `UNIQUE (resume_id, version_number)` & `UNIQUE (storage_key)`.
- **`applications`**: **`UNIQUE (job_id, candidate_id) WHERE deleted_at IS NULL`** *(blocks duplicate active applications atomically)*.
- `application_documents`: `UNIQUE (storage_key)`.
- `interview_rounds`: `UNIQUE (job_id, sequence_number)`.
- `interview_feedback`: `UNIQUE (interview_id, author_user_id)`.
- `candidate_tags`: `UNIQUE (company_id, LOWER(name))`.

## 2. Check Constraints (Domain Integrity)
- `users.account_status`: `IN ('ACTIVE', 'INACTIVE', 'SUSPENDED', 'LOCKED')`.
- `candidate_profiles.profile_completion_pct`: `BETWEEN 0 AND 100`.
- `candidate_profiles.total_experience_years`: `>= 0`.
- `candidate_education`: `end_year IS NULL OR start_year IS NULL OR end_year >= start_year`.
- `candidate_experience`: `end_date IS NULL OR end_date >= start_date`.
- `jobs.status`: `IN ('DRAFT', 'PUBLISHED', 'CLOSED')`.
- `jobs.employment_type`: `IN ('FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP')`.
- `jobs`: `salary_min IS NULL OR salary_max IS NULL OR salary_min <= salary_max`.
- `jobs`: `experience_min_years IS NULL OR experience_max_years IS NULL OR experience_min_years <= experience_max_years`.
- `resume_versions.file_size_bytes`: `> 0 AND <= 5242880` (`5 MB`).
- `applications.status`: `IN ('APPLIED','UNDER_REVIEW','SHORTLISTED','INTERVIEW_SCHEDULED','INTERVIEW_COMPLETED','SELECTED','REJECTED')`.
- `applications`: `status <> 'REJECTED' OR rejection_reason_code IS NOT NULL` (`BR-10`).
- `interviews`: `scheduled_end > scheduled_start`.
- `interviews.status`: `IN ('SCHEDULED','RESCHEDULED','COMPLETED','CANCELLED','NO_SHOW')`.
- `interviews`: `status <> 'CANCELLED' OR cancellation_reason IS NOT NULL`.
- `interview_feedback.rating`: `BETWEEN 1 AND 5`.

## 3. Application-Level Security & Append-Only Hardening
- Production PostgreSQL app role should be granted **`INSERT, SELECT` only** on `audit_logs` and `application_status_history` (no `UPDATE`/`DELETE`).
- Multi-step mutations (application submission, stage update, interview scheduling, refresh rotation) **must** execute inside `BEGIN ... COMMIT` ACID transactions (`DBR-TX01`–`TX04`).
- Soft deletion (`deleted_at IS NULL`) must be applied consistently via repository query scopes.
