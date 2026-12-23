# HireTrack – Recruitment Workflow & Use Cases

| Document Control | Details |
| :--- | :--- |
| **Document ID** | `HT-WF-V1.0` |
| **Task** | Task 02 – Requirement Gathering & SRS Preparation (Day 2) |
| **Version** | `1.0` (Draft for Review & Sign-Off) |
| **Date** | 2026-12-23 |
| **Authority** | Exact 7-Stage Pipeline mandated by [HIRETRACK_MASTER_RULES.md §3.E](./HIRETRACK_MASTER_RULES.md) |
| **Parent SRS** | [HireTrack_SRS_V1.0.md](./HireTrack_SRS_V1.0.md) |

---

## 1. End-to-End Recruitment Pipeline Diagram

```mermaid
flowchart LR
    P["Job Published<br/>(Recruiter / Admin)"] --> A["1. Applied<br/>(Candidate Submits)"]
    A --> UR["2. Under Review<br/>(Recruiter Screens)"]
    UR --> SL["3. Shortlisted<br/>(Meets Criteria)"]
    UR --> RJ["7. Rejected<br/>(Reason Code Req.)"]
    SL --> IS["4. Interview Scheduled<br/>(Date/Time/Mode/Interviewer)"]
    SL --> RJ
    IS --> IC["5. Interview Completed<br/>(Feedback Recorded)"]
    IC --> IS2["Additional Round<br/>(Back to Stage 4)"]
    IS2 --> IC
    IC --> SE["6. Selected<br/>(Final Selection)"]
    IC --> RJ
```

*Note: Optional `WITHDRAWN` (applicant-initiated exit prior to `Selected`/`Rejected`) is **not** part of the mandated 7 stages and remains flagged for Stakeholder decision under `DEC-12`.*

---

## 2. Stage Definitions, Entry/Exit Criteria & Transitions

| # | Stage (`ENUM`) | Actor(s) Who Trigger | Entry Criteria | Candidate-Visible Label | Notifications Triggered | Allowed Next Stages |
| :-: | :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | `Applied` (`APPLIED`) | `APPLICANT` | Job is `PUBLISHED`, deadline not passed, valid owned resume attached, no duplicate app | `Application Submitted` | Applicant (confirmation) + Recruiter (new app) | `UNDER_REVIEW`, `REJECTED`* |
| **2** | `Under Review` (`UNDER_REVIEW`) | `RECRUITER`, `ADMIN` | Recruiter opens/begins screening application | `Under Review` | Applicant (status update — optional throttle) | `SHORTLISTED`, `REJECTED` |
| **3** | `Shortlisted` (`SHORTLISTED`) | `RECRUITER`, `ADMIN` | Candidate matches required skills & eligibility | `Shortlisted` | Applicant (update) + Assigned HM (review alert) | `INTERVIEW_SCHEDULED`, `REJECTED` |
| **4** | `Interview Scheduled` (`INTERVIEW_SCHEDULED`) | `RECRUITER`, `ADMIN` | Active `interviews` record created with UTC start/end, TZ, mode, link/location, interviewer | `Interview Scheduled` | Applicant (schedule details) + Interviewer (assignment) | `INTERVIEW_COMPLETED`, `REJECTED`* |
| **5** | `Interview Completed` (`INTERVIEW_COMPLETED`) | `RECRUITER`, `ADMIN` | Interview occurred / status updated to `COMPLETED`; HM submits feedback | `Interview Completed` | Recruiter (if feedback submitted) | `INTERVIEW_SCHEDULED` (next round), `SELECTED`, `REJECTED` |
| **6** | `Selected` (`SELECTED`) | `RECRUITER`, `ADMIN` | Final positive hiring decision recorded; audit log entry written | `Selected` | Applicant (selection notice) + Assigned HM | Terminal *(Admin correction w/ note only)* |
| **7** | `Rejected` (`REJECTED`) | `RECRUITER`, `ADMIN` | Rejection decision + mandatory internal `rejection_reason_code` (`BR-10`) | `Not Selected` | Applicant (polite status update — code hidden) | Terminal *(Admin correction w/ note only)* |

*\*Fast-track rejection from `APPLIED` or after cancelled interview allowed for `RECRUITER`/`ADMIN` with `rejection_reason_code`.*

### 2.1 Proposed Rejection Reason Code Taxonomy *(Pending HR Sign-Off)*
Internal-only codes (never exposed to `APPLICANT`):
- `ELIGIBILITY_MISMATCH`
- `SKILL_GAP`
- `EXPERIENCE_MISMATCH`
- `INTERVIEW_PERFORMANCE`
- `ROLE_CLOSED_OR_FILLED`
- `NO_SHOW`
- `OTHER` *(requires internal note)*

### 2.2 Backward Stage Correction Policy
Permitted **only** for `RECRUITER` / `ADMIN` to fix accidental clicks. Requires a non-empty `internal_note`; writes both an immutable `application_stage_history` row and an `audit_logs` record (`STAGE_CORRECTED`).

### 2.3 Job Closing Impact on In-Flight Applications *(Assumed Baseline)*
Closing a job (`PUBLISHED → CLOSED`) immediately blocks **new** applications (`BR-03`) while allowing already-submitted applications and scheduled interviews to progress cleanly to `SELECTED` or `REJECTED`.

