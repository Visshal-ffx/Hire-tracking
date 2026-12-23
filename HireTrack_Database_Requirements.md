# HireTrack – Database Requirements Specification

| Document Control | Details |
| :--- | :--- |
| **Document ID** | `HT-DBREQ-V1.0` |
| **Task** | Task 02 – Requirement Gathering & SRS Preparation (Day 2) |
| **Version** | `1.0` (Draft for Review & Sign-Off) |
| **Date** | 2026-12-23 |
| **Target Engine** | **PostgreSQL 16+** (preferred per `HIRETRACK_MASTER_RULES.md §2`) |
| **Detailed DDL/Column Design** | [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) |
| **Parent SRS** | [HireTrack_SRS_V1.0.md](./HireTrack_SRS_V1.0.md) |

---

## 1. Purpose & Relationship to `DATABASE_SCHEMA.md`

This document defines the **business-level database requirements, entity inventory, integrity constraints, security/privacy controls, migration/seeding rules, and backup/recovery requirements** for HireTrack. Column-by-column PostgreSQL types, ENUM definitions, and the Mermaid ER diagram are maintained in [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) (no duplication).

---

## 2. Database Engine & Design Standards

- **`DBR-01` (Engine):** PostgreSQL `16+` shall be used as the primary relational database (`HIRETRACK_MASTER_RULES.md §2`).
- **`DBR-02` (Keys):** All primary keys shall use UUID v4 (`gen_random_uuid()`) to prevent sequential ID enumeration attacks on public/API routes. Human-readable codes (e.g., `job_code = HT-JOB-0001`) are separate `UNIQUE` columns.
- **`DBR-03` (Timestamps & Timezones):** All timestamps shall be stored as UTC `TIMESTAMPTZ`. Scheduled interviews shall additionally persist an explicit IANA timezone identifier (`timezone VARCHAR(64)`).
- **`DBR-04` (Naming):** `snake_case` table and column names, singular-consistent ENUM labels in `UPPER_SNAKE_CASE`.
- **`DBR-05` (SQL Safety):** All queries shall use parameterized bindings / ORM prepared statements. Zero raw string interpolation.

---

## 3. Core Entities & Relationships Summary (13 Tables)

| # | Entity (Table) | Business Purpose | Key Relationships | Soft-Delete / Append-Only |
| :-: | :--- | :--- | :--- | :---: |
| 1 | `users` | Auth identity, role, active state, privacy consent | `1:N` `refresh_tokens`, `1:1` `candidate_profiles`, `1:N` `jobs` (creator & HM), `1:N` `notifications`, `1:N` `audit_logs` | Soft-delete (`deleted_at`) |
| 2 | `refresh_tokens` | Hashed rotating refresh tokens & family revocation | `N:1` `users`; self-FK `replaced_by_id` | Revoked via `revoked_at` |
| 3 | `departments` | Master reference list for job categorization | `1:N` `jobs` | Deactivate via `is_active` |
| 4 | `jobs` | Published/draft/closed job openings & HM assignment | `N:1` `departments`, `N:1` `users` (creator, HM), `1:N` `applications` | Status lifecycle (`CLOSED`) |
| 5 | `candidate_profiles` | Personal info, education, skills, experience, links | `1:1` `users`, `1:N` `resumes`, `1:N` `applications` | Via parent `users.deleted_at` |
| 6 | `resumes` | Resume metadata & private S3/MinIO UUID object key | `N:1` `candidate_profiles`, `1:N` `applications` | Soft-delete (`deleted_at`) |
| 7 | `applications` | Candidate-to-job link, immutable resume snapshot, current stage | `N:1` `jobs`, `N:1` `candidate_profiles`, `N:1` `resumes`, `1:N` history/notes/interviews | Stage terminal states |
| 8 | `application_stage_history` | Immutable trail of every stage transition | `N:1` `applications`, `N:1` `users` (`changed_by`) | **Append-Only** |
| 9 | `recruiter_notes` | Internal-only notes on applications | `N:1` `applications`, `N:1` `users` (`author_id`) | Soft-delete (`deleted_at`) |
| 10 | `interviews` | Scheduled interview rounds, mode, link, status | `N:1` `applications`, `N:1` `users` (interviewer, scheduler), `1:N` feedback | Status lifecycle |
| 11 | `interview_feedback` | Internal interviewer rating (`1–5`) & recommendation | `N:1` `interviews`, `N:1` `users` (`author_id`) | Unique per interviewer |
| 12 | `notifications` | In-app user notifications & read state | `N:1` `users` (`recipient_id`) | Read flag (`is_read`) |
| 13 | `audit_logs` | Immutable security & workflow forensics | `N:1` `users` (`actor_id`, nullable on failed login) | **Append-Only** |

---

## 4. Mandatory Integrity Constraints (`DBR-C*`)

