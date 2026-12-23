# HireTrack – Functional Requirements Catalogue (V1.0)

| Document Control | Details |
| :--- | :--- |
| **Document ID** | `HT-FR-V1.0` |
| **Task** | Task 02 – Requirement Gathering & SRS Preparation (Day 2) |
| **Version** | `1.0` (Draft for Review & Sign-Off) |
| **Date** | 2026-12-23 |
| **Companion API / Roles** | [API_SPECIFICATION.md](./API_SPECIFICATION.md) · [HireTrack_User_Roles.md](./HireTrack_User_Roles.md) · [FUNCTIONAL_REQUIREMENTS.md](./FUNCTIONAL_REQUIREMENTS.md) |
| **Parent SRS** | [HireTrack_SRS_V1.0.md](./HireTrack_SRS_V1.0.md) |

> **Consistency Guarantee:** All `FR-*` IDs match the project-wide baseline (`AUTH`, `JOB`, `CAND`, `RES`, `APP`, `INT`, `NOTIF`, `ADM`, `RPT`), aligned to the exact **7-stage pipeline** in [HIRETRACK_MASTER_RULES.md](./HIRETRACK_MASTER_RULES.md). Every MVP requirement (`Must`/`Should`) includes explicit testable acceptance criteria.

---

## Priority Legend
- **Must (MVP):** Mandatory for Release 1.0 acceptance gate.
- **Should (MVP+):** Planned in MVP if schedule permits; conditional items marked with `DEC-*`.
- **Could / Future (Phase 2):** Out of MVP scope; documented for traceability.

---

## Module A — Authentication & User Management (`AUTH`)

| ID | Requirement | Role(s) | Priority | Testable Acceptance Criteria |
| :--- | :--- | :--- | :---: | :--- |
| **FR-AUTH-01** | Candidate self-registration with unique email, name, strong password (`≥8` chars, upper/lower/digit/special), and privacy consent (`privacy_consent_at`). | Public → `APPLICANT` | Must | Valid submit returns `201`, creates `APPLICANT` + `candidate_profiles`, sets auth cookies. Duplicate email → `409`; missing consent or weak password → `400`; injected `role: "ADMIN"` rejected/stripped. |
| **FR-AUTH-02** | Secure login, rotating refresh token (`HttpOnly` cookies), and logout with DB revocation (`refresh_tokens`). | All Roles | Must | Valid active credentials return `200` + cookies. Invalid/inactive → generic `401`. Logout revokes token & clears cookies. ≥10 failed attempts/15 min → `429`. |
| **FR-AUTH-03** | Backend RBAC & record-ownership enforcement on every protected API endpoint. | System | Must | Missing token → `401`; unauthorized role or foreign record → `403`. Zero reliance on frontend guards alone. |
| **FR-AUTH-04** | Admin provisioning, role update, and activation/deactivation of internal & candidate users. | `ADMIN` | Must | Internal accounts created only by `ADMIN`. Deactivating revokes refresh tokens immediately and logs `audit_logs`. Self-deactivation blocked (`400`). |
| **FR-AUTH-05** | Password reset (Admin-assisted temp password in MVP; token-based self-service email reset when `EMAIL_ENABLED=true`). | All / `ADMIN` | Should* | Admin reset revokes active sessions, sets `must_change_password=true`, logs audit entry. (*Email flow gated by `DEC-06`.) |
| **FR-AUTH-06** | SSO (OIDC/SAML) and MFA for internal users. | Internal Roles | Future | Deferred to Phase 2. |

## Module B — Job Management (`JOB`)

