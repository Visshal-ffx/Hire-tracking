# HireTrack – Normalized PostgreSQL Schema Specification (3NF)

| Control | Details |
| :--- | :--- |
| **Document ID** | `HT-DB-SCHEMA-V2` |
| **Task** | Task 04 – Database & API Planning |
| **Engine** | **PostgreSQL 16+** (`pgcrypto` / built-in `gen_random_uuid()`) |
| **Total Tables** | **37 Tables** (31 requested entities + `candidate_tag_assignments` + `refresh_tokens`, `password_reset_tokens`, `notifications`, `audit_logs`, `ai_analysis_logs`) |
| **Normalization Target** | **3rd Normal Form (3NF)** — binary resumes strictly stored in AWS S3 / MinIO, never in PostgreSQL |

> **Global Column Rule:** Unless noted otherwise, every entity table includes `created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()` and `updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()` (maintained by trigger/ORM). Tables requiring audit preservation use `deleted_at TIMESTAMPTZ NULL` (soft delete). Exact constraints & indexes live in [DATABASE_CONSTRAINTS.md](./DATABASE_CONSTRAINTS.md) and [DATABASE_INDEXING.md](./DATABASE_INDEXING.md).

---

## Domain A — User Management & RBAC

| Table | Key Columns & PostgreSQL Types | Constraints / Defaults / Notes |
| :--- | :--- | :--- |
| **`users`** | `id UUID PK`, `email VARCHAR(255) NOT NULL`, `password_hash VARCHAR(255) NOT NULL`, `full_name VARCHAR(120) NOT NULL`, `account_status VARCHAR(20) NOT NULL`, `email_verified BOOLEAN NOT NULL`, `privacy_consent_at TIMESTAMPTZ NULL`, `last_login_at TIMESTAMPTZ NULL`, `deleted_at TIMESTAMPTZ NULL` | `UNIQUE(email)` (normalized lowercase); `DEFAULT 'ACTIVE'` (`ACTIVE\|INACTIVE\|SUSPENDED\|LOCKED`); `email_verified DEFAULT FALSE`; Argon2id or bcrypt hash |
| **`roles`** | `id UUID PK`, `code VARCHAR(40) NOT NULL`, `name VARCHAR(80) NOT NULL`, `description TEXT NULL` | `UNIQUE(code)`; seeded: `ADMIN`, `RECRUITER`, `HIRING_MANAGER`, `CANDIDATE` |
| **`permissions`** | `id UUID PK`, `code VARCHAR(80) NOT NULL`, `module VARCHAR(40) NOT NULL`, `description TEXT NULL` | `UNIQUE(code)` (e.g., `job:publish`, `note:read_private`, `ai:analyze`) |
| **`user_roles`** | `user_id UUID FK → users`, `role_id UUID FK → roles`, `assigned_by UUID NULL FK → users`, `assigned_at TIMESTAMPTZ NOT NULL` | Composite `PK(user_id, role_id)` — supports multi-role users |
| **`role_permissions`** | `role_id UUID FK → roles`, `permission_id UUID FK → permissions` | Composite `PK(role_id, permission_id)` |
| **`refresh_tokens`** | `id UUID PK`, `user_id UUID NOT NULL FK → users`, `family_id UUID NOT NULL`, `token_hash VARCHAR(128) NOT NULL`, `expires_at TIMESTAMPTZ NOT NULL`, `revoked_at TIMESTAMPTZ NULL`, `replaced_by_id UUID NULL FK → refresh_tokens` | `UNIQUE(token_hash)`; SHA-256 hashed opaque refresh token |
| **`password_reset_tokens`** | `id UUID PK`, `user_id UUID NOT NULL FK → users`, `token_hash VARCHAR(128) NOT NULL`, `expires_at TIMESTAMPTZ NOT NULL`, `used_at TIMESTAMPTZ NULL` | `UNIQUE(token_hash)`; single-use short TTL (`30m`) |

## Domain B — Candidate Management

