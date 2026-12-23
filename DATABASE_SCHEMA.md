# HireTrack – Database Schema & ER Diagram

| Document Control | Details |
| :--- | :--- |
| **Document ID** | `HT-DB-001` |
| **Engine** | **PostgreSQL 16+** |
| **Version** | `1.0` |
| **Status** | Design Baseline — Ready for Migration Implementation in Sprint 1 |
| **Date** | 2026-12-23 |
| **Conventions** | `snake_case`, UUID v4 PKs (`gen_random_uuid()`), UTC `TIMESTAMPTZ`, explicit `CHECK`/`UNIQUE`/`FK` constraints |

---

## 1. Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    USERS ||--o{ REFRESH_TOKENS : "has"
    USERS ||--o| CANDIDATE_PROFILES : "owns (applicant)"
    USERS ||--o{ JOBS : "creates (recruiter)"
    USERS ||--o{ JOBS : "assigned_as_hm"
    DEPARTMENTS ||--o{ JOBS : "categorizes"
    CANDIDATE_PROFILES ||--o{ RESUMES : "uploads"
    CANDIDATE_PROFILES ||--o{ APPLICATIONS : "submits"
    JOBS ||--o{ APPLICATIONS : "receives"
    RESUMES ||--o{ APPLICATIONS : "snapshot_attached"
    APPLICATIONS ||--o{ APPLICATION_STAGE_HISTORY : "tracks"
    APPLICATIONS ||--o{ RECRUITER_NOTES : "has_internal_notes"
    APPLICATIONS ||--o{ INTERVIEWS : "schedules"
    USERS ||--o{ INTERVIEWS : "conducts (interviewer)"
    INTERVIEWS ||--o{ INTERVIEW_FEEDBACK : "collects"
    USERS ||--o{ INTERVIEW_FEEDBACK : "submits"
    USERS ||--o{ NOTIFICATIONS : "receives"
    USERS ||--o{ AUDIT_LOGS : "triggers"
```

---

## 2. Enumeration Types (PostgreSQL `ENUM`)

| Enum Type | Values |
| :--- | :--- |
| `user_role` | `ADMIN`, `RECRUITER`, `HIRING_MANAGER`, `APPLICANT` |
| `work_mode` | `ONSITE`, `HYBRID`, `REMOTE` |
| `employment_type` | `FULL_TIME`, `PART_TIME`, `CONTRACT`, `INTERNSHIP` |
| `job_status` | `DRAFT`, `PUBLISHED`, `CLOSED` |
| `application_stage` | `APPLIED`, `UNDER_REVIEW`, `SHORTLISTED`, `INTERVIEW_SCHEDULED`, `INTERVIEW_COMPLETED`, `SELECTED`, `REJECTED` *(optional `WITHDRAWN` pending `DEC-12`)* |
| `interview_mode` | `IN_PERSON`, `VIDEO`, `PHONE` |
| `interview_status` | `SCHEDULED`, `RESCHEDULED`, `COMPLETED`, `CANCELLED`, `NO_SHOW` |
| `hiring_recommendation` | `STRONG_YES`, `YES`, `NEUTRAL`, `NO`, `STRONG_NO` |
| `notification_type` | `APPLICATION_SUBMITTED`, `STAGE_CHANGED`, `APPLICATION_WITHDRAWN`, `INTERVIEW_SCHEDULED`, `INTERVIEW_RESCHEDULED`, `INTERVIEW_CANCELLED`, `INTERVIEWER_ASSIGNED`, `SYSTEM` |

---

## 3. Table Definitions

### 3.1 `users`
| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK DEFAULT gen_random_uuid()` | Unique user ID |
| `email` | `VARCHAR(255)` | `NOT NULL UNIQUE` | Stored lowercase & trimmed |
| `password_hash` | `VARCHAR(255)` | `NOT NULL` | `bcrypt` cost 12 |
| `full_name` | `VARCHAR(120)` | `NOT NULL` | Display name |
| `role` | `user_role` | `NOT NULL DEFAULT 'APPLICANT'` | Enforced by backend |
| `is_active` | `BOOLEAN` | `NOT NULL DEFAULT TRUE` | False blocks login & refresh |
| `must_change_password` | `BOOLEAN` | `NOT NULL DEFAULT FALSE` | True after admin temp reset |
| `privacy_consent_at` | `TIMESTAMPTZ` | `NULL` | Populated on applicant signup |
| `last_login_at` | `TIMESTAMPTZ` | `NULL` | UTC timestamp |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Audit |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Updated via trigger/ORM |
| `deleted_at` | `TIMESTAMPTZ` | `NULL` | Soft-delete / DPDP/GDPR hook |

### 3.2 `refresh_tokens`
| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK` | Token record ID |
| `user_id` | `UUID` | `NOT NULL FK → users(id) ON DELETE CASCADE` | Owner |
| `family_id` | `UUID` | `NOT NULL` | Detects token-reuse replay attacks |
| `token_hash` | `VARCHAR(128)` | `NOT NULL UNIQUE` | SHA-256 hash of opaque token |
| `expires_at` | `TIMESTAMPTZ` | `NOT NULL` | 7 days from issue |
| `revoked_at` | `TIMESTAMPTZ` | `NULL` | Set on rotation/logout/deactivate |
| `replaced_by_id` | `UUID` | `NULL FK → refresh_tokens(id)` | Rotation chain |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Audit |

### 3.3 `departments`
| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK` | Department ID |
| `name` | `VARCHAR(100)` | `NOT NULL UNIQUE` | e.g., Engineering, Product, Sales |
| `is_active` | `BOOLEAN` | `NOT NULL DEFAULT TRUE` | Inactive hidden from new jobs |
| `created_at` / `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Audit |

### 3.4 `jobs`
| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK` | Job ID |
| `job_code` | `VARCHAR(30)` | `NOT NULL UNIQUE` | e.g., `HT-JOB-0001` |
| `title` | `VARCHAR(150)` | `NOT NULL` | Role title |
| `department_id` | `UUID` | `NOT NULL FK → departments(id)` | Category |
| `location` | `VARCHAR(120)` | `NOT NULL` | City/Region |
| `work_mode` | `work_mode` | `NOT NULL` | Onsite / Hybrid / Remote |
| `employment_type` | `employment_type` | `NOT NULL` | Full-time, etc. |
| `description` | `TEXT` | `NOT NULL` | Role details |
| `required_skills` | `TEXT[]` | `NOT NULL DEFAULT '{}'` | Skill tags |
| `eligibility_criteria` | `TEXT` | `NOT NULL` | Qualifications / experience |
| `salary_min` / `salary_max` | `NUMERIC(12,2)` | `NULL CHECK (salary_min <= salary_max)` | Optional range |
| `salary_currency` | `CHAR(3)` | `NULL DEFAULT 'INR'` | ISO currency code (`INR`/`USD`) |
| `application_deadline` | `DATE` | `NULL` | Blocks apps after date |
| `status` | `job_status` | `NOT NULL DEFAULT 'DRAFT'` | Lifecycle state |
| `created_by` | `UUID` | `NOT NULL FK → users(id)` | Recruiter / Admin |
| `hiring_manager_id` | `UUID` | `NULL FK → users(id)` | Assigned HM (scoped access) |
| `published_at` / `closed_at` | `TIMESTAMPTZ` | `NULL` | Lifecycle timestamps |
| `created_at` / `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Audit |

### 3.5 `candidate_profiles`
| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK` | Profile ID |
| `user_id` | `UUID` | `NOT NULL UNIQUE FK → users(id)` | 1:1 with `APPLICANT` user |
| `phone` | `VARCHAR(30)` | `NULL` | Contact number |
| `location` | `VARCHAR(120)` | `NULL` | Current city |
| `headline` | `VARCHAR(160)` | `NULL` | Short professional headline |
| `summary` | `TEXT` | `NULL` | Bio / experience overview |
| `experience_years` | `NUMERIC(4,1)` | `NULL CHECK (experience_years >= 0)` | Total experience |
| `skills` | `TEXT[]` | `NOT NULL DEFAULT '{}'` | Self-declared skills |
| `education_summary` | `TEXT` | `NULL` | Degree / institution summary |
| `linkedin_url` / `portfolio_url` | `VARCHAR(500)` | `NULL` | Validated `https://` URLs |
| `created_at` / `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Audit |

### 3.6 `resumes`
| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK` | Resume ID |
| `candidate_profile_id` | `UUID` | `NOT NULL FK → candidate_profiles(id)` | Owning applicant |
| `original_filename` | `VARCHAR(150)` | `NOT NULL` | Sanitized display name |
| `storage_key` | `VARCHAR(300)` | `NOT NULL UNIQUE` | `resumes/YYYY/MM/<uuid>.ext` |
| `mime_type` | `VARCHAR(100)` | `NOT NULL` | Verified allow-listed MIME |
| `file_size_bytes` | `INTEGER` | `NOT NULL CHECK (file_size_bytes > 0 AND file_size_bytes <= 5242880)` | Strict 5 MB DB guard |
| `checksum_sha256` | `CHAR(64)` | `NOT NULL` | Integrity / dedupe audit |
| `uploaded_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Immutable upload time |
| `deleted_at` | `TIMESTAMPTZ` | `NULL` | Soft-delete / retention hook |

### 3.7 `applications`
| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK` | Application ID |
| `job_id` | `UUID` | `NOT NULL FK → jobs(id)` | Target job |
| `candidate_profile_id` | `UUID` | `NOT NULL FK → candidate_profiles(id)` | Applicant |
| `resume_id` | `UUID` | `NOT NULL FK → resumes(id)` | **Immutable snapshot (`DEC-03`)** |
| `cover_note` | `TEXT` | `NULL` | Optional candidate message |
| `current_stage` | `application_stage` | `NOT NULL DEFAULT 'APPLIED'` | Current state |
| `rejection_reason_code` | `VARCHAR(50)` | `NULL` | Internal only; required when `REJECTED` |
| `withdrawal_reason` | `TEXT` | `NULL` | Reserved if optional `WITHDRAWN` enabled (`DEC-12`) |
| `applied_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Submission timestamp |
| `stage_updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Last stage change |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Audit |
| **Constraint** | | **`UNIQUE (job_id, candidate_profile_id)`** | **Prevents duplicate applications (`BR-04`)** |

### 3.8 `application_stage_history` *(Append-Only)*
| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK` | History ID |
| `application_id` | `UUID` | `NOT NULL FK → applications(id) ON DELETE CASCADE` | Parent app |
| `from_stage` | `application_stage` | `NULL` | `NULL` on initial submission |
| `to_stage` | `application_stage` | `NOT NULL` | New stage |
| `changed_by` | `UUID` | `NOT NULL FK → users(id)` | Actor |
| `internal_note` | `TEXT` | `NULL` | Hidden from Applicants |
| `changed_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Immutable timestamp |

### 3.9 `recruiter_notes` *(Internal Only)*
| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK` | Note ID |
| `application_id` | `UUID` | `NOT NULL FK → applications(id) ON DELETE CASCADE` | Target application |
| `author_id` | `UUID` | `NOT NULL FK → users(id)` | Recruiter / Admin |
| `content` | `TEXT` | `NOT NULL` | Note body |
| `visible_to_hm` | `BOOLEAN` | `NOT NULL DEFAULT TRUE` | Controls HM visibility |
| `created_at` / `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Audit |
| `deleted_at` | `TIMESTAMPTZ` | `NULL` | Soft delete |

### 3.10 `interviews`
| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK` | Interview ID |
| `application_id` | `UUID` | `NOT NULL FK → applications(id) ON DELETE CASCADE` | Target application |
| `interviewer_id` | `UUID` | `NOT NULL FK → users(id)` | Assigned HM / Recruiter |
| `scheduled_by` | `UUID` | `NOT NULL FK → users(id)` | Recruiter / Admin |
| `round_title` | `VARCHAR(100)` | `NOT NULL` | e.g., Technical Round 1 |
| `scheduled_start` | `TIMESTAMPTZ` | `NOT NULL` | Stored UTC |
| `scheduled_end` | `TIMESTAMPTZ` | `NOT NULL CHECK (scheduled_end > scheduled_start)` | Stored UTC |
| `timezone` | `VARCHAR(64)` | `NOT NULL DEFAULT 'Asia/Kolkata'` | IANA TZ identifier |
| `mode` | `interview_mode` | `NOT NULL` | In-person / Video / Phone |
| `meeting_link_or_location` | `VARCHAR(500)` | `NOT NULL` | URL or physical address |
| `candidate_instructions` | `TEXT` | `NULL` | Shown to applicant |
| `status` | `interview_status` | `NOT NULL DEFAULT 'SCHEDULED'` | Current state |
| `cancellation_reason` | `TEXT` | `NULL` | Required when `CANCELLED` |
| `created_at` / `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Audit |

### 3.11 `interview_feedback` *(Internal Only)*
| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK` | Feedback ID |
| `interview_id` | `UUID` | `NOT NULL FK → interviews(id) ON DELETE CASCADE` | Interview |
| `author_id` | `UUID` | `NOT NULL FK → users(id)` | Interviewer |
| `rating` | `SMALLINT` | `NOT NULL CHECK (rating BETWEEN 1 AND 5)` | Score 1–5 |
| `recommendation` | `hiring_recommendation` | `NOT NULL` | Hire recommendation |
| `strengths` / `concerns` / `comments` | `TEXT` | `NULL` | Structured feedback |
| `created_at` / `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Audit |
| **Constraint** | | **`UNIQUE (interview_id, author_id)`** | One feedback record per interviewer |

### 3.12 `notifications`
| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK` | Notification ID |
| `recipient_id` | `UUID` | `NOT NULL FK → users(id) ON DELETE CASCADE` | Target user |
| `type` | `notification_type` | `NOT NULL` | Event type |
| `title` | `VARCHAR(160)` | `NOT NULL` | Concise heading |
| `message` | `TEXT` | `NOT NULL` | Role-safe body |
| `entity_type` / `entity_id` | `VARCHAR(40)` / `UUID` | `NULL` | Deep link target |
| `is_read` | `BOOLEAN` | `NOT NULL DEFAULT FALSE` | Unread badge filter |
| `read_at` | `TIMESTAMPTZ` | `NULL` | Timestamp read |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Sort index |

### 3.13 `audit_logs` *(Append-Only)*
| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PK` | Log ID |
| `actor_id` | `UUID` | `NULL FK → users(id)` | Nullable for failed logins |
| `action` | `VARCHAR(80)` | `NOT NULL` | e.g., `USER_ROLE_CHANGED`, `RESUME_DOWNLOADED` |
| `entity_type` | `VARCHAR(50)` | `NOT NULL` | e.g., `JOB`, `APPLICATION`, `RESUME` |
| `entity_id` | `UUID` | `NULL` | Target entity |
| `metadata` | `JSONB` | `NOT NULL DEFAULT '{}'` | Non-secret, non-raw-PII context |
| `ip_address` | `INET` | `NULL` | Security forensics |
| `user_agent` | `VARCHAR(300)` | `NULL` | Truncated UA |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Immutable timestamp |

---

## 4. Recommended Indexing Strategy

- `jobs`: `(status, application_deadline)`, `(department_id)`, `(hiring_manager_id)`, `GIN (required_skills)`
- `candidate_profiles`: `GIN (skills)`
- `applications`: `(job_id, current_stage)`, `(candidate_profile_id, applied_at DESC)`, `(current_stage, applied_at DESC)` *(plus automatic unique index on `(job_id, candidate_profile_id)`)*
- `application_stage_history`: `(application_id, changed_at ASC)`
- `interviews`: `(interviewer_id, scheduled_start, scheduled_end)` *partial index* `WHERE status IN ('SCHEDULED','RESCHEDULED')` for fast conflict checks; `(application_id)`
- `notifications`: `(recipient_id, is_read, created_at DESC)`
- `audit_logs`: `(created_at DESC)`, `(actor_id, created_at DESC)`, `(entity_type, entity_id)`
- `refresh_tokens`: `(user_id) WHERE revoked_at IS NULL`

## 5. Seed & Retention Notes
- **Migrations:** Forward-only versioned migrations under `database/migrations/` (Prisma Migrate or `node-pg-migrate`).
- **Synthetic Seed Data:** `database/seeds/` will populate 4 demo roles (1 Admin, 2 Recruiters, 2 Hiring Managers, 6 Applicants), 4 departments, 6 jobs, 10 applications across stages, sample interviews/feedback, and synthetic dummy PDFs. **Zero real PII.**
- **Retention Readiness (`DEC-09`):** `users.deleted_at` and `resumes.deleted_at` support anonymization/purging jobs in Phase 2 without breaking `applications` or `audit_logs` referential integrity.