| ID | Requirement | Role(s) | Priority | Testable Acceptance Criteria |
| :--- | :--- | :--- | :---: | :--- |
| **FR-JOB-01** | Create job openings (`DRAFT`) with title, unique `job_code`, department, location, work mode, employment type, description, required skills, eligibility criteria, optional salary range, deadline, and assigned HM. | `RECRUITER`, `ADMIN` | Must | Valid payload returns `201` with `status=DRAFT` and generated `job_code`. `salary_min > salary_max` or invalid HM ID → `400`. |
| **FR-JOB-02** | Edit job details; publish (`DRAFT → PUBLISHED`) and close (`PUBLISHED → CLOSED`). | `RECRUITER`, `ADMIN` | Must | Publishing sets `published_at` and makes job discoverable on `/jobs`. Closing blocks **new** applications while keeping existing in-flight apps active. Logged in `audit_logs`. |
| **FR-JOB-03** | Browse, search (keyword/skills), filter (department, location, work mode, type), and paginate `PUBLISHED` job openings; view full details. | Public, `APPLICANT` | Must | Public `GET /jobs` never returns `DRAFT`/`CLOSED` jobs. Pagination defaults to `20` (max `100`). Empty results render clear empty state. |
| **FR-JOB-04** | Hiring Manager views assigned jobs (`hiring_manager_id = current_user.id`) with stage counts. | `HIRING_MANAGER` | Must | Requesting an unassigned job ID returns `403`. |
| **FR-JOB-05** | Pre-publish job requisition approval workflow & external job-board syndication. | Internal | Future | Deferred to Phase 2 (`DEC-11`). |

## Module C — Candidate Management (`CAND`)

| ID | Requirement | Role(s) | Priority | Testable Acceptance Criteria |
| :--- | :--- | :--- | :---: | :--- |
| **FR-CAND-01** | Maintain own candidate profile (personal info, location, headline, summary, education, technical skills, experience years, LinkedIn/portfolio URLs). | `APPLICANT` | Must | Changes persist and reflect immediately on Candidate Dashboard. Non-`https://` URLs rejected (`400`). |
| **FR-CAND-02** | Searchable, filterable, paginated Recruiter candidate directory (name, email, skill, job, current stage). | `RECRUITER`, `ADMIN` | Must | Returns matching candidates with application history summary in `≤ 2,000 ms (p95)` on MVP dataset. |
| **FR-CAND-03** | Create, view, and soft-delete internal timestamped recruiter notes on applications (`visible_to_hm` toggle). | `RECRUITER`, `ADMIN` | Must | Notes appear internally; **`APPLICANT` receives `403` on `/notes`** and notes never appear in applicant DTOs (`BR-07`). |
| **FR-CAND-04** | Hiring Manager views candidate profiles and `visible_to_hm=true` notes strictly for assigned jobs. | `HIRING_MANAGER` | Must | Accessing candidate outside assigned jobs returns `403`. |
| **FR-CAND-05** | Talent pool tagging & fuzzy duplicate-profile merging. | `RECRUITER` | Future | Deferred to Phase 2. |

## Module D — Resume Management (`RES`)

| ID | Requirement | Role(s) | Priority | Testable Acceptance Criteria |
| :--- | :--- | :--- | :---: | :--- |
| **FR-RES-01** | Upload resume (`PDF` or `DOCX`, max `5 MB`) linked to candidate profile. | `APPLICANT` | Must | Valid upload persists metadata in `resumes`, stores UUID key in private S3/MinIO bucket, returns `201`. |
| **FR-RES-02** | Server-side validation of extension, MIME type, magic bytes (`%PDF-` / `PK\x03\x04`), size (`1 B–5 MB`), and sanitized display filename. | System | Must | `.exe`/`.html`/renamed `.exe→.pdf` → `415`; `>5 MB` → `413`; zero-byte → `400`. Zero orphaned file left in storage. |
| **FR-RES-03** | Private non-public storage (AWS S3 private bucket / local MinIO) with zero direct public ACLs. | System | Must | Direct unauthenticated object URL returns `403`; raw `storage_key` never exposed in API JSON. |
| **FR-RES-04** | Authorized download via short-lived pre-signed URL (`≤ 300 s`) or proxy stream with `Content-Disposition: attachment` & `X-Content-Type-Options: nosniff`. | Scoped All Roles | Must | Owning `APPLICANT`, `RECRUITER`, `ADMIN`, assigned `HIRING_MANAGER` succeed; event logged in `audit_logs`. Unassigned HM or other Applicant → `403`. |
| **FR-RES-05** | Automated resume parsing, OCR, and async ClamAV malware scanning pipeline. | System | Future* | *AV scan **required before live external intake** (`DEC-02`). |

