# HireTrack – Implemented Database Schema (`hiretrack_db`)

| Control | Details |
| :--- | :--- |
| **Document ID** | `HT-DB-IMPL-001` |
| **Task** | Task 05 – Database Implementation |
| **Engine** | **PostgreSQL 16+** + **Prisma ORM v5** |
| **Migration** | `backend/prisma/migrations/20261223000001_init_hiretrack_core/migration.sql` |
| **Schema File** | `backend/prisma/schema.prisma` |
| **Tables Implemented** | **7 Core Relational Tables** |
| **Live Execution Status** | **SQL & Prisma authored; live migration NOT yet executed** (`node` & `psql`/`docker` not installed on workstation) |

> **Upgrade Path Note:** Task 05 implements the **7 required core tables** (`users`, `jobs`, `candidates`, `applications`, `resumes`, `interviews`, `recruiter_notes`) aligned with the **7 mandated SRS pipeline stages** (`HIRETRACK_MASTER_RULES.md §3.E`). Future migrations expand smoothly toward the full **37-table normalized 3NF target** documented in [docs/database/DATABASE_SCHEMA.md](./database/DATABASE_SCHEMA.md) (`application_status_history`, `refresh_tokens`, `notifications`, `audit_logs`, `companies`, `departments`, etc.) without breaking UUID keys or constraints.

---

## Enums
- `user_role`: `ADMIN`, `RECRUITER`, `HIRING_MANAGER`, `CANDIDATE`
- `account_status`: `ACTIVE`, `INACTIVE`, `SUSPENDED`
- `employment_type`: `FULL_TIME`, `PART_TIME`, `CONTRACT`, `INTERNSHIP`
- `job_status`: `DRAFT`, `PUBLISHED`, `CLOSED`
- `application_status` *(exact 7 SRS stages)*: `APPLIED`, `UNDER_REVIEW`, `SHORTLISTED`, `INTERVIEW_SCHEDULED`, `INTERVIEW_COMPLETED`, `SELECTED`, `REJECTED`
- `interview_type`: `VIDEO`, `IN_PERSON`, `PHONE`
- `interview_status`: `SCHEDULED`, `RESCHEDULED`, `COMPLETED`, `CANCELLED`, `NO_SHOW`

---

## 1. `users`
| Column | PostgreSQL Type | Constraints / Default |
| :--- | :--- | :--- |
| `id` | `UUID` | `PK DEFAULT gen_random_uuid()` |
| `full_name` | `VARCHAR(120)` | `NOT NULL`, `CHECK (char_length(trim(full_name)) >= 2)` |
| `email` | `VARCHAR(255)` | `NOT NULL UNIQUE` + `UNIQUE INDEX (LOWER(email))` |
| `password_hash` | `VARCHAR(255)` | `NOT NULL` (bcrypt cost `12`; never plain text) |
| `role` | `user_role` | `NOT NULL DEFAULT 'CANDIDATE'` |
| `account_status` | `account_status` | `NOT NULL DEFAULT 'ACTIVE'` |
| `created_at` / `updated_at` | `TIMESTAMPTZ(6)` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` (`updated_at` trigger) |
*Indexes:* `uq_users_email_lower`, `idx_users_role_status (role, account_status)`.

## 2. `jobs`
| Column | PostgreSQL Type | Constraints / Default |
| :--- | :--- | :--- |
| `id` | `UUID` | `PK DEFAULT gen_random_uuid()` |
| `recruiter_id` | `UUID` | `NOT NULL FK → users(id) ON DELETE RESTRICT ON UPDATE CASCADE` |
| `job_title` | `VARCHAR(150)` | `NOT NULL` |
| `department` | `VARCHAR(100)` | `NOT NULL` |
| `job_description` | `TEXT` | `NOT NULL` |
| `required_skills` | `TEXT[]` | `NOT NULL DEFAULT '{}'` |
| `employment_type` | `employment_type` | `NOT NULL DEFAULT 'FULL_TIME'` |
| `location` | `VARCHAR(120)` | `NOT NULL` |
| `salary_min` / `salary_max` | `DECIMAL(12,2)` | `NULL`, `CHECK (salary_min <= salary_max)`, non-negative |
| `experience_required` | `VARCHAR(80)` | `NOT NULL` |
| `job_status` | `job_status` | `NOT NULL DEFAULT 'DRAFT'` |
| `application_deadline` | `DATE` | `NULL` |
| `created_at` / `updated_at` | `TIMESTAMPTZ(6)` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` |
*Indexes:* `idx_jobs_recruiter_id`, `idx_jobs_status_deadline`, `idx_jobs_dept_location`, `idx_jobs_skills_gin` (GIN).

