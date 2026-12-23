# HireTrack – Candidate Interface Specifications (Screens 01–06)

| Control | Details |
| :--- | :--- |
| **Document ID** | `HT-UX-CAND-001` |
| **Task** | Task 03 – Website Wireframe & Interface Design |
| **Version** | `1.0` |
| **Screens Covered** | `01 Login` · `02 Registration` · `03 Dashboard` · `04 Job Listing` · `05 Job Details` · `06 Application Form` |
| **SRS Alignment** | [HireTrack_SRS_V1.0.md](../../HireTrack_SRS_V1.0.md) · [HireTrack_Functional_Requirements.md](../../HireTrack_Functional_Requirements.md) |

> **Prototype Assumption Flags:** Items requested in Task 03 that extend beyond the locked MVP SRS V1.0 schema are explicitly tagged **`[UI Assumption / Phase 1.1]`** below so developers do not mistakenly assume backend APIs already exist without approval.

---

### Screen 01: Login Page (`/login`)
- **Purpose:** Single secure authentication gateway for Candidates, Recruiters, Hiring Managers, and Admins.
- **Elements:** HireTrack logo/wordmark & value panel (desktop), Email input, Password input with **show/hide eye toggle**, **Remember me** checkbox *`[UI Assumption: extends UX wording; refresh cookie TTL stays 7d per DEC-13 unless changed]`*, **Forgot password?** link *(opens Admin-assisted reset modal per `FR-AUTH-05` / `DEC-06`)*, Primary **Sign In** button, **Create Candidate Account** link → Screen 02, Quick Role Demo bar *(prototype-only for testing navigation)*.
- **Validation & States:** Invalid email format or empty password inline error; wrong credentials banner (`401` generic copy — no account enumeration); rate-limit banner (`429`); button spinner on submit.

### Screen 02: Candidate Registration (`/register`)
- **Purpose:** Public self-registration creating `APPLICANT` accounts only (`BR-01`).
- **Elements:** Full Name, Email Address, Phone Number, Password (w/ strength hint & show/hide toggle), Confirm Password, optional **Resume Upload** dropzone (`PDF`/`DOCX`, `≤5 MB`) *`[SRS Note: allowed at profile setup or apply; optional at signup]`*, **Terms & Privacy Consent** checkbox (`privacy_consent_at` mandatory per `NFR-PRIV-03`), **Create Account** button, Sign In link → Screen 01.
- **Validation & States:** Weak password checklist, mismatched confirm password, duplicate email error (`409`), missing consent error, invalid file type (`415`) / size (`413`) inline error, success redirect to Screen 03.

### Screen 03: Candidate Dashboard (`/applicant/dashboard`)
- **Purpose:** Central candidate workspace fulfilling `HIRETRACK_MASTER_RULES.md §3.H` (profile, available jobs, applied jobs, status, interviews, application history).
- **Elements:** Welcome banner + quick **Browse Jobs** CTA, **Profile Summary Card** + **Profile Completion Indicator** (computed from filled profile fields + uploaded resume), **Application Statistics** (Applied, Under Review/Shortlisted, Interviews, Selected), **Application Status Overview** (safe labels across the 7 SRS stages — zero internal notes/rejection codes), **Upcoming Interviews** card (date/time + TZ, mode, link/location), **Notifications** feed (unread dot + mark read), **Recommended Jobs** *`[UI Assumption: skill-overlap suggestion client/query rule]`*, **Recently Viewed Jobs** *`[UI Assumption: localStorage / Phase 1.1]`*, quick navigation tabs.
- **States:** Loading skeletons, Empty state ("No applications yet → Browse Open Roles"), Error retry banner.

### Screen 04: Job Listing Page (`/jobs`)
- **Purpose:** Public & candidate job discovery fulfilling `FR-JOB-03` (`DEC-08`).
- **Elements:** Keyword / **Job Title Search**, **Location Filter**, **Employment Type Filter** (`Full-Time`, `Part-Time`, `Contract`, `Internship`), **Work Mode Filter**, **Job Category / Department Filter**, **Experience Filter** *`[UI Assumption: client/keyword filter or add min/max exp columns if approved]`*, **Salary Filter** *`[Optional — jobs with salary_min/max set]`*, **Sort** (`Newest`, `Closing Soon`, `Salary High–Low`), **Job Cards** (`job_code`, title, dept, location, mode, salary range if available, deadline, skills tags, **Save Job** heart *`[UI Assumption / Phase 1.1: local prototype state; requires saved_jobs table for persistence]`*, **View Details** / **Apply Now**), **Pagination Bar** (`1–20 of N`).
- **States:** Loading card skeletons, Empty ("No roles match your filters → Reset Filters"), Error banner.

### Screen 05: Job Details Page (`/jobs/:id`)
- **Purpose:** Full position specification and conversion entry to application.
- **Elements:** Breadcrumb (`Jobs / Role`), **Job Title**, **Company Info** (Big Bucks Innovation / org header), **Location**, **Work Mode**, **Employment Type**, **Application Deadline** badge, **Salary Range** (if disclosed), **Job Description**, **Responsibilities**, **Required Qualifications / Eligibility**, **Required Skills** chips, **Experience Requirements**, sticky side summary card with **Apply Now** (`→ Screen 06`) and **Save Job** *`[UI Assumption / Phase 1.1]`* buttons. Closed/expired jobs disable `Apply Now` with clear badge.
- **States:** Loading skeleton, `404` / Job Closed notice, Duplicate-applied badge ("Already Applied — View Status").

### Screen 06: Application Submission Form (`/jobs/:id/apply`)
- **Purpose:** Low-friction, accessible 3-step guided submission (Details → Resume & Questions → Review & Submit).
- **Elements:** Stepper indicator; **Candidate Info** (pre-filled from profile: name, email, phone, location); **Resume Upload** (`PDF`/`DOCX` ≤ 5 MB dropzone OR select existing resume — **immutable snapshot notice** per `DEC-03`); **Cover Letter / Note** (optional textarea mapped to `applications.cover_note`); **Additional Application Questions** (e.g., notice period / availability / portfolio) *`[UI Assumption / Phase 1.1: stored in JSONB or deferred until approved]`*; **Review Summary Card**; **Submit Application** button; **Success Confirmation Screen** (receipt reference ID, stage = `Applied`, quick links to Dashboard & Track Application).
- **Validation & States:** Missing resume error, invalid file type/size (`415`/`413`), duplicate application error (`409` → link to existing status), server failure retry without losing form inputs.