| Table | Key Columns & PostgreSQL Types | Constraints / Defaults / Notes |
| :--- | :--- | :--- |
| **`candidates`** | `id UUID PK`, `user_id UUID NOT NULL FK → users`, `phone VARCHAR(30) NULL`, `current_location VARCHAR(120) NULL`, `deleted_at TIMESTAMPTZ NULL` | `UNIQUE(user_id)` (1:1 with `users`) |
| **`candidate_profiles`** | `id UUID PK`, `candidate_id UUID NOT NULL FK → candidates`, `headline VARCHAR(160) NULL`, `summary TEXT NULL`, `total_experience_years NUMERIC(4,1) NULL`, `linkedin_url VARCHAR(500) NULL`, `portfolio_url VARCHAR(500) NULL`, `profile_completion_pct SMALLINT NOT NULL DEFAULT 0` | `UNIQUE(candidate_id)`; `CHECK (total_experience_years >= 0)`; `CHECK (profile_completion_pct BETWEEN 0 AND 100)` |
| **`skills`** | `id UUID PK`, `name VARCHAR(80) NOT NULL`, `category VARCHAR(60) NULL` | `UNIQUE(LOWER(name))` functional index |
| **`candidate_skills`** | `candidate_id UUID FK → candidates`, `skill_id UUID FK → skills`, `proficiency VARCHAR(20) NULL`, `years_used NUMERIC(4,1) NULL` | Composite `PK(candidate_id, skill_id)`; `CHECK (proficiency IN ('BEGINNER','INTERMEDIATE','ADVANCED','EXPERT'))` |
| **`candidate_education`** | `id UUID PK`, `candidate_id UUID NOT NULL FK → candidates`, `institution VARCHAR(160) NOT NULL`, `degree VARCHAR(120) NOT NULL`, `field_of_study VARCHAR(120) NULL`, `start_year SMALLINT NULL`, `end_year SMALLINT NULL`, `grade VARCHAR(40) NULL` | `CHECK (end_year IS NULL OR start_year IS NULL OR end_year >= start_year)` |
| **`candidate_experience`** | `id UUID PK`, `candidate_id UUID NOT NULL FK → candidates`, `company_name VARCHAR(160) NOT NULL`, `job_title VARCHAR(120) NOT NULL`, `start_date DATE NOT NULL`, `end_date DATE NULL`, `is_current BOOLEAN NOT NULL DEFAULT FALSE`, `description TEXT NULL` | `CHECK (end_date IS NULL OR end_date >= start_date)` |
| **`candidate_certifications`** | `id UUID PK`, `candidate_id UUID NOT NULL FK → candidates`, `name VARCHAR(160) NOT NULL`, `issuer VARCHAR(120) NOT NULL`, `issued_date DATE NULL`, `expiry_date DATE NULL`, `credential_url VARCHAR(500) NULL` | `CHECK (expiry_date IS NULL OR issued_date IS NULL OR expiry_date >= issued_date)` |

## Domain C — Recruiter & Organization Management

| Table | Key Columns & PostgreSQL Types | Constraints / Defaults / Notes |
| :--- | :--- | :--- |
| **`companies`** | `id UUID PK`, `name VARCHAR(160) NOT NULL`, `website VARCHAR(300) NULL`, `industry VARCHAR(80) NULL`, `is_active BOOLEAN NOT NULL DEFAULT TRUE` | `UNIQUE(name)`; enables strict recruiter company scoping |
| **`departments`** | `id UUID PK`, `company_id UUID NOT NULL FK → companies`, `name VARCHAR(100) NOT NULL`, `is_active BOOLEAN NOT NULL DEFAULT TRUE` | `UNIQUE(company_id, name)` |
| **`recruiters`** | `id UUID PK`, `user_id UUID NOT NULL FK → users`, `company_id UUID NOT NULL FK → companies`, `department_id UUID NULL FK → departments`, `employee_code VARCHAR(40) NULL`, `is_active BOOLEAN NOT NULL DEFAULT TRUE` | `UNIQUE(user_id)`; scopes recruiter access to `company_id` |
| **`recruiter_profiles`** | `id UUID PK`, `recruiter_id UUID NOT NULL FK → recruiters`, `designation VARCHAR(120) NULL`, `phone VARCHAR(30) NULL`, `bio TEXT NULL` | `UNIQUE(recruiter_id)` |

## Domain D — Job Management

| Table | Key Columns & PostgreSQL Types | Constraints / Defaults / Notes |
| :--- | :--- | :--- |
| **`job_categories`** | `id UUID PK`, `name VARCHAR(100) NOT NULL`, `is_active BOOLEAN NOT NULL DEFAULT TRUE` | `UNIQUE(name)` |
| **`job_locations`** | `id UUID PK`, `city VARCHAR(100) NOT NULL`, `state VARCHAR(100) NULL`, `country VARCHAR(100) NOT NULL`, `work_mode VARCHAR(20) NOT NULL` | `UNIQUE(city, COALESCE(state,''), country, work_mode)`; `work_mode IN ('ONSITE','HYBRID','REMOTE')` |
| **`jobs`** | `id UUID PK`, `job_code VARCHAR(30) NOT NULL`, `company_id UUID NOT NULL FK → companies`, `department_id UUID NOT NULL FK → departments`, `category_id UUID NOT NULL FK → job_categories`, `location_id UUID NOT NULL FK → job_locations`, `recruiter_id UUID NOT NULL FK → recruiters`, `hiring_manager_user_id UUID NULL FK → users`, `title VARCHAR(150) NOT NULL`, `description TEXT NOT NULL`, `eligibility_criteria TEXT NOT NULL`, `employment_type VARCHAR(20) NOT NULL`, `experience_min_years NUMERIC(4,1) NULL`, `experience_max_years NUMERIC(4,1) NULL`, `salary_min NUMERIC(12,2) NULL`, `salary_max NUMERIC(12,2) NULL`, `salary_currency CHAR(3) DEFAULT 'INR'`, `status VARCHAR(20) NOT NULL DEFAULT 'DRAFT'`, `application_deadline DATE NULL`, `published_at TIMESTAMPTZ NULL`, `closed_at TIMESTAMPTZ NULL`, `deleted_at TIMESTAMPTZ NULL` | `UNIQUE(job_code)`; `status IN ('DRAFT','PUBLISHED','CLOSED')`; `employment_type IN ('FULL_TIME','PART_TIME','CONTRACT','INTERNSHIP')`; `CHECK (salary_min <= salary_max)`; `CHECK (experience_min_years <= experience_max_years)` |
| **`job_skills`** | `job_id UUID FK → jobs`, `skill_id UUID FK → skills`, `is_required BOOLEAN NOT NULL DEFAULT TRUE` | Composite `PK(job_id, skill_id)` |

