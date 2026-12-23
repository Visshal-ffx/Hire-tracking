# HireTrack – User Roles, Responsibilities & RBAC Matrix

| Document Control | Details |
| :--- | :--- |
| **Document ID** | `HT-ROLE-V1.0` |
| **Task** | Task 02 – Requirement Gathering & SRS Preparation (Day 2) |
| **Version** | `1.0` (Draft for Review & Sign-Off) |
| **Date** | 2026-12-23 |
| **Source Alignment** | [HIRETRACK_MASTER_RULES.md](./HIRETRACK_MASTER_RULES.md) · [DECISION_LOG.md](./DECISION_LOG.md) (`DEC-05`, `DEC-08`, `DEC-12`, `DEC-13`) |
| **Parent SRS** | [HireTrack_SRS_V1.0.md](./HireTrack_SRS_V1.0.md) |

---

## 1. Role Definitions & Enum Mapping

HireTrack enforces **strict backend Role-Based Access Control (RBAC)** using four authenticated roles plus unauthenticated public job-board browsing (`DEC-08`):

| Display Role | DB / API Enum | Primary Type | Description |
| :--- | :--- | :--- | :--- |
| **Candidate** | `APPLICANT` | External | Self-registered job seeker browsing openings, uploading resumes, submitting applications, and tracking own progress/interviews. |
| **Recruiter / HR** | `RECRUITER` | Internal | Talent acquisition specialist managing job openings, reviewing candidates, driving the 7-stage pipeline, scheduling interviews, and monitoring recruitment dashboards/reports. |
| **Hiring Manager** | `HIRING_MANAGER` | Internal | Department lead / technical evaluator assigned to specific job openings to review shortlisted candidates, attend interviews, and submit internal hiring recommendations. |
| **Admin** | `ADMIN` | Internal | Platform administrator managing user accounts, role assignments, master data (departments), system-wide oversight, and read-only audit logs. |
| *Public Visitor* | *(Unauthenticated)* | External | Read-only browsing/searching of `PUBLISHED` job openings only (`DEC-08`). Must authenticate to apply. |

---

## 2. Detailed Responsibilities & Access Boundaries

### 2.1 Candidate (`APPLICANT`)
- **Responsibilities:** Maintain accurate profile (personal info, education, skills, experience, portfolio/LinkedIn); upload valid `PDF`/`DOCX` resume (`≤ 5 MB`); apply to open `PUBLISHED` jobs; monitor application status and interview schedules; attend interviews.
- **Account Provisioning:** Public self-registration only (`BR-01`). Cannot self-assign internal roles.
- **Data Isolation:** Strictly restricted to records where `candidate_profile.user_id = current_user.id`.
- **Explicit Restrictions:** Zero access to internal recruiter notes, `rejection_reason_code`, interviewer ratings/feedback, other candidates' records, `DRAFT`/`CLOSED` jobs, or `/admin/*` endpoints.

### 2.2 Recruiter / HR (`RECRUITER`)
- **Responsibilities:** Create, edit, publish, and close job openings (`DEC-11`); assign Hiring Managers to jobs; search/filter candidate directory; review resumes and applications; record internal notes; execute transitions across the **7-stage pipeline** (`DEC-04`); schedule/reschedule/cancel interviews and update interview status; monitor Recruiter Dashboard KPIs and export filtered CSV summaries.
- **Account Provisioning:** Created by `ADMIN` (no public signup for internal roles per `BR-01`).
- **Explicit Restrictions:** Cannot create/deactivate users, modify role assignments, edit/delete `audit_logs`, or manage system-wide `departments` master data.

### 2.3 Hiring Manager (`HIRING_MANAGER`)
- **Responsibilities:** View assigned job openings (`jobs.hiring_manager_id = current_user.id`); review profiles, resumes, and HM-visible notes for candidates who applied to those assigned jobs; view assigned interview schedules; submit internal structured interview feedback (`1–5` rating, recommendation `STRONG_YES`…`STRONG_NO`, comments); view scoped dashboard metrics.
- **Account Provisioning:** Created by `ADMIN`.
- **Default Authority (`DEC-05` Proposed Baseline):** **Recommend-only** — does **not** directly mutate application pipeline stages in MVP (`RECRUITER` executes stage moves for clear auditability).
- **Explicit Restrictions:** Zero access to unassigned jobs, candidates from unassigned jobs, job publishing/closing, interview scheduling (unless also assigned), user management, CSV bulk export, or audit logs.

### 2.4 Admin (`ADMIN`)
- **Responsibilities:** Provision internal accounts (`RECRUITER`, `HIRING_MANAGER`, `ADMIN`); update roles; activate/deactivate accounts (immediately revoking refresh tokens); execute admin-assisted password resets; manage `departments` master data; inspect read-only `audit_logs`; oversee all jobs, applications, interviews, dashboards, and CSV exports as operational override.
- **Safeguards:** Cannot deactivate their own active account (self-lockout guard). Cannot modify or delete `audit_logs` rows (append-only).