## Module E — Application Management & 7-Stage Pipeline (`APP`)

| ID | Requirement | Role(s) | Priority | Testable Acceptance Criteria |
| :--- | :--- | :--- | :---: | :--- |
| **FR-APP-01** | Submit application to open `PUBLISHED` job attaching owned immutable `resume_id` snapshot (`DEC-03`) and optional cover note. | `APPLICANT` | Must | Creates `applications` (`APPLIED`), initial `application_stage_history`, and notifications atomically (`201`). Closed/expired job → `400`; foreign `resume_id` → `403`. |
| **FR-APP-02** | Prevent duplicate applications for the same `(job_id, candidate_profile_id)`. | System | Must | Second/concurrent submission returns `409 Conflict` enforced by PostgreSQL `UNIQUE` constraint. |
| **FR-APP-03** | Update application stage across the exact **7 authorized stages**: `APPLIED` → `UNDER_REVIEW` → `SHORTLISTED` → `INTERVIEW_SCHEDULED` → `INTERVIEW_COMPLETED` → `SELECTED` / `REJECTED`. | `RECRUITER`, `ADMIN` | Must | Invalid stage → `400`; `REJECTED` without `rejection_reason_code` → `400`; backward correction without `internal_note` → `400`; `HIRING_MANAGER`/`APPLICANT` → `403`. |
| **FR-APP-04** | Record every stage change in append-only `application_stage_history` within the same DB transaction (`from_stage`, `to_stage`, `changed_by`, `changed_at`, `internal_note`). | System | Must | Failed notification/error rolls back transaction; no `UPDATE`/`DELETE` endpoints exist for history. |
| **FR-APP-05** | View/filter/paginate recruitment pipeline (`job_id`, `stage`, keyword, date range). | `RECRUITER`, `ADMIN`, `HIRING_MANAGER` (scoped) | Must | Stage counts reconcile 100% with DB records; HM sees assigned jobs only. |
| **FR-APP-06** | Candidate Dashboard & tracker showing profile, available jobs, applied jobs, candidate-safe status label, interview details, and application history timestamps. | `APPLICANT` | Must | Zero internal notes, feedback, or `rejection_reason_code` returned in response JSON (`BR-07`). |
| **FR-APP-07** | Optional applicant withdrawal (`WITHDRAWN`) prior to `SELECTED`/`REJECTED`. | `APPLICANT` | Should* | *Pending Stakeholder confirmation in `DEC-12` (not in base 7 stages).* |
| **FR-APP-08** | Bulk stage updates, custom stages per job, digital offer letters/e-signature. | Internal | Future | Deferred to Phase 2. |

## Module F — Interview Management (`INT`)

| ID | Requirement | Role(s) | Priority | Testable Acceptance Criteria |
| :--- | :--- | :--- | :---: | :--- |
| **FR-INT-01** | Schedule interview with round title, UTC `scheduled_start`/`end`, IANA `timezone`, `mode` (`IN_PERSON`/`VIDEO`/`PHONE`), meeting link or location, assigned interviewer, and optional candidate instructions. | `RECRUITER`, `ADMIN` | Must | Creates `interviews` (`SCHEDULED`), updates stage to `INTERVIEW_SCHEDULED` + history + notifications atomically. Invalid duration or end ≤ start → `400`. |
| **FR-INT-02** | Detect overlapping active interviews for the same `interviewer_id` and return **soft warning** (`warnings[]`) (`DEC-07`). | System | Must | Overlapping slot returns `201` with `code: "INTERVIEWER_CONFLICT"` listing conflicting time window (non-blocking override). |
| **FR-INT-03** | Reschedule, cancel (with mandatory reason), mark `COMPLETED` or `NO_SHOW`. | `RECRUITER`, `ADMIN` | Must | Cancel without reason → `400`. Status updates notify Applicant & Interviewer. |
| **FR-INT-04** | Assigned interviewer submits/updates internal feedback (`rating 1–5`, `recommendation`, strengths, concerns, comments). | Assigned `interviewer_id` | Must | Rating outside `1–5` → `400`; unassigned HM or `APPLICANT` → `403`. |
| **FR-INT-05** | Applicant views own scheduled interview details (date/time + TZ, mode, link/location, status, instructions). | `APPLICANT` | Must | Zero internal feedback/ratings returned (`BR-07`). |
| **FR-INT-06** | Google/Outlook calendar sync & automated video link generation. | Internal | Future | Deferred to Phase 2. |