## Domain E & F — Applications & Resume Versioning

| Table | Key Columns & PostgreSQL Types | Constraints / Defaults / Notes |
| :--- | :--- | :--- |
| **`resumes`** | `id UUID PK`, `candidate_id UUID NOT NULL FK → candidates`, `current_version_id UUID NULL`, `title VARCHAR(120) NOT NULL`, `is_primary BOOLEAN NOT NULL DEFAULT FALSE`, `deleted_at TIMESTAMPTZ NULL` | Logical resume container owned by candidate; `current_version_id` FK added after `resume_versions` creation |
| **`resume_versions`** | `id UUID PK`, `resume_id UUID NOT NULL FK → resumes`, `version_number INTEGER NOT NULL`, `original_filename VARCHAR(150) NOT NULL`, `storage_key VARCHAR(300) NOT NULL`, `mime_type VARCHAR(100) NOT NULL`, `file_size_bytes INTEGER NOT NULL`, `checksum_sha256 CHAR(64) NOT NULL`, `uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()` | `UNIQUE(resume_id, version_number)`; `UNIQUE(storage_key)`; `CHECK (file_size_bytes > 0 AND file_size_bytes <= 5242880)`. **Zero BLOBs stored in DB.** |
| **`applications`** | `id UUID PK`, `job_id UUID NOT NULL FK → jobs`, `candidate_id UUID NOT NULL FK → candidates`, `resume_version_id UUID NOT NULL FK → resume_versions`, `reviewed_by_recruiter_id UUID NULL FK → recruiters`, `status VARCHAR(30) NOT NULL DEFAULT 'APPLIED'`, `cover_note TEXT NULL`, `rejection_reason_code VARCHAR(50) NULL`, `submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()`, `deleted_at TIMESTAMPTZ NULL` | `UNIQUE(job_id, candidate_id)` *(active guard)*; `status IN ('APPLIED','UNDER_REVIEW','SHORTLISTED','INTERVIEW_SCHEDULED','INTERVIEW_COMPLETED','SELECTED','REJECTED')` *(SRS 7-stage pipeline!)* |
| **`application_status_history`** | `id UUID PK`, `application_id UUID NOT NULL FK → applications`, `from_status VARCHAR(30) NULL`, `to_status VARCHAR(30) NOT NULL`, `changed_by_user_id UUID NOT NULL FK → users`, `internal_note TEXT NULL`, `changed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()` | **Append-Only** (no `updated_at` / `deleted_at`) |
| **`application_documents`** | `id UUID PK`, `application_id UUID NOT NULL FK → applications`, `document_type VARCHAR(40) NOT NULL`, `original_filename VARCHAR(150) NOT NULL`, `storage_key VARCHAR(300) NOT NULL`, `mime_type VARCHAR(100) NOT NULL`, `file_size_bytes INTEGER NOT NULL`, `uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()` | `UNIQUE(storage_key)` (e.g., cover letter PDF, portfolio doc) |

## Domain G — Interview Management