---

## 3. Granular Action-Level RBAC Matrix

| Resource / Action | Public | `APPLICANT` | `HIRING_MANAGER` | `RECRUITER` | `ADMIN` |
| :--- | :-: | :-: | :-: | :-: | :-: |
| Register (`APPLICANT` only) | Allow | Deny | Deny | Deny | Deny |
| Login / Logout / Refresh / `/auth/me` | Login only | Own | Own | Own | Own |
| Manage Internal Users & Roles | Deny | Deny | Deny | Deny | Allow* |
| Reset User Password (Admin-assisted) | Deny | Deny | Deny | Deny | Allow |
| Manage Departments Master Data | Read Active | Read Active | Read Active | Read Active | Full CRUD |
| View Read-Only `audit_logs` | Deny | Deny | Deny | Deny | Allow |
| Browse `PUBLISHED` Jobs | Allow | Allow | Assigned | All | All |
| View `DRAFT` / `CLOSED` Jobs | Deny | Deny | Assigned | All | All |
| Create / Edit / Publish / Close Jobs | Deny | Deny | Deny | Allow | Allow |
| View / Edit Own Candidate Profile | Deny | Own | Deny | Deny | Override |
| Search Candidate Directory | Deny | Deny | Assigned Apps | Allow | Allow |
| Read / Write Internal Recruiter Notes | Deny | **Deny** | Read (`visible_to_hm`, Assigned) | Full (Soft-Del Own) | Full |
| Upload Resume (`PDF`/`DOCX`, `≤ 5 MB`) | Deny | Own | Deny | Deny | Deny |
| Download / View Authorized Resume | Deny | Own | Assigned Apps | Allow | Allow |
| Submit Job Application | Deny | Own (`PUBLISHED` only) | Deny | Deny | Deny |
| View Applications | Deny | Own (Safe DTO) | Assigned (Internal DTO) | All | All |
| Update Application Stage (7 Stages) | Deny | Deny** | Deny (`DEC-05`) | Allow | Allow |
| View Stage History | Deny | Safe Status Only | Assigned (No Internal Note*) | Full | Full |
| Schedule / Reschedule / Cancel Interview | Deny | Deny | Deny | Allow | Allow |
| View Interview Schedule | Deny | Own (No Feedback) | Assigned | All | All |
| Submit Internal Interview Feedback | Deny | **Deny** | Assigned Interviewer | Assigned Interviewer | View All |
| View Own In-App Notifications | Deny | Own | Own | Own | Own |
| View Recruiter / Summary Dashboard | Deny | Deny (Own Dashboard) | Assigned Scope | Org-Wide | Org-Wide |
| Export Applications CSV | Deny | Deny | Deny | Allow | Allow |

*\*Admin cannot self-deactivate. \*\*Optional applicant `WITHDRAWN` pending `DEC-12` confirmation.*

---

## 4. Field-Level Visibility Rules (Candidate-Safe vs. Internal DTOs)

To enforce `BR-07` and prevent accidental PII/evaluation leakage:

| Field / Entity | Exposed to `APPLICANT`? | Exposed to `HIRING_MANAGER`? | Exposed to `RECRUITER` / `ADMIN`? |
| :--- | :---: | :---: | :---: |
| `users.password_hash`, `refresh_tokens.*` | **Never** | **Never** | **Never** |
| `applications.current_stage`, `applied_at` | Yes (Own) | Yes (Assigned) | Yes |
| `applications.rejection_reason_code` | **Never** | Yes (Assigned) | Yes |
| `application_stage_history.internal_note` | **Never** | Conditional (`visible_to_hm` / summary) | Yes |
| `recruiter_notes.*` | **Never** | Only `visible_to_hm = true` (Assigned) | Yes |
| `interview_feedback.*` (`rating`, `recommendation`, `comments`) | **Never** | Own + Assigned Interview | Yes |
| `resumes.storage_key` (raw bucket path) | **Never** | **Never** | **Never** |
| `interviews.meeting_link_or_location`, `candidate_instructions` | Yes (Own) | Yes (Assigned) | Yes |
| `audit_logs.*` | **Never** | **Never** | `ADMIN` only |

---

## 5. Open Role Assumptions & Pending Confirmations
- **`DEC-05`:** Confirm whether Hiring Managers remain recommend-only (`Proposed Baseline`) or should be granted direct `Shortlisted`/`Rejected` stage actions.
- **`DEC-11`:** Confirm Recruiters can publish jobs immediately without Admin/HM approval (`Proposed Baseline`).
- **Multi-Recruiter Scoping (Assumed Single-Team):** MVP assumes all active `RECRUITER` accounts share visibility across organization jobs (`ASM-01`). Per-recruiter job isolation is deferred to Phase 2 if ever needed.
