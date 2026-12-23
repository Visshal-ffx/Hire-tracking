# HireTrack – Database Relationships & Normalization Guide

| Control | Details |
| :--- | :--- |
| **Document ID** | `HT-DB-REL-001` |
| **Normalization** | **3rd Normal Form (3NF)** verified across all 36 tables |
| **Companion ERD** | [ER_DIAGRAM.md](./ER_DIAGRAM.md) |

---

## 1. Key Relationships by Cardinality

### One-to-One (`1:1`)
- `users ↔ candidates` (`candidates.user_id UNIQUE FK`): isolates candidate-specific fields from auth credentials.
- `candidates ↔ candidate_profiles` (`candidate_profiles.candidate_id UNIQUE FK`): separates heavy profile prose from lightweight identity joins.
- `users ↔ recruiters` (`recruiters.user_id UNIQUE FK`): cleanly isolates company/department ownership.
- `recruiters ↔ recruiter_profiles` (`recruiter_profiles.recruiter_id UNIQUE FK`): keeps recruiter bio/phone modular.

### One-to-Many (`1:N`)
- `users → refresh_tokens` / `password_reset_tokens` / `notifications` / `audit_logs`
- `companies → departments`, `companies → recruiters`, `companies → jobs`, `companies → candidate_tags`
- `candidates → candidate_education`, `candidate_experience`, `candidate_certifications`, `resumes`, `applications`, `recruiter_notes`
- `resumes → resume_versions` (preserves immutable version history)
- `jobs → applications`, `jobs → interview_rounds`
- `applications → application_status_history`, `application_documents`, `interviews`
- `interviews → interview_feedback`

### Many-to-Many (`M:N` via Junction Tables)
- `users ↔ roles` via **`user_roles`** (supports users holding both `RECRUITER` & `HIRING_MANAGER` roles if needed).
- `roles ↔ permissions` via **`role_permissions`** (granular RBAC policy binding).
- `candidates ↔ skills` via **`candidate_skills`** (stores proficiency & years without duplicating skill names).
- `jobs ↔ skills` via **`job_skills`** (`is_required` distinguishes must-have vs. nice-to-have skills).
- `interviews ↔ users` via **`interview_participants`** (supports panel interviews with multiple interviewers + candidate RSVP).
- `candidates ↔ candidate_tags` via **`candidate_tag_assignments`** (company-scoped tags without comma-separated strings).

## 2. Delete / Cascade Strategy

| Parent → Child Relationship | `ON DELETE` Policy | Rationale |
| :--- | :---: | :--- |
| `users → refresh_tokens`, `password_reset_tokens`, `notifications` | `CASCADE` | Ephemeral auth/feed rows belong solely to the user |
| `roles → user_roles`, `role_permissions` | `RESTRICT` | Prevent accidentally wiping active authorization roles |
| `companies / departments / job_categories / job_locations → jobs` | `RESTRICT` | Historical jobs must never lose reference metadata; deactivate via `is_active` |
| `jobs / candidates / resume_versions → applications` | `RESTRICT` | Protect hiring audit trail; use soft delete (`deleted_at`) for retention requests |
| `applications → application_status_history` | `RESTRICT` *(soft-delete parent)* | Preserve immutable audit history |
| `applications → interviews` → `interview_feedback` | `RESTRICT` | Retain interview decision traceability |
| `users → audit_logs` | `SET NULL` | Audit rows survive even if an actor account is anonymized/purged |

## 3. Normalization Review (3NF Check)
- **1NF:** Zero repeating groups or comma-separated lists — skills, education, experience, certifications, tags, and participants each live in atomic rows.
- **2NF:** Every non-key column in junction tables (`candidate_skills.proficiency`, `job_skills.is_required`, `interview_participants.response_status`) depends on the **full** composite key.
- **3NF:** Transitive dependencies eliminated (`job_categories`, `job_locations`, `skills`, `departments`, `companies` normalized into reference tables). Controlled JSONB is restricted strictly to `audit_logs.metadata` and `ai_analysis_logs.structured_result`.
- **Exception / Intentional Snapshot:** `applications.resume_version_id` references a **specific immutable `resume_versions` row** so later candidate resume updates never alter what a recruiter reviewed at application time (`DEC-03`).