| Table | Key Columns & PostgreSQL Types | Constraints / Defaults / Notes |
| :--- | :--- | :--- |
| **`interview_rounds`** | `id UUID PK`, `job_id UUID NOT NULL FK → jobs`, `sequence_number INTEGER NOT NULL`, `name VARCHAR(100) NOT NULL`, `default_duration_min INTEGER NOT NULL DEFAULT 45` | `UNIQUE(job_id, sequence_number)`; `CHECK (default_duration_min BETWEEN 15 AND 240)` |
| **`interviews`** | `id UUID PK`, `application_id UUID NOT NULL FK → applications`, `round_id UUID NULL FK → interview_rounds`, `scheduled_by_recruiter_id UUID NOT NULL FK → recruiters`, `interview_type VARCHAR(20) NOT NULL`, `scheduled_start TIMESTAMPTZ NOT NULL`, `scheduled_end TIMESTAMPTZ NOT NULL`, `timezone VARCHAR(64) NOT NULL DEFAULT 'Asia/Kolkata'`, `meeting_link_or_location VARCHAR(500) NOT NULL`, `candidate_instructions TEXT NULL`, `status VARCHAR(20) NOT NULL DEFAULT 'SCHEDULED'`, `rescheduled_count SMALLINT NOT NULL DEFAULT 0`, `cancellation_reason TEXT NULL` | `interview_type IN ('VIDEO','IN_PERSON','PHONE')`; `status IN ('SCHEDULED','RESCHEDULED','COMPLETED','CANCELLED','NO_SHOW')`; `CHECK (scheduled_end > scheduled_start)` |
| **`interview_participants`** | `interview_id UUID FK → interviews`, `user_id UUID FK → users`, `participant_role VARCHAR(20) NOT NULL`, `response_status VARCHAR(20) NOT NULL DEFAULT 'PENDING'` | Composite `PK(interview_id, user_id)`; `participant_role IN ('INTERVIEWER','PANELIST','COORDINATOR','CANDIDATE')` |
| **`interview_feedback`** | `id UUID PK`, `interview_id UUID NOT NULL FK → interviews`, `author_user_id UUID NOT NULL FK → users`, `rating SMALLINT NOT NULL`, `recommendation VARCHAR(20) NOT NULL`, `strengths TEXT NULL`, `concerns TEXT NULL`, `comments TEXT NULL` | `UNIQUE(interview_id, author_user_id)`; `CHECK (rating BETWEEN 1 AND 5)`; `recommendation IN ('STRONG_YES','YES','NEUTRAL','NO','STRONG_NO')` |

## Domain H & I — Recruiter Notes, Tags, Notifications, Audit & AI Logs

| Table | Key Columns & PostgreSQL Types | Constraints / Defaults / Notes |
| :--- | :--- | :--- |
| **`recruiter_notes`** | `id UUID PK`, `candidate_id UUID NOT NULL FK → candidates`, `application_id UUID NULL FK → applications`, `author_recruiter_id UUID NOT NULL FK → recruiters`, `content TEXT NOT NULL`, `is_private BOOLEAN NOT NULL DEFAULT TRUE`, `follow_up_date DATE NULL`, `deleted_at TIMESTAMPTZ NULL` | **Never returned to `CANDIDATE` role** |
| **`candidate_tags`** | `id UUID PK`, `company_id UUID NOT NULL FK → companies`, `name VARCHAR(50) NOT NULL`, `color_hex CHAR(7) NULL` | `UNIQUE(company_id, LOWER(name))` |
| **`candidate_tag_assignments`** | `candidate_id UUID FK → candidates`, `tag_id UUID FK → candidate_tags`, `assigned_by_recruiter_id UUID NOT NULL FK → recruiters`, `assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW()` | Composite `PK(candidate_id, tag_id)` — proper 3NF M:N junction |
| **`notifications`** | `id UUID PK`, `recipient_user_id UUID NOT NULL FK → users`, `type VARCHAR(40) NOT NULL`, `title VARCHAR(160) NOT NULL`, `message TEXT NOT NULL`, `entity_type VARCHAR(40) NULL`, `entity_id UUID NULL`, `is_read BOOLEAN NOT NULL DEFAULT FALSE`, `read_at TIMESTAMPTZ NULL` | Own-user scoped feed |
| **`audit_logs`** | `id UUID PK`, `actor_user_id UUID NULL FK → users`, `action VARCHAR(80) NOT NULL`, `entity_type VARCHAR(50) NOT NULL`, `entity_id UUID NULL`, `metadata JSONB NOT NULL DEFAULT '{}'`, `ip_address INET NULL`, `created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()` | **Append-Only**; no raw passwords, tokens, or resume text |
| **`ai_analysis_logs`** | `id UUID PK`, `requested_by_user_id UUID NOT NULL FK → users`, `feature_type VARCHAR(50) NOT NULL`, `provider VARCHAR(20) NOT NULL DEFAULT 'xai'`, `model_id VARCHAR(80) NOT NULL`, `job_id UUID NULL FK → jobs`, `resume_version_id UUID NULL FK → resume_versions`, `status VARCHAR(20) NOT NULL`, `input_tokens INTEGER NULL`, `output_tokens INTEGER NULL`, `latency_ms INTEGER NULL`, `structured_result JSONB NULL`, `error_code VARCHAR(50) NULL`, `created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()` | Decision-support only; **raw resume text NOT persisted in prompt logs** |