## Module G — Notifications (`NOTIF`)

| ID | Requirement | Role(s) | Priority | Testable Acceptance Criteria |
| :--- | :--- | :--- | :---: | :--- |
| **FR-NOTIF-01** | Generate in-app notifications on application submitted, stage change, interview scheduled/rescheduled/cancelled, and interviewer assignment. | All (Scoped) | Must | Notification rows persisted cleanly; email adapter failures never roll back primary business transaction (`RSK-12`). |
| **FR-NOTIF-02** | Notification center displaying paginated feed, unread count badge, mark single read, and mark all read. | All | Must | Unread badge decrements immediately on mark-read; users see own notifications only (`403` on foreign ID). |
| **FR-NOTIF-03** | Transactional email dispatch via pluggable adapter (`EMAIL_ENABLED=false` default). | All | Should* | *Pending SMTP/SES approval (`DEC-06`).* |
| **FR-NOTIF-04** | SMS/WhatsApp reminders, SLA escalation alerts, and per-user preferences. | All | Future | Deferred to Phase 2. |

## Module H — Admin Dashboard (`ADM`)

| ID | Requirement | Role(s) | Priority | Testable Acceptance Criteria |
| :--- | :--- | :--- | :---: | :--- |
| **FR-ADM-01** | Admin overview dashboard showing users by role (active/inactive), jobs by status, total applications (incl. 7/30-day counts), and upcoming interviews. | `ADMIN` | Must | Non-Admin receives `403`; metrics match SQL aggregates 100%. |
| **FR-ADM-02** | Manage `departments` master data (create, rename, activate/deactivate). | `ADMIN` | Must | Deactivating hides dept from new jobs without breaking existing historical jobs. |
| **FR-ADM-03** | Searchable, paginated, read-only Audit Log viewer (`actor_id`, `action`, `entity_type`, date range). | `ADMIN` | Must | No edit/delete API endpoints exist; non-Admin receives `403`. |
| **FR-ADM-04** | Multi-tenant org settings & custom granular RBAC policy editor. | `ADMIN` | Future | Deferred to Phase 2. |

## Module I — Reports & Recruiter Dashboard (`RPT`)

| ID | Requirement | Role(s) | Priority | Testable Acceptance Criteria |
| :--- | :--- | :--- | :---: | :--- |
| **FR-RPT-01** | Recruiter Dashboard displaying **all 9 required Master Rule metrics**: total jobs, active jobs, total apps, under review, shortlisted, scheduled interviews, **selected**, **rejected**, and **7-stage statistics**. | `RECRUITER`, `ADMIN` | Must | Every KPI card & funnel bar reconciles 100% with database records. |
| **FR-RPT-02** | Scoped summary metrics for Hiring Manager (assigned jobs & pending interview feedback). | `HIRING_MANAGER` | Must | Excludes unassigned jobs completely. |
| **FR-RPT-03** | Filter summary views by `date_from`, `date_to`, `department_id`, `job_id`, and `stage`. | Internal Roles | Must | Filters update counts and table rows consistently. |
| **FR-RPT-04** | Formula-injection-safe RFC-4180 CSV export of filtered applications (logs `REPORT_EXPORTED` in `audit_logs`). | `RECRUITER`, `ADMIN` | Must | Cells starting with `=`, `+`, `-`, `@` prefixed with `'`. `HIRING_MANAGER`/`APPLICANT` → `403`. |
| **FR-RPT-05** | Time-to-hire trends, source attribution, recruiter throughput, scheduled PDF reports. | Internal Roles | Future | Deferred to Phase 2. |
