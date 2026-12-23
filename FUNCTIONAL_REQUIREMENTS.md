# HireTrack – Functional Requirements Specification

| Document Control | Details |
| :--- | :--- |
| **Document ID** | `HT-FR-001` |
| **Version** | `1.0` |
| **Status** | Baseline Draft — Ready for Review |
| **Date** | 2026-12-23 |
| **Companion Summary** | [PROJECT_OBJECTIVES.md §5](./PROJECT_OBJECTIVES.md#5-functional-requirements) · [SRS.md](./SRS.md) · [API_SPECIFICATION.md](./API_SPECIFICATION.md) |

> **Scope Note:** This specification expands each MVP Functional Requirement (`FR-*`) into **testable acceptance criteria (Given / When / Then)** and **negative/edge cases** to eliminate ambiguity for engineering and QA. Phase 2 (`Future`) requirements remain cataloged in [PROJECT_OBJECTIVES.md §5](./PROJECT_OBJECTIVES.md#5-functional-requirements) and are not duplicated here.

---

## 1. Authentication & Authorization (`AUTH`)

### `FR-AUTH-01` — Applicant Self-Registration
- **Roles:** Public → creates `APPLICANT` only.
- **Validation Rules:** Valid unique email (lowercased/trimmed); full name (`2–100` chars); password min `8` chars with upper, lower, digit, and special character; privacy consent boolean must be `true`.
- **Acceptance Criteria:**
  - *Given* an unregistered email and valid fields, *when* submitting registration, *then* the system creates a `users` row (`role = APPLICANT`) and linked `candidate_profiles` row, sets auth cookies, and returns `201`.
  - *Negative:* Attempting to supply `role: "ADMIN"` in request payload is ignored/rejected (`400`); duplicate email returns `409 Conflict`.

### `FR-AUTH-02` — Login, Refresh & Logout
- **Roles:** All active roles.
- **Acceptance Criteria:**
  - *Given* valid credentials for an active account, *when* logging in, *then* `HttpOnly` access (`15m`) and refresh (`7d`) cookies are issued and hashed refresh token is persisted.
  - *When* logging out, *then* the refresh token record is revoked in DB and cookies are cleared (`200`).
  - *Negative:* Invalid password or deactivated account returns generic `401` ("Invalid email or password" / "Account disabled") without enumerating user existence; rate-limited after `10` failed attempts per `15 min` per IP+email.

### `FR-AUTH-03` — Server-Side RBAC & Ownership Guard
- **Roles:** System middleware across all protected endpoints.
- **Acceptance Criteria:** Unauthenticated requests return `401`; role mismatch returns `403`; accessing another applicant's resource or an unassigned HM job returns `403` (or `404` where hiding existence is preferable).

### `FR-AUTH-04` — Admin User & Role Provisioning
- **Roles:** `ADMIN`.
- **Acceptance Criteria:** Admin can list/filter users, create `RECRUITER`/`HIRING_MANAGER`/`ADMIN` accounts with temporary strong password (forced change flag recommended), update role, or toggle `is_active` (revoking active refresh tokens immediately). Writes an `audit_logs` entry.
- **Negative:** Admin cannot deactivate their own currently logged-in account (prevents self-lockout).

### `FR-AUTH-05` — Password Reset
- **Roles:** All Roles (via Admin-assisted reset in MVP baseline; self-service token reset activated once `EMAIL_ENABLED=true`).
- **Acceptance Criteria:** Admin triggers password reset generating a secure one-time temporary password/token and revoking existing sessions; logged in `audit_logs`.

---

## 2. Job Management (`JOB`)

### `FR-JOB-01` — Create Job Opening (`DRAFT`)
- **Roles:** `RECRUITER`, `ADMIN`.
- **Required Fields:** `title` (`3–120` chars), `department_id`, `location`, `work_mode` (`ONSITE|HYBRID|REMOTE`), `employment_type` (`FULL_TIME|PART_TIME|CONTRACT|INTERNSHIP`), `description`, `required_skills` (string array), `eligibility_criteria`. Optional: `salary_min`/`salary_max`/`currency` (`min ≤ max`), `application_deadline` (future date), `hiring_manager_id` (must be active `HIRING_MANAGER`).
- **Acceptance Criteria:** Generates unique human-readable `job_code` (e.g., `HT-JOB-0001`), defaults `status = DRAFT`.

### `FR-JOB-02` — Edit, Publish & Close Job
- **Roles:** `RECRUITER`, `ADMIN`.
- **Acceptance Criteria:** Recruiter transitions `DRAFT → PUBLISHED` (`published_at` stamped) or `PUBLISHED → CLOSED` (`closed_at` stamped). Closing a job immediately blocks new applications. Written to `audit_logs`.
- **Negative:** Cannot publish a job missing required fields or with an expired deadline.

### `FR-JOB-03` — Public Job Discovery & Details
- **Roles:** Public / `APPLICANT` (`DEC-08`).
- **Acceptance Criteria:** Returns paginated `PUBLISHED` jobs only (`DRAFT`/`CLOSED` never exposed publicly). Supports keyword search (title, skills, description), filters (`department_id`, `location`, `work_mode`, `employment_type`), and sort (`newest`, `deadline`).

### `FR-JOB-04` — Hiring Manager Assigned Jobs View
- **Roles:** `HIRING_MANAGER`.
- **Acceptance Criteria:** Lists and displays only jobs where `hiring_manager_id = current_user.id`, with aggregate stage counts for those jobs. Requesting an unassigned job ID returns `403`.

---

## 3. Candidate Management (`CAND`)

### `FR-CAND-01` — Applicant Profile Maintenance
- **Roles:** `APPLICANT`.
- **Acceptance Criteria:** Applicant can view/update own phone, location, headline, summary, years of experience, skills, education summary, LinkedIn/portfolio URL (validated `https://` URLs only).

### `FR-CAND-02` — Recruiter Candidate Directory
- **Roles:** `RECRUITER`, `ADMIN`.
- **Acceptance Criteria:** Paginated searchable directory filtering by name, email, skill, job applied, and current stage. Clicking a candidate reveals profile, all submitted applications, and linked resumes.

### `FR-CAND-03` — Internal Recruiter Notes
- **Roles:** `RECRUITER`, `ADMIN` (write & read); `HIRING_MANAGER` (read assigned-job notes marked visible to HM, if toggled — default internal team visible).
- **Acceptance Criteria:** Timestamped notes saved with `author_id`; soft-deleted only by author or Admin. **Strictly excluded from all `APPLICANT` responses (`BR-07`).**

### `FR-CAND-04` — Hiring Manager Candidate View (Scoped)
- **Roles:** `HIRING_MANAGER`.
- **Acceptance Criteria:** Can inspect candidate profiles and resumes strictly for candidates who applied to jobs assigned to that Hiring Manager.

---

## 4. Resume Management (`RES`)

### `FR-RES-01` & `FR-RES-02` — Secure Upload & Validation
- **Roles:** `APPLICANT`.
- **Acceptance Criteria:** Accepts `multipart/form-data` with `.pdf` or `.docx`, size `1 byte` to `5 MB`. Backend validates extension, MIME type, AND file magic bytes (`%PDF-` or ZIP header for DOCX). Sanitizes original filename for display; stores under random UUID key in private bucket.
- **Negative:** `.exe`, `.js`, `.html`, renamed `.exe` → `.pdf`, corrupt zero-byte file, or `> 5 MB` file rejected with `400`/`413` and clear error message; zero object left in storage.

### `FR-RES-03` & `FR-RES-04` — Private Storage & Authorized Download
- **Roles:** Owning `APPLICANT`, `RECRUITER`, `ADMIN`, assigned `HIRING_MANAGER`.
- **Acceptance Criteria:** `GET /api/v1/resumes/:id/download` verifies role & ownership, logs download event (`audit_logs`), and returns a **short-lived pre-signed URL (`≤ 300s`)** or streams file with `Content-Disposition: attachment; filename="..."` and `X-Content-Type-Options: nosniff`.
- **Negative:** Direct bucket URLs return `403`; another applicant or unassigned HM requesting `:id` receives `403`.

---

## 5. Application Tracking (`APP`)

### `FR-APP-01` & `FR-APP-02` — Submit Application & Duplicate Prevention
- **Roles:** `APPLICANT`.
- **Acceptance Criteria:** Given `PUBLISHED` job, non-expired deadline, and valid `resume_id` owned by the applicant: creates `applications` row (`stage = APPLIED`), immutable `application_stage_history` entry (`NULL → APPLIED`), and in-app notifications (to applicant + job creator/recruiter).
- **Negative:** Duplicate submission to same job returns `409 Conflict` ("You have already applied to this position"). Using another user's `resume_id` returns `403`. Applying to `DRAFT`/`CLOSED`/expired job returns `400`.

### `FR-APP-03` & `FR-APP-04` — Pipeline Stage Transitions & History
- **Roles:** `RECRUITER`, `ADMIN`.
- **Acceptance Criteria:** Valid transitions across the exact 7 Master Rule stages (`APPLIED`, `UNDER_REVIEW`, `SHORTLISTED`, `INTERVIEW_SCHEDULED`, `INTERVIEW_COMPLETED`, `SELECTED`, `REJECTED`) executed inside a single DB transaction: updates `applications.current_stage`, appends immutable `application_stage_history` row, writes `audit_logs` on sensitive transitions (`SELECTED`, `REJECTED`, corrections), and generates candidate-facing notification. `REJECTED` requires `rejection_reason_code` (`BR-10`). Backward correction requires non-empty internal note.
- **Negative:** `HIRING_MANAGER` or `APPLICANT` attempting stage mutation receives `403`.

### `FR-APP-05` — Recruiter & HM Pipeline View
- **Roles:** `RECRUITER`, `ADMIN` (all); `HIRING_MANAGER` (assigned jobs only).
- **Acceptance Criteria:** Paginated table/board supporting filters by `job_id`, `stage`, keyword (name/email/skill), and applied date range. Stage counts match underlying database rows.

### `FR-APP-06` & `FR-APP-07` — Applicant Status Tracker & Optional Withdrawal
- **Roles:** `APPLICANT`.
- **Acceptance Criteria:** Candidate Dashboard & status tracker display candidate profile, available jobs, applied jobs, candidate-safe current stage label, interview information, and application history timestamps. *(Optional `WITHDRAWN` action pending `DEC-12` confirmation; if enabled, allowed only prior to `SELECTED`/`REJECTED`.)*

---

## 6. Interview Scheduling (`INT`)

### `FR-INT-01` & `FR-INT-02` — Schedule Interview & Soft Conflict Warning
- **Roles:** `RECRUITER`, `ADMIN`.
- **Fields:** `application_id`, `round_title`, `interviewer_id` (active `HIRING_MANAGER`/`RECRUITER`), `scheduled_start` (UTC ISO-8601), `duration_minutes` (`15–240`), `timezone` (valid IANA string), `mode` (`IN_PERSON|VIDEO|PHONE`), `meeting_link_or_location` (https URL or physical address), optional `candidate_instructions`.
- **Acceptance Criteria:** Persists interview (`status = SCHEDULED`), transitions application stage to `INTERVIEW_SCHEDULED` (if currently `SHORTLISTED` or `INTERVIEW_COMPLETED`), notifies Applicant & Interviewer. Returns `warnings: [{ code: "INTERVIEWER_CONFLICT", ... }]` if overlapping active interview exists for same interviewer (`DEC-07`).

### `FR-INT-03` — Reschedule, Cancel & Complete
- **Roles:** `RECRUITER`, `ADMIN`.
- **Acceptance Criteria:** Updating time/mode logs `RESCHEDULED` or updates `status` (`CANCELLED` requires reason; `COMPLETED`; `NO_SHOW`). Triggers updated notifications to Applicant & Interviewer. Marking `COMPLETED` optionally moves app to `INTERVIEW_COMPLETED`.

### `FR-INT-04` — Internal Interview Feedback
- **Roles:** Assigned `interviewer_id` (`HIRING_MANAGER` / `RECRUITER`), `ADMIN` (view).
- **Acceptance Criteria:** Interviewer records `rating` (`1–5`), `recommendation` (`STRONG_YES|YES|NEUTRAL|NO|STRONG_NO`), `strengths`, `concerns`, `comments`. Visible internally only (`BR-07`).
- **Negative:** Unassigned Hiring Manager cannot submit/view feedback (`403`).

### `FR-INT-05` — Applicant Interview View
- **Roles:** Owning `APPLICANT`.
- **Acceptance Criteria:** Sees round title, date/time in explicit timezone, mode, meeting link/location, candidate instructions, and status. Never sees interviewer personal email (optional) or internal feedback/ratings.

---

## 7. Notifications (`NOTIF`)

### `FR-NOTIF-01` & `FR-NOTIF-02` — In-App Notification Feed
- **Roles:** All authenticated users (own feed only).
- **Triggers:** Application submitted, stage updated (candidate-safe message), application withdrawn, interview scheduled/rescheduled/cancelled, interviewer assigned.
- **Acceptance Criteria:** Unread badge count endpoint + paginated notification list + mark single / mark all as read. Failures in optional email dispatch never roll back the triggering DB transaction (`RSK-12`).

---

## 8. Admin Dashboard (`ADM`)

### `FR-ADM-01` — System Overview KPIs
- **Roles:** `ADMIN`.
- **Acceptance Criteria:** Returns live aggregated counts: users by role (active vs. inactive), jobs by status, total applications, applications created in last 7/30 days, and scheduled upcoming interviews.

### `FR-ADM-02` — Master Data Management
- **Roles:** `ADMIN`.
- **Acceptance Criteria:** Create, rename, activate/deactivate `departments` (referenced by `jobs`). Deactivating a department prevents new jobs from selecting it without breaking existing historical job records.

### `FR-ADM-03` — Read-Only Audit Log Viewer
- **Roles:** `ADMIN`.
- **Acceptance Criteria:** Paginated, filterable view (`actor_id`, `action`, `entity_type`, date range) of critical events (login failures, user/role updates, job publish/close, stage changes, resume downloads). Zero edit/delete endpoints exist for audit logs.

---

## 9. Reports and Analytics (`RPT`)

### `FR-RPT-01`–`FR-RPT-03` — Recruiter Dashboard, Summary Metrics & Filters
- **Roles:** `RECRUITER`, `ADMIN` (org-wide); `HIRING_MANAGER` (assigned jobs only).
- **Metrics (aligned to `HIRETRACK_MASTER_RULES.md §3.G`):** Total job openings, active (`PUBLISHED`) job openings, total applications, applications under review (`UNDER_REVIEW`), shortlisted candidates (`SHORTLISTED`), scheduled interviews, selected candidates (`SELECTED`), rejected applications (`REJECTED`), and stage-wise recruitment statistics across all 7 stages. Filters: `date_from`, `date_to`, `department_id`, `job_id`, `stage`.

### `FR-RPT-04` — CSV Export
- **Roles:** `RECRUITER`, `ADMIN`.
- **Acceptance Criteria:** Streams RFC-4180 escaped CSV of filtered application pipeline records (`application_id`, `job_code`, `job_title`, `department`, `candidate_name`, `candidate_email`, `stage`, `applied_at`, `updated_at`), neutralizing formula-injection prefixes (`=`, `+`, `-`, `@`). Never exports password hashes, tokens, or internal raw audit blobs. Logged in `audit_logs`.