---

## 3. Interview Lifecycle Workflow

```mermaid
stateDiagram-v2
    [*] --> SCHEDULED: Recruiter books slot (soft conflict check)
    SCHEDULED --> RESCHEDULED: Time/Mode updated (Participants notified)
    RESCHEDULED --> COMPLETED: Interview held
    SCHEDULED --> COMPLETED: Interview held
    SCHEDULED --> NO_SHOW: Candidate missed slot
    RESCHEDULED --> NO_SHOW: Candidate missed slot
    SCHEDULED --> CANCELLED: Cancelled w/ reason
    RESCHEDULED --> CANCELLED: Cancelled w/ reason
```

---

## 4. Core Use-Case Descriptions (`UC-01`–`UC-12`)

| UC ID | Use Case Name | Primary Actor | Preconditions | Main Flow (Summary) | Alternate / Exception Flows | Postconditions |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **UC-01** | Register Candidate Account | Candidate | Unauthenticated; unique email | Fill name, email, strong password, privacy consent → API validates & creates `APPLICANT` + `candidate_profiles` → sets cookies | Duplicate email → `409`; weak password or missing consent → `400`; role tampering ignored | Active `APPLICANT` session created |
| **UC-02** | Login & Session Refresh | All Roles | Active account exists | Enter email/password → `bcrypt` verify → issue `HttpOnly` access + rotating refresh cookies → route to role dashboard | Wrong password/inactive → generic `401`; ≥10 fails/15m → `429`; reused refresh token revokes family | Authenticated session |
| **UC-03** | Admin Provision Internal User | Admin | Logged in as `ADMIN` | Enter name, email, role (`RECRUITER`/`HIRING_MANAGER`/`ADMIN`), temp password → create user → write `audit_logs` | Duplicate email → `409`; non-Admin → `403` | Internal user ready to log in |
| **UC-04** | Create & Publish Job Opening | Recruiter / Admin | Active `RECRUITER`/`ADMIN`; active dept exists | Fill job metadata, skills, eligibility, deadline, optional HM → save `DRAFT` → click Publish → status=`PUBLISHED`, `published_at` set | Missing required field or past deadline → `400` | Job visible publicly on `/jobs` |
| **UC-05** | Browse & Filter Jobs | Public / Candidate | None | Open `/jobs` → enter keyword, filter dept/location/work mode/type → paginate → open `/jobs/:id` | No matches → clean empty state with "Clear filters" | User sees matching `PUBLISHED` jobs only |
| **UC-06** | Maintain Profile & Upload Resume | Candidate | Authenticated `APPLICANT` | Update profile fields → upload `.pdf`/`.docx` ≤5 MB → backend validates ext/MIME/magic bytes → store private UUID key | Spoofed ext/MIME → `415`; >5 MB → `413`; invalid URL → `400` | Profile updated; private `resumes` row saved |
| **UC-07** | Submit Job Application | Candidate | Auth `APPLICANT`; job `PUBLISHED` & open; owned resume | Open job → select uploaded resume → optional cover note → Submit → TX creates `applications`, `stage_history`, notifications | Duplicate `(job, candidate)` → `409`; closed/expired job → `400`; foreign `resume_id` → `403` | App created in `APPLIED` stage |
| **UC-08** | Screen Candidate & Update Stage | Recruiter / Admin | Auth `RECRUITER`/`ADMIN`; app exists | Filter pipeline → download signed resume → add internal note → change stage → TX updates stage + history + notif | `REJECTED` without reason code → `400`; HM/Applicant attempt → `403` | Stage updated; immutable history recorded |
| **UC-09** | Schedule / Update Interview | Recruiter / Admin | App in `SHORTLISTED`/`INTERVIEW_COMPLETED` (or active) | Select interviewer, round, UTC date/time, TZ, mode, link/location, instructions → soft conflict check → create interview & set `INTERVIEW_SCHEDULED` | Overlap detected → returns `warnings[]` (override allowed per `DEC-07`); invalid link → `400` | Interview saved; Applicant & Interviewer notified |
| **UC-10** | Submit Interview Feedback | Hiring Manager / Interviewer | Assigned `interviewer_id` | Open assigned interview → record rating `1–5`, recommendation, strengths/concerns/comments → save internal record | Unassigned HM or Applicant → `403`; duplicate updates existing feedback | Internal feedback visible to HR/Admin only |
| **UC-11** | View Dashboards & Export CSV | Recruiter / HM / Admin | Authenticated internal role | Open role dashboard (9 Recruiter KPIs + 7-stage stats, or scoped HM view) → apply filters → Recruiter/Admin exports sanitized CSV | HM/Applicant calls CSV export → `403`; formula chars neutralized | Accurate DB-matched metrics & CSV downloaded |
| **UC-12** | Audit Oversight & Account Deactivation | Admin | Auth `ADMIN` | Filter `audit_logs` by actor/action/date; or toggle user `is_active = false` → revokes all refresh tokens immediately | Self-deactivate attempt → `400`; edit/delete log → no endpoint (`404`/`405`) | Governance action enforced & logged |