| ID | Constraint Rule | Enforcement Mechanism | Acceptance Criteria |
| :--- | :--- | :--- | :--- |
| **DBR-C01** | Unique email per user account | `UNIQUE (email)` (normalized lowercase) | Inserting duplicate email fails with DB unique violation → API `409`. |
| **DBR-C02** | Prevent duplicate applications per job | `UNIQUE (job_id, candidate_profile_id)` | Concurrent duplicate POSTs insert exactly 1 row; 2nd returns `409`. |
| **DBR-C03** | Enforce valid 7-stage pipeline values | PostgreSQL `ENUM application_stage` | Invalid stage strings rejected by DB & API `400`. |
| **DBR-C04** | Resume size boundary | `CHECK (file_size_bytes > 0 AND file_size_bytes <= 5242880)` | `0`-byte or `>5 MB` metadata inserts fail DB check. |
| **DBR-C05** | Salary & experience sanity | `CHECK (salary_min <= salary_max)`, `CHECK (experience_years >= 0)` | Invalid ranges rejected at DB layer. |
| **DBR-C06** | Interview time validity | `CHECK (scheduled_end > scheduled_start)` | Negative/zero-length interview fails DB check. |
| **DBR-C07** | Interview rating bounds | `CHECK (rating BETWEEN 1 AND 5)` + `UNIQUE (interview_id, author_id)` | Ratings `0` or `6` fail DB check; duplicate feedback updates existing row. |
| **DBR-C08** | Referential integrity (no orphaned records) | Explicit `FOREIGN KEY` constraints on all child tables | Deleting parent violating historical record integrity is restricted/managed cleanly. |
| **DBR-C09** | Immutable history & audit records | Application DB role granted `INSERT, SELECT` only on `audit_logs` and `application_stage_history` (recommended prod hardening) | No `UPDATE`/`DELETE` API endpoints exist for either table. |

---

## 5. Transaction & Concurrency Requirements

- **`DBR-TX01` (Application Submission):** Verifying job status/deadline, inserting `applications`, inserting initial `application_stage_history` (`NULL → APPLIED`), and inserting `notifications` shall execute in **one ACID transaction**.
- **`DBR-TX02` (Stage Transition):** Updating `applications.current_stage`, inserting `application_stage_history`, inserting optional `audit_logs` (on `SELECTED`, `REJECTED`, corrections), and creating applicant `notifications` shall execute in **one ACID transaction**.
- **`DBR-TX03` (Interview Scheduling):** Inserting `interviews`, optionally transitioning `applications.current_stage` to `INTERVIEW_SCHEDULED` (plus history row), and inserting notifications shall execute in **one ACID transaction**.
- **`DBR-TX04` (Token Rotation):** Revoking old `refresh_tokens` row and inserting replacement row shall execute atomically.

---

## 6. Indexing & Performance Requirements

- **`DBR-IDX01`:** B-tree / composite indexes required on hot lookup/filter paths (`jobs(status, application_deadline)`, `jobs(hiring_manager_id)`, `applications(job_id, current_stage)`, `applications(candidate_profile_id, applied_at DESC)`, `notifications(recipient_id, is_read, created_at DESC)`, `audit_logs(created_at DESC)`).
- **`DBR-IDX02`:** Partial index on `interviews(interviewer_id, scheduled_start, scheduled_end) WHERE status IN ('SCHEDULED','RESCHEDULED')` for fast conflict detection (`DEC-07`).
- **`DBR-IDX03`:** GIN indexes on `jobs.required_skills` and `candidate_profiles.skills` for keyword/skill array filtering.
- **`DBR-IDX04`:** Standard filtered dashboard/list queries must stay `≤ 2,000 ms (p95)` on MVP dataset (`≤ 5,000` apps) and pass `EXPLAIN ANALYZE` verification before production scaling.

---

## 7. Security, Privacy, Migrations & Recovery Requirements

- **`DBR-SEC01` (No Binary Blobs in DB):** Resumes are **never** stored as `BYTEA` inside PostgreSQL; store metadata + private S3/MinIO UUID `storage_key` only (`DEC-02`).
- **`DBR-SEC02` (No Secrets in Audit Logs):** `audit_logs.metadata` JSONB must never store passwords, raw JWTs, refresh tokens, or full resume contents.
- **`DBR-PRIV01` (Retention Readiness):** `users.deleted_at` and `resumes.deleted_at` prepare schema for future anonymization/purge policies pending legal confirmation (`DEC-09`).
- **`DBR-MIG01` (Reproducible Migrations):** All schema changes must be forward-only, version-controlled scripts inside `database/migrations/`. No manual ad-hoc table edits in staging/production.
- **`DBR-SEED01` (Synthetic Seeds Only):** `database/seeds/` must populate strictly fictional demonstration records (`1` Admin, `2` Recruiters, `2` HMs, `6` Applicants, `4` departments, `6` jobs, `10` apps across all 7 stages, sample interviews/feedback).
- **`DBR-BKP01` (Backup & Recovery):** Production requires automated daily backups (RPO `≤ 24 h`, RTO `≤ 4 h`, `≥ 7-day` retention) and one verified restore dry-run prior to live launch.