## 3. `candidates`
| Column | PostgreSQL Type | Constraints / Default |
| :--- | :--- | :--- |
| `id` | `UUID` | `PK DEFAULT gen_random_uuid()` |
| `user_id` | `UUID` | `NOT NULL UNIQUE FK → users(id) ON DELETE RESTRICT ON UPDATE CASCADE` |
| `phone` | `VARCHAR(30)` | `NULL` |
| `date_of_birth` | `DATE` | `NULL` |
| `location` | `VARCHAR(120)` | `NULL` |
| `education` / `experience` | `TEXT` | `NULL` |
| `skills` | `TEXT[]` | `NOT NULL DEFAULT '{}'` |
| `portfolio_url` / `linkedin_url` | `VARCHAR(500)` | `NULL` |
| `created_at` / `updated_at` | `TIMESTAMPTZ(6)` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` |
*Indexes:* `idx_candidates_location`, `idx_candidates_skills_gin` (GIN).

## 4. `applications`
| Column | PostgreSQL Type | Constraints / Default |
| :--- | :--- | :--- |
| `id` | `UUID` | `PK DEFAULT gen_random_uuid()` |
| `job_id` | `UUID` | `NOT NULL FK → jobs(id) ON DELETE RESTRICT ON UPDATE CASCADE` |
| `candidate_id` | `UUID` | `NOT NULL FK → candidates(id) ON DELETE RESTRICT ON UPDATE CASCADE` |
| `application_status` | `application_status` | `NOT NULL DEFAULT 'APPLIED'` |
| `rejection_reason_code` | `VARCHAR(50)` | `NULL`; `CHECK (application_status <> 'REJECTED' OR rejection_reason_code IS NOT NULL)` |
| `applied_at` / `updated_at` | `TIMESTAMPTZ(6)` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` |
*Unique Constraint:* `uq_applications_job_candidate (job_id, candidate_id)` prevents duplicate applications.  
*Indexes:* `idx_applications_job_status`, `idx_applications_candidate_applied`.

## 5. `resumes`
| Column | PostgreSQL Type | Constraints / Default |
| :--- | :--- | :--- |
| `id` | `UUID` | `PK DEFAULT gen_random_uuid()` |
| `candidate_id` | `UUID` | `NOT NULL FK → candidates(id) ON DELETE RESTRICT ON UPDATE CASCADE` |
| `application_id` | `UUID` | `NULL FK → applications(id) ON DELETE SET NULL ON UPDATE CASCADE` |
| `file_name` | `VARCHAR(150)` | `NOT NULL` |
| `file_url` | `VARCHAR(500)` | `NOT NULL UNIQUE` *(private S3/MinIO object key — never public URL or BLOB)* |
| `file_type` | `VARCHAR(100)` | `NOT NULL`, `CHECK` allow-list (`PDF` / `DOCX` MIME only) |
| `file_size` | `INTEGER` | `NOT NULL`, `CHECK (file_size > 0 AND file_size <= 5242880)` |
| `uploaded_at` | `TIMESTAMPTZ(6)` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` |
*Indexes:* `idx_resumes_candidate_id`, `idx_resumes_application_id`.

## 6. `interviews`
| Column | PostgreSQL Type | Constraints / Default |
| :--- | :--- | :--- |
| `id` | `UUID` | `PK DEFAULT gen_random_uuid()` |
| `application_id` | `UUID` | `NOT NULL FK → applications(id) ON DELETE RESTRICT ON UPDATE CASCADE` |
| `recruiter_id` | `UUID` | `NOT NULL FK → users(id) ON DELETE RESTRICT ON UPDATE CASCADE` |
| `interview_date` | `DATE` | `NOT NULL` |
| `interview_time` | `VARCHAR(20)` | `NOT NULL` |
| `timezone` | `VARCHAR(64)` | `NOT NULL DEFAULT 'Asia/Kolkata'` |
| `interview_type` | `interview_type` | `NOT NULL DEFAULT 'VIDEO'` |
| `meeting_link` | `VARCHAR(500)` | `NULL` |
| `interview_status` | `interview_status` | `NOT NULL DEFAULT 'SCHEDULED'` |
| `interviewer_feedback` | `TEXT` | `NULL` *(internal only — never returned to `CANDIDATE`)* |
| `created_at` / `updated_at` | `TIMESTAMPTZ(6)` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` |
*Indexes:* `idx_interviews_application_id`, `idx_interviews_recruiter_date`, `idx_interviews_status_date`.

## 7. `recruiter_notes`
| Column | PostgreSQL Type | Constraints / Default |
| :--- | :--- | :--- |
| `id` | `UUID` | `PK DEFAULT gen_random_uuid()` |
| `recruiter_id` | `UUID` | `NOT NULL FK → users(id) ON DELETE RESTRICT ON UPDATE CASCADE` |
| `application_id` | `UUID` | `NOT NULL FK → applications(id) ON DELETE RESTRICT ON UPDATE CASCADE` |
| `note_content` | `TEXT` | `NOT NULL`, `CHECK (char_length(trim(note_content)) > 0)` |
| `created_at` / `updated_at` | `TIMESTAMPTZ(6)` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` |
*Indexes:* `idx_recruiter_notes_application_id`, `idx_recruiter_notes_recruiter_id`.
*Security:* **Strictly hidden from `CANDIDATE` role in all API responses.**
