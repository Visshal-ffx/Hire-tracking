# HireTrack – Project Objectives and Requirements Document

| Document Control | Details |
| :--- | :--- |
| **Project Name** | HireTrack – Recruitment and Applicant Tracking System |
| **Document File** | `PROJECT_OBJECTIVES.md` |
| **Version** | 1.0 – Draft for Project Manager Approval |
| **Status** | Pending Review & Sign-Off (Pre-Development Baseline) |
| **Prepared By** | Senior Business Analyst / Project Manager / Software Architect |
| **Prepared Date** | 2026-12-23 |
| **Source Reference** | `Wrk/Big_Bucks_Innovation_Web_Development_Project.pdf` (Pages 1–2, Page 11 – Project 09: HireTrack) |
| **Implementation Status** | Specification Only — **No application code has been developed yet** |

> **Important Notice:** All features, metrics, architecture choices, and targets described in this document represent **planned requirements and proposed baselines** for Project Manager approval. Nothing in this document describes a completed or deployed feature. Items requiring stakeholder confirmation are explicitly tracked in [Section 11: Assumptions and Unresolved Decisions](#11-assumptions-and-unresolved-decisions).
>
> **Authoritative Alignment (`2026-12-23`):** Where this `v1.0` draft differs from the subsequently provided **HireTrack Master Project Development Rules** ([HIRETRACK_MASTER_RULES.md](./HIRETRACK_MASTER_RULES.md)), the Master Rules govern—specifically the **exact 7-stage pipeline** (`Applied` → `Under Review` → `Shortlisted` → `Interview Scheduled` → `Interview Completed` → `Selected` / `Rejected`, replacing draft `Offered`/`Hired`), exact Recruiter/Candidate dashboard metrics, and the Day 5–15 execution schedule (aligned across `SRS.md`, `DATABASE_SCHEMA.md`, `FUNCTIONAL_REQUIREMENTS.md`, `API_SPECIFICATION.md`, `DECISION_LOG.md`, and `SDLC_PHASE_TRACKER.md`).

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Main Project Objectives](#2-main-project-objectives)
3. [Target Users](#3-target-users)
4. [Core Features (By Module)](#4-core-features-by-module)
5. [Functional Requirements](#5-functional-requirements)
6. [Non-Functional Requirements](#6-non-functional-requirements)
7. [Expected Outcomes](#7-expected-outcomes)
8. [Project Scope](#8-project-scope)
9. [Success Criteria](#9-success-criteria)
10. [High-Level Architecture & Delivery Context](#10-high-level-architecture--delivery-context)
11. [Assumptions and Unresolved Decisions](#11-assumptions-and-unresolved-decisions)
12. [Key Risks and Mitigations](#12-key-risks-and-mitigations)
13. [Approval and Sign-Off](#13-approval-and-sign-off)

---

## 1. Project Overview

### 1.1 Background and Problem Statement

Recruitment teams commonly receive candidate applications across fragmented channels—job boards, email threads, messaging apps, and employee referrals. As hiring volume grows, candidate resumes, recruiter notes, interview schedules, and hiring decisions tend to get scattered across disconnected folders and spreadsheets. This fragmentation creates measurable operational friction:

- **Limited Pipeline Visibility:** Recruiters and hiring managers struggle to determine which candidates have been reviewed, shortlisted, interviewed, offered, or rejected.
- **Duplicate & Lost Records:** Without centralized intake and uniqueness controls, duplicate applications slip through and promising candidate profiles are overlooked or misplaced.
- **Coordination Delays:** Scheduling interviews and collecting interviewer feedback over email increases turnaround time and risks double-booking or missed updates.
- **Poor Candidate Experience:** Job applicants lack a single, transparent channel to discover open roles, submit applications securely, and track their latest application status.
- **Weak Access Governance & Reporting:** Sensitive candidate documents (resumes and contact details) lack role-based access control, and management lacks reliable stage-wise hiring summaries.

### 1.2 Purpose

**HireTrack** is a planned web-based Recruitment and Applicant Tracking System (ATS) designed to centralize the end-to-end hiring workflow into a single, secure, role-based platform. It will allow organizations to publish job openings, collect applications and resumes safely, manage candidates through standardized pipeline stages, coordinate interviews, communicate timely status updates, and generate actionable recruitment reports.

### 1.3 Vision

To deliver a reliable, intuitive, and secure recruitment workspace that eliminates spreadsheet-driven hiring, shortens the screening-to-decision cycle, protects candidate privacy, and provides transparent status visibility for every participant in the hiring process—from applicants to hiring managers and administrators.

### 1.4 Conceptual End-to-End Workflow

```mermaid
flowchart LR
    A["Recruiter Creates Job (Draft)"] --> B["Job Published"]
    B --> C["Applicant Browses & Applies + Uploads Resume"]
    C --> D["Applied"]
    D --> E["Under Review"]
    E --> F["Shortlisted"]
    F --> G["Interview Scheduled"]
    G --> H["Interview Completed & Feedback Recorded"]
    H --> I["Offered"]
    I --> J["Hired"]
    E -.-> R["Rejected"]
    F -.-> R
    H -.-> R
    I -.-> R
    C -.-> W["Withdrawn by Applicant"]
    D -.-> W
    E -.-> W
    F -.-> W
```

> **Note:** Exact stage names, mandatory transition rules, and Hiring Manager permissions remain subject to final confirmation under [`DEC-04`](#112-unresolved-decisions) and [`DEC-05`](#112-unresolved-decisions).

---

## 2. Main Project Objectives

The following objectives define measurable goals to improve recruitment efficiency, candidate management, and HR operations. Because no pre-existing organizational baseline metrics have been supplied, post-launch operational targets are expressed as target improvements to be calibrated once baseline data is captured during discovery or pilot usage (see [`ASM-09`](#111-assumptions)).

| Objective ID | Category | Objective Statement | Measurable Target (Proposed) |
| :--- | :--- | :--- | :--- |
| **OBJ-01** | **Recruitment Efficiency** | Centralize job publishing, candidate intake, and application stage tracking in one web platform, eliminating manual spreadsheet trackers for core hiring steps. | **100%** of active pilot/demo job requisitions, applications, and interview schedules managed exclusively inside HireTrack. |
| **OBJ-02** | **Screening & Coordination Speed** | Streamline recruiter review and interview scheduling workflows to reduce administrative delays. | Reduce recruiter time spent on manual status updates and interview record lookup by **≥ 40%** (post-launch target vs. spreadsheet/email baseline); enable a recruiter to review an application and schedule an interview in **≤ 3 minutes** during UAT. |
| **OBJ-03** | **Candidate Management & Data Quality** | Maintain structured, searchable candidate profiles and prevent duplicate submissions for the same job opening. | **0** duplicate active applications allowed for the same `(job_id, candidate_id)` pair; candidate/application search and filter queries return results in **≤ 2 seconds** under target MVP load. |
| **OBJ-04** | **Document Security & Access Control** | Protect resumes and candidate PII through validated uploads, private storage, and strict server-side Role-Based Access Control (RBAC). | **100%** of file uploads validated by extension, MIME type, and size on the backend; **0** unauthorized cross-role data exposures verified during security/RBAC testing. |
| **OBJ-05** | **Candidate Experience & Transparency** | Provide applicants with a frictionless, responsive application journey and self-service status visibility. | Enable applicants to browse, apply, and check status across desktop, tablet, and mobile viewports; **≥ 85%** task completion success rate in usability walkthroughs/pilot feedback with **0** blocking UI defects. |
| **OBJ-06** | **HR Operations & Decision Support** | Provide real-time dashboards and stage-wise reports to support hiring managers, recruiters, and leadership. | Real-time dashboard metrics (open jobs, applications by stage, upcoming interviews) reflect database state with **100%** accuracy and support filtering and CSV export of pipeline summaries. |
| **OBJ-07** | **Auditability & Accountability** | Maintain a traceable history of job updates, application stage transitions, recruiter notes, and interview changes. | **100%** of application stage transitions, interview schedule changes, and key admin actions captured with actor ID, timestamp, and previous/new state. |

---

## 3. Target Users

HireTrack defines **four primary user roles**. All permissions must be enforced server-side on every API endpoint, not solely in the frontend UI.

| Role | Description | Key Responsibilities | Data Access Scope |
| :--- | :--- | :--- | :--- |
| **System Administrator** | IT or platform owner responsible for system configuration, access governance, security oversight, and operational health. | Provision/manage internal user accounts (HR/Recruiter, Hiring Manager); activate/deactivate accounts; assign and maintain roles; manage system-wide master data (e.g., departments/job categories); monitor system-wide dashboard metrics and audit logs; oversee data retention/export controls. | Full administrative access to user/role settings, configuration, logs, and system-level summaries. Restricted from altering audit log history. |
| **HR / Recruiter** | Talent acquisition specialist who runs day-to-day recruitment pipelines across open positions. | Create, edit, publish, and close job openings; review incoming applications and resumes; search/filter candidate profiles; move applications across pipeline stages; record internal recruiter notes; schedule, reschedule, and cancel interviews; communicate status updates/notifications; monitor recruiter dashboard and export reports. | Access to jobs, candidate profiles, resumes, applications, notes, and interviews across assigned/authorized jobs (or organization-wide if single-team; confirm in `DEC-05`). |
| **Job Applicant** | External (or internal) candidate seeking open roles and applying through the portal. | Browse published job openings; search/filter jobs; register and manage applicant profile; upload/manage resume; submit job applications; view own submitted applications and latest status; view own scheduled interview details (date, time, mode, link/location); receive status and interview notifications; withdraw own application (subject to `DEC-12`). | **Strictly isolated to own account:** profile, uploaded resumes, own applications, candidate-visible statuses, and own interview schedule. Zero access to internal recruiter notes, interviewer feedback, or other applicants' data. |
| **Hiring Manager** | Department lead or decision-maker collaborating with recruiters to evaluate candidates for their team's open roles. | View assigned job openings and associated candidate pipelines; inspect shortlisted candidate profiles and authorized resumes; view scheduled interviews for their roles; submit structured interview feedback and hire/no-hire recommendations; review job-level hiring summary dashboards. | Scoped strictly to **assigned jobs/departments**. Whether Hiring Managers can directly change application stages or only recommend changes is pending decision [`DEC-05`](#112-unresolved-decisions). |

---

## 4. Core Features (By Module)

Features are organized into the nine requested system modules. Scope classification (`MVP` vs. `Future`) is summarized here and expanded in [Section 8: Project Scope](#8-project-scope).

### 4.1 Authentication and Authorization
- **MVP:** Secure account registration (Job Applicant self-service), login/logout, strong password hashing (e.g., `bcrypt` or `argon2`), JWT or server-side HTTP-only session management, backend-enforced RBAC for all four roles, record-level ownership checks, rate limiting on authentication endpoints, and admin-initiated password reset / account deactivation.
- **Future:** Self-service email-based password reset (if SMTP is deferred in MVP), SSO (Google Workspace, Microsoft Entra ID, SAML/OIDC), multi-factor authentication (MFA), configurable custom permission sets.

### 4.2 Job Management
- **MVP:** Create, edit, draft, publish, and close job openings; structured fields (title, code, department, location, work mode [onsite/hybrid/remote], employment type, role description, required skills, eligibility criteria, experience range, optional salary range, application deadline, assigned Hiring Manager/Recruiter); public job listing page with keyword search, filters, and pagination; job detail view.
- **Future:** Internal job requisition approval workflow, job description templates, cloning openings, automated expiration/renewal alerts, external job board syndication (LinkedIn, Indeed, Naukri).

### 4.3 Candidate Management
- **MVP:** Applicant profile creation/maintenance (full name, contact details, location, education/experience summary, skills, portfolio/LinkedIn URL); searchable/filterable recruiter candidate directory (by skill, job, stage, application date); view candidate history across applied jobs; internal timestamped recruiter notes (strictly hidden from Job Applicants).
- **Future:** Talent pools and custom tags, cross-application candidate scoring, fuzzy duplicate-profile detection & merging, passive candidate sourcing/outreach logs.

### 4.4 Resume Management
- **MVP:** Secure resume upload linked to applications (allow-listed formats: `PDF` and `DOCX`, proposed max size `5 MB`); frontend + backend validation (file extension, MIME type/magic-byte check, file size, filename sanitization); private cloud/object storage (e.g., AWS S3 or approved equivalent) with server-authorized viewing/download (time-limited signed URLs or authenticated proxy stream); download restricted to authorized Recruiters, assigned Hiring Managers, owning Applicant, and Admins.
- **Future:** Automated resume parsing (skills/experience extraction), full-text search inside resume documents, malware/antivirus scanning pipeline (recommended prior to production launch; see `DEC-02`), OCR for scanned PDFs, versioned multi-resume library per applicant.

### 4.5 Application Tracking
- **MVP:** One-click/guided job application submission attaching profile and resume; server-side duplicate-application prevention per `(job_id, candidate_id)`; defined hiring pipeline stages (`Applied`, `Under Review`, `Shortlisted`, `Interview Scheduled`, `Interview Completed`, `Offered`, `Hired`, `Rejected`, `Withdrawn`); server-validated stage transitions; immutable stage history timeline (who changed stage, when, from/to, optional reason/note); pipeline table/list (and optional Kanban board) with search, stage filter, job filter, and pagination; candidate-facing application status tracker.
- **Future:** Customizable pipeline stages per job/department, bulk stage updates/bulk rejection, automated knockout screening questions, offer-letter generation and e-signature integration.

### 4.6 Interview Scheduling
- **MVP:** Schedule interviews linked to an application (round/title, date, start/end time, timezone, mode [In-Person / Video / Phone], location or meeting link, assigned interviewer(s), optional candidate-facing instructions); reschedule and cancel interviews with reason tracking; interview status tracking (`Scheduled`, `Completed`, `Rescheduled`, `Cancelled`, `No-Show`); conflict warning for overlapping schedules for the same interviewer; Hiring Manager/interviewer feedback and recommendation form (internal only); upcoming interviews view by role.
- **Future:** Two-way Google Calendar / Microsoft Outlook calendar sync, automated video meeting link generation (Zoom/Teams/Meet APIs), candidate self-scheduling slots, structured role-specific scoring rubrics/scorecards, panel interview feedback aggregation.

### 4.7 Notifications
- **MVP:** In-app notification center (unread count, mark-as-read, timestamped feed) triggered by key events: application submitted, application stage changed (candidate-visible states), interview scheduled/rescheduled/cancelled, interviewer assigned, and job deadline/status updates as applicable. Transactional email notifications via approved provider are **conditional on `DEC-06`**.
- **Future:** Full transactional email suite with customizable templates, SMS/WhatsApp reminders, interview reminder digests (24h/1h prior), SLA alerts for stale applications awaiting review, per-user notification preference controls.

### 4.8 Admin Dashboard
- **MVP:** System-level summary overview (total users by role, active/draft/closed jobs, total applications, upcoming interviews); internal user management (create, edit role, activate/deactivate Recruiter and Hiring Manager accounts; view/deactivate Applicant accounts); basic master-data management (departments / job categories / locations); read-only Audit Log viewer for sensitive actions (role changes, account status changes, stage transitions, deletions).
- **Future:** Multi-tenant organization management, granular RBAC policy editor, API key/integration management console, real-time system health/error telemetry, automated compliance/data-retention job console.

### 4.9 Reports and Analytics
- **MVP:** Role-scoped analytics dashboard featuring live database-aggregated counts: open vs. closed jobs, total applications, applications per job, stage-wise pipeline distribution (funnel counts), and scheduled vs. completed interviews; interactive filters by date range, job opening, and department/status; CSV export of filtered application/pipeline lists (authorized internal roles only).
- **Future:** Time-to-hire and time-in-stage trend analytics, source-of-hire attribution, recruiter workload and throughput metrics, offer acceptance rate trends, anonymized diversity/equal-opportunity reporting (subject to legal review), scheduled PDF/executive reports, custom report builder.

---

## 5. Functional Requirements

Requirements are identified using the convention `FR-<MODULE>-<NN>` and mapped to primary authorized roles and release phase (`MVP` or `Future`).

### 5.1 Authentication & Authorization (`AUTH`)

| ID | Requirement Description | Authorized Role(s) | Phase |
| :--- | :--- | :--- | :--- |
| **FR-AUTH-01** | The system shall allow external Job Applicants to register an account using a unique email address and a password meeting baseline complexity rules. | Job Applicant (Public) | MVP |
| **FR-AUTH-02** | The system shall allow registered users to authenticate (login) and terminate sessions (logout) securely; inactive/deactivated accounts shall be denied access. | All Roles | MVP |
| **FR-AUTH-03** | The system shall enforce role-based authorization and record-ownership validation on every backend API endpoint, returning HTTP `401`/`403` for unauthorized requests. | System (All Roles) | MVP |
| **FR-AUTH-04** | The system shall allow System Administrators to provision, edit role assignments for, and activate/deactivate HR/Recruiter and Hiring Manager accounts (no public self-signup for internal roles). | System Administrator | MVP |
| **FR-AUTH-05** | The system shall provide a secure password reset workflow (admin-assisted reset in baseline MVP if email gateway is deferred; token-based self-service once email is configured). | All Roles / Admin | MVP* |
| **FR-AUTH-06** | The system shall support SSO (OIDC/SAML) and optional MFA for internal users. | All Internal Roles | Future |

*\*Conditional on [`DEC-06`](#112-unresolved-decisions).*

### 5.2 Job Management (`JOB`)

| ID | Requirement Description | Authorized Role(s) | Phase |
| :--- | :--- | :--- | :--- |
| **FR-JOB-01** | Recruiters shall be able to create job openings as `Draft` with title, department, location, work mode, employment type, description, required skills, eligibility criteria, deadline, and assigned Hiring Manager. | HR / Recruiter, Admin | MVP |
| **FR-JOB-02** | Recruiters shall be able to edit job details, publish `Draft` jobs to `Published`, and close `Published` jobs to `Closed` (preventing new applications after close or deadline expiry). | HR / Recruiter, Admin | MVP |
| **FR-JOB-03** | Job Applicants (and unauthenticated visitors, pending `DEC-08`) shall be able to browse `Published` jobs, search by keyword/skill, filter by department/location/employment type, paginate results, and inspect full job details. | Job Applicant, Public* | MVP |
| **FR-JOB-04** | Hiring Managers shall be able to view job openings assigned to them and associated summaries (read-only job details unless expanded in `DEC-05`). | Hiring Manager | MVP |
| **FR-JOB-05** | The system shall support job requisition approval workflows before publishing and external job board syndication. | Hiring Manager, Recruiter, Admin | Future |

### 5.3 Candidate Management (`CAND`)

| ID | Requirement Description | Authorized Role(s) | Phase |
| :--- | :--- | :--- | :--- |
| **FR-CAND-01** | Job Applicants shall be able to create and update their own profile (name, phone, location, summary, skills, education/experience highlights, portfolio/LinkedIn link). | Job Applicant | MVP |
| **FR-CAND-02** | Recruiters and Admins shall be able to search, filter, and paginate candidate profiles by name, email, skill, job applied to, and current application stage. | HR / Recruiter, Admin | MVP |
| **FR-CAND-03** | Recruiters shall be able to add timestamped internal notes on a candidate/application; internal notes shall never be returned in Job Applicant API responses. | HR / Recruiter, Admin | MVP |
| **FR-CAND-04** | Hiring Managers shall be able to view candidate profiles and approved notes for candidates who applied to their assigned jobs. | Hiring Manager | MVP |
| **FR-CAND-05** | The system shall support talent pool tagging and duplicate-profile merge suggestions. | HR / Recruiter | Future |

### 5.4 Resume Management (`RES`)

| ID | Requirement Description | Authorized Role(s) | Phase |
| :--- | :--- | :--- | :--- |
| **FR-RES-01** | Job Applicants shall be able to upload a resume file (`PDF` or `DOCX`, proposed max `5 MB`) during profile setup or application submission. | Job Applicant | MVP |
| **FR-RES-02** | The backend shall validate file extension, actual MIME type/content signature, and file size, sanitize stored filenames, and reject invalid/oversized files with clear error messages. | System | MVP |
| **FR-RES-03** | Resumes shall be stored in private, non-public object storage (e.g., AWS S3 private bucket or approved equivalent) and accessed only via authenticated, role-verified server endpoints or short-lived signed URLs. | System | MVP |
| **FR-RES-04** | Recruiters, Admins, assigned Hiring Managers, and the owning Applicant shall be able to preview or download authorized resumes only. | All Roles (Scoped) | MVP |
| **FR-RES-05** | The system shall automatically parse resumes to extract structured skills, work history, and contact details, and perform asynchronous malware scanning. | System | Future |

### 5.5 Application Tracking (`APP`)

| ID | Requirement Description | Authorized Role(s) | Phase |
| :--- | :--- | :--- | :--- |
| **FR-APP-01** | Job Applicants shall be able to apply to an open `Published` job with their profile and an attached valid resume. | Job Applicant | MVP |
| **FR-APP-02** | The backend shall enforce uniqueness to block duplicate applications by the same candidate for the same job opening and return a clear conflict message. | System | MVP |
| **FR-APP-03** | Recruiters (and Admins) shall be able to transition an application through valid pipeline stages (`Applied` → `Under Review` → `Shortlisted` → `Interview Scheduled` → `Interview Completed` → `Offered` → `Hired`, or `Rejected`), with optional rejection reason/internal comment. | HR / Recruiter, Admin | MVP |
| **FR-APP-04** | Every stage transition shall be recorded in an immutable history log capturing `application_id`, `previous_stage`, `new_stage`, `changed_by`, `timestamp`, and optional note. | System | MVP |
| **FR-APP-05** | Recruiters and Hiring Managers shall be able to view and filter the application pipeline by job, stage, candidate keyword, and submission date range with pagination. | HR / Recruiter, Hiring Manager (scoped), Admin | MVP |
| **FR-APP-06** | Job Applicants shall be able to view a list of their submitted applications and the latest candidate-visible status and submission timestamp. | Job Applicant | MVP |
| **FR-APP-07** | Job Applicants shall be able to withdraw an active application prior to terminal decision (confirmed under `DEC-12`). | Job Applicant | MVP* |
| **FR-APP-08** | The system shall support bulk stage updates, customizable per-job pipeline stages, and digital offer letter generation. | HR / Recruiter, Admin | Future |

### 5.6 Interview Scheduling (`INT`)

| ID | Requirement Description | Authorized Role(s) | Phase |
| :--- | :--- | :--- | :--- |
| **FR-INT-01** | Recruiters shall be able to schedule an interview for an application specifying round title, date, start/end time, timezone, mode (In-Person, Video, Phone), location/meeting link, and assigned interviewer(s). | HR / Recruiter, Admin | MVP |
| **FR-INT-02** | The backend shall check for overlapping scheduled interviews for the same interviewer and surface a conflict warning (or hard block per `DEC-07`). | System | MVP |
| **FR-INT-03** | Recruiters shall be able to reschedule, cancel (with reason), or mark an interview as `Completed` or `No-Show`; scheduling an interview shall update or align with the application stage where appropriate. | HR / Recruiter, Admin | MVP |
| **FR-INT-04** | Hiring Managers shall be able to view interviews assigned to them and submit internal post-interview feedback (rating/recommendation and comments). | Hiring Manager | MVP |
| **FR-INT-05** | Job Applicants shall be able to view confirmed interview details (date, time, timezone, mode, location/link, status) for their own applications only—excluding internal feedback or ratings. | Job Applicant | MVP |
| **FR-INT-06** | The system shall synchronize interviews with external calendars (Google/Outlook) and generate video meeting links automatically. | HR / Recruiter, Hiring Manager | Future |

### 5.7 Notifications (`NOTIF`)

| ID | Requirement Description | Authorized Role(s) | Phase |
| :--- | :--- | :--- | :--- |
| **FR-NOTIF-01** | The system shall generate in-app notifications for key lifecycle events: application received, stage change, interview scheduled/rescheduled/cancelled, and interviewer assignment. | All Roles (Relevant) | MVP |
| **FR-NOTIF-02** | Users shall be able to view their notification list, unread badge count, and mark notifications as read. | All Roles | MVP |
| **FR-NOTIF-03** | The system shall dispatch transactional email notifications for the same core events when an approved email provider is configured (`DEC-06`). | All Roles | MVP* |
| **FR-NOTIF-04** | The system shall support SMS/WhatsApp alerts, configurable notification preferences, and automated SLA escalation reminders. | All Roles | Future |

### 5.8 Admin Dashboard (`ADM`)

| ID | Requirement Description | Authorized Role(s) | Phase |
| :--- | :--- | :--- | :--- |
| **FR-ADM-01** | System Administrators shall be able to view a system overview dashboard displaying counts of users by role, jobs by status, total applications, and scheduled interviews. | System Administrator | MVP |
| **FR-ADM-02** | System Administrators shall be able to manage basic reference/master data (e.g., departments, job categories/locations) used across job listings. | System Administrator | MVP |
| **FR-ADM-03** | System Administrators shall be able to inspect a searchable, read-only Audit Log of security- and workflow-critical actions (user/role changes, account deactivation, stage transitions, deletions). | System Administrator | MVP |
| **FR-ADM-04** | The system shall support multi-tenant organization settings and custom fine-grained RBAC roles. | System Administrator | Future |

### 5.9 Reports and Analytics (`RPT`)

| ID | Requirement Description | Authorized Role(s) | Phase |
| :--- | :--- | :--- | :--- |
| **FR-RPT-01** | Recruiters and Admins shall be able to view a recruitment dashboard showing active/closed jobs, total applications, applications per job, stage-wise funnel counts, and upcoming interviews. | HR / Recruiter, Admin | MVP |
| **FR-RPT-02** | Hiring Managers shall be able to view summary metrics strictly scoped to their assigned job openings. | Hiring Manager | MVP |
| **FR-RPT-03** | Authorized internal users shall be able to filter report views by date range, department, job opening, and application stage. | HR / Recruiter, Hiring Manager (scoped), Admin | MVP |
| **FR-RPT-04** | Recruiters and Admins shall be able to export filtered application/pipeline summary records to CSV format, excluding sensitive credentials or unauthorized data. | HR / Recruiter, Admin | MVP |
| **FR-RPT-05** | The system shall generate historical time-to-hire trends, source-of-hire attribution, recruiter productivity analytics, and scheduled PDF reports. | HR / Recruiter, Admin | Future |

### 5.10 Role–Module Permission Matrix (MVP Baseline)

| Module / Action | System Administrator | HR / Recruiter | Hiring Manager | Job Applicant |
| :--- | :---: | :---: | :---: | :---: |
| User & Role Management | Full | None | None | Own Profile Only |
| Job Openings | Full | Create / Edit / Publish / Close | View Assigned | Browse Published |
| Candidate Profiles | View / Manage | View / Search / Notes | View Assigned Jobs | Own Profile Only |
| Resumes | View / Download | View / Download | View / Download (Assigned) | Upload / View Own |
| Applications | View / Override | View / Stage Update | View Assigned (Recommend*) | Submit / View Own / Withdraw* |
| Interviews | View / Manage | Schedule / Edit / Cancel | View Assigned / Feedback | View Own Details |
| Notifications | Own + Config View | Own | Own | Own |
| Admin Dashboard & Audit Logs | Full (Read-Only Logs) | None | None | None |
| Reports & CSV Export | Full | Full (Operational) | Scoped Read-Only | None |

*\*Pending confirmation in [`DEC-05`](#112-unresolved-decisions) and [`DEC-12`](#112-unresolved-decisions).*

---

## 6. Non-Functional Requirements

Targets below distinguish between **MVP Baseline** (achievable and testable within the initial sprint deployment) and **Production Target** (recommended benchmarks as adoption scales).

### 6.1 Security (`NFR-SEC`)
- **NFR-SEC-01 (Encryption in Transit & Rest):** Enforce HTTPS/TLS 1.2+ for all client-server traffic. Encrypt sensitive data and stored resumes at rest (e.g., S3 SSE / managed database encryption).
- **NFR-SEC-02 (Credential Hygiene):** Hash passwords using a strong adaptive algorithm (`bcrypt` cost ≥ 10 or `argon2id`). Store zero secrets, API keys, or DB credentials in source code or public repositories; load via environment variables / secrets manager.
- **NFR-SEC-03 (OWASP Protections):** Protect APIs and UI against OWASP Top 10 risks, including SQL injection (parameterized queries/ORM), XSS (output encoding + CSP headers), CSRF (SameSite cookies / tokens where applicable), broken access control (backend RBAC + ownership checks), and brute-force login attempts (rate limiting).
- **NFR-SEC-04 (File Upload Safety):** Reject disallowed extensions, spoofed MIME types, and oversized uploads server-side; serve uploaded resumes with safe headers (`Content-Disposition: attachment` or isolated viewer) and never execute uploaded files from the web root.
- **NFR-SEC-05 (Auditability):** Log authentication failures, role changes, account deactivations, resume downloads (recommended), and workflow stage changes without logging passwords, tokens, or raw PII payloads.

### 6.2 Performance (`NFR-PERF`)
- **NFR-PERF-01 (API Latency):** Under MVP baseline load (up to 50 concurrent users, ≤ 5,000 applications), 95th-percentile (`p95`) response time shall be **≤ 500 ms** for standard read/write API calls and **≤ 2,000 ms** for filtered search, dashboard aggregations, and CSV exports.
- **NFR-PERF-02 (Frontend Load Time):** Initial load of core pages (job board, login, dashboards) shall achieve Largest Contentful Paint (LCP) **≤ 2.5 seconds** on standard broadband connections.
- **NFR-PERF-03 (Pagination & Indexing):** All list endpoints (jobs, candidates, applications, audit logs) shall enforce server-side pagination (default 20 records, max 100 per page) and database indexing on common filter/join keys (`status`, `job_id`, `candidate_id`, `stage`, `created_at`).
- **NFR-PERF-04 (File Upload Handling):** Uploading a `5 MB` resume on a standard connection shall complete within **≤ 5 seconds** (excluding external network bottlenecks) with visible upload progress feedback.

### 6.3 Scalability (`NFR-SCAL`)
- **NFR-SCAL-01 (Stateless API Tier):** Backend APIs should remain stateless (using signed tokens or centralized session store) so horizontal scaling behind a load balancer requires no sticky sessions.
- **NFR-SCAL-02 (Decoupled File Storage):** Resumes and binary attachments shall be stored externally in scalable object storage (e.g., S3), never on ephemeral application-server local disks.
- **NFR-SCAL-03 (Growth Capacity):** The schema and architecture shall support scaling seamlessly from MVP demo volumes (~100 jobs, ~1,000–5,000 applications) to initial production volumes (**500+ active jobs, 100,000+ applications, and 500+ concurrent users**) without destructive schema rewrites.

### 6.4 Reliability (`NFR-REL`)
- **NFR-REL-01 (Availability Target):** MVP/pilot staging target of **≥ 99.0%** uptime during active testing/demo hours; production target of **≥ 99.5%** monthly availability (excluding scheduled maintenance windows).
- **NFR-REL-02 (Data Integrity):** Enforce relational foreign keys, `NOT NULL` constraints, `UNIQUE` constraint on `(job_id, candidate_id)` for applications, and transactional writes for multi-step operations (e.g., stage update + history record + notification creation).
- **NFR-REL-03 (Backup & Recovery):** Production deployments shall configure automated daily database backups and object-storage versioning/backup policies (target RPO ≤ 24h, RTO ≤ 4h for standard deployment).
- **NFR-REL-04 (Graceful Error Handling):** Return structured, consistent JSON error responses without leaking stack traces or internal schema details; handle third-party failures (e.g., email dispatch outage) gracefully without losing the primary application transaction.

### 6.5 Usability (`NFR-USE`)
- **NFR-USE-01 (Responsive Design):** All user-facing screens shall function cleanly across desktop (≥ 1280px), tablet (768px–1023px), and mobile (360px–767px) viewports without horizontal overflow or clipped actions.
- **NFR-USE-02 (UI State Coverage):** Every data-driven screen and form shall display meaningful loading, empty, validation-error, server-error, and success confirmation states.
- **NFR-USE-03 (Dual-Layer Validation):** Perform clear inline validation on the frontend for immediate usability, backed by authoritative server-side validation messages.
- **NFR-USE-04 (Accessibility Baseline):** Target **WCAG 2.1 Level AA** fundamentals: semantic HTML, proper form labels, keyboard navigability, focus indicators, and readable color contrast.
- **NFR-USE-05 (Learnability):** Core applicant actions (browse → apply) and recruiter actions (review → update stage → schedule interview) should be intuitive enough for first-time users without formal training documentation.

### 6.6 Data Privacy (`NFR-PRIV`)
- **NFR-PRIV-01 (Data Minimization):** Collect only personal data strictly required for recruitment evaluation. Do not require sensitive demographic/protected attributes unless legally mandated and explicitly approved.
- **NFR-PRIV-02 (Confidentiality & Role Isolation):** Candidate contact details, resumes, internal recruiter notes, and interview feedback shall remain strictly segregated by role and job assignment. Applicants may never view internal evaluations or other candidates' records.
- **NFR-PRIV-03 (Consent & Transparency):** Provide a clear privacy notice / consent acknowledgment at applicant registration and/or application submission explaining how submitted data and resumes will be used and retained.
- **NFR-PRIV-04 (Retention, Deletion & Compliance Alignment):** Design the schema to support future data-subject requests (access, correction, deletion/anonymization) and configurable retention schedules aligned with applicable laws (e.g., GDPR, India DPDP Act 2023—confirm jurisdictional requirements under [`DEC-09`](#112-unresolved-decisions)).
- **NFR-PRIV-05 (Synthetic Test Data):** Development, testing, QA, and demonstration environments **must use synthetic/anonymized data only**—no real candidate PII or live resumes unless formally authorized.

---

## 7. Expected Outcomes

When implemented and adopted, HireTrack is expected to deliver the following concrete improvements:

1. **Single Source of Truth for Hiring:** Job listings, candidate profiles, resumes, interview schedules, and pipeline decisions reside in one centralized database instead of scattered spreadsheets, email threads, and local folders.
2. **Faster, Better-Coordinated Hiring Decisions:** Recruiters and Hiring Managers share real-time visibility into candidate pipelines, interview statuses, and internal feedback, reducing back-and-forth delays and missed follow-ups.
3. **Stronger Data Integrity & Reduced Manual Errors:** Automated duplicate-application prevention, validated file uploads, and enforced stage transitions eliminate common data-entry mistakes and lost records.
4. **Improved Candidate Trust and Experience:** Applicants experience a straightforward mobile-friendly application flow and can check their real-time application status and interview schedules directly without chasing recruiters via email.
5. **Enhanced Security and Privacy Posture:** Sensitive candidate resumes and evaluations are protected behind authentication, backend RBAC, private object storage, and audit trails rather than forwarded as unencrypted email attachments.
6. **Actionable Management Visibility:** HR teams and leadership gain live, filterable recruitment summaries and exportable CSV data to monitor bottlenecks, track role fill progress, and plan hiring capacity.

---

## 8. Project Scope

To keep the initial release realistic—especially within the **15-day development sprint** referenced in the project brief—scope is strictly divided into **MVP (Phase 1)**, **Future Enhancements (Phase 2+)**, and **Explicitly Out of Scope**.

### 8.1 In Scope — MVP (Phase 1)

- Role-based authentication & authorization for 4 roles (System Administrator, HR / Recruiter, Hiring Manager, Job Applicant)
- Public/applicant job listing page with search, filter, pagination, and job detail views
- Job opening management (Draft / Published / Closed lifecycle, skills, eligibility, deadline, HM assignment)
- Candidate self-service profile creation/updates and searchable recruiter candidate directory
- Secure resume upload (`PDF`/`DOCX`, validated, max `5 MB`) to private storage with authorized preview/download
- Application submission with server-side duplicate prevention `(job_id, candidate_id)`
- Standardized hiring pipeline stages with validated transitions, immutable history, and internal recruiter notes
- Candidate-facing application status tracker
- Interview scheduling (date, time, timezone, mode, link/location, interviewer assignment, reschedule/cancel, status updates, conflict warning, Hiring Manager feedback form)
- In-app notification center for core workflow events *(transactional email conditional on `DEC-06`)*
- Admin Dashboard (KPI overview, internal user/role management, basic master data, read-only audit log viewer)
- Reports & Analytics baseline (stage-wise pipeline counts, applications per job, date/job/dept filters, CSV export)
- Responsive UI with loading, empty, success, and error states across desktop/tablet/mobile
- Synthetic demo dataset, API documentation, ER diagram, wireframes, test report, and deployment README

### 8.2 Out of MVP — Future Enhancements (Phase 2+)

- Automated resume parsing, OCR, skills extraction, and AI-assisted candidate ranking/matching
- Automated malware/antivirus scanning queue (note: recommended before live external production intake)
- Two-way calendar sync (Google Calendar, Microsoft Outlook) and automated Zoom/Teams/Meet link creation
- External job board integrations / multi-posting (LinkedIn, Indeed, Naukri)
- Candidate self-scheduling interview slots
- Bulk pipeline actions, customizable stage definitions per job/department, knockout screening questions
- Job requisition approval chains and digital offer-letter generation / e-signature
- Full email template builder, SMS/WhatsApp alerts, SLA escalation timers, and notification preference center
- SSO (SAML/OIDC), MFA, granular custom RBAC policies, and multi-tenant SaaS architecture
- Historical analytics (time-to-hire trends, source-of-hire, recruiter productivity, DE&I reports, scheduled PDF reports)
- Automated candidate data retention/purging engine and self-service GDPR/DPDP export/deletion portal
- Dedicated talent pools, referral tracking portals, and candidate outreach CRM campaigns

### 8.3 Explicitly Out of Scope

- Payroll processing, tax compliance, employee onboarding, attendance, and HRIS/LMS modules (beyond hiring outcome `Hired`)
- Video/audio conferencing engine hosted inside HireTrack (external links only)
- Background verification (BGV) and third-party credit/criminal check execution
- Billing, subscription management, or recruitment agency invoicing
- Native iOS/Android mobile apps (responsive web app covers mobile usage)

---

## 9. Success Criteria

Success criteria are split into **Sprint / MVP Acceptance Gates** (verifiable before final approval/demo) and **Post-Launch Operational KPIs** (measurable after real-world pilot rollout over 30–90 days).

### 9.1 MVP Delivery & UAT Acceptance Criteria (Pre-Launch Gate)

| Criterion ID | Mapped Objective(s) | Evaluation Indicator | Verification Method | Target Threshold |
| :--- | :--- | :--- | :--- | :--- |
| **SC-MVP-01** | OBJ-01, OBJ-05 | End-to-end core workflow passes: Applicant registers, browses published job, applies with valid resume → Recruiter reviews, adds note, updates stage, schedules interview → Hiring Manager views assigned candidate & logs feedback → Applicant sees updated status and interview details (no internal notes leaked). | Functional & UAT E2E test suite | **100%** pass rate on critical user journeys |
| **SC-MVP-02** | OBJ-03 | Duplicate application prevention & invalid input handling (same candidate applying twice to same job, applying to closed job, missing required fields). | Automated/API test cases (Postman/Jest) | **100%** blocked server-side with clear HTTP `4xx` messages |
| **SC-MVP-03** | OBJ-04 | Resume upload security validation (reject disallowed file types, spoofed MIME types, oversized files > `5 MB`; prevent unauthenticated/cross-role downloads). | Security & negative testing | **100%** pass rate; **0** public resume URLs |
| **SC-MVP-04** | OBJ-04 | Role-based access & record ownership enforcement across all 4 roles (e.g., Applicant cannot view recruiter notes/other applicants; Hiring Manager cannot access unassigned jobs; non-Admin cannot access admin endpoints). | RBAC authorization test matrix | **0** unauthorized access defects (Severity Critical/High = 0) |
| **SC-MVP-05** | OBJ-06, OBJ-07 | Dashboard counts (open jobs, applications by stage, interviews) and CSV export match live database records; stage changes appear in immutable history & audit log. | SQL cross-check + manual QA verification | **100%** data reconciliation accuracy |
| **SC-MVP-06** | OBJ-02, OBJ-03 | API response time (`p95`) under synthetic demo/test dataset (`≤ 50` concurrent users). | API load/smoke check | Standard APIs **≤ 500 ms**; search/reports **≤ 2,000 ms** |
| **SC-MVP-07** | OBJ-05 | Responsive UI rendering across desktop (1280px), tablet (768px), and mobile (375px), including loading, empty, error, and success states. | Cross-viewport QA checklist | **0** blocking layout/usability defects |
| **SC-MVP-08** | Delivery | Required project artifacts complete: deployed demo URL, GitHub repo (no secrets), SRS, ER diagram, wireframes, API docs, test report, README, synthetic seed data. | PM Deliverable Checklist | **100%** of artifacts delivered and verified |

### 9.2 Post-Launch Operational KPIs (30–90 Days Pilot Evaluation)

| Criterion ID | Mapped Objective(s) | KPI / Indicator | Measurement Basis | Target Threshold (Proposed) |
| :--- | :--- | :--- | :--- | :--- |
| **SC-OPS-01** | OBJ-01 | Platform Adoption Rate | % of pilot job openings & applications tracked exclusively in HireTrack | **≥ 95%** within 60 days |
| **SC-OPS-02** | OBJ-02 | Time-to-First-Review | Median elapsed time from `Applied` to `Under Review` | **≥ 25%** reduction vs. pre-HireTrack baseline |
| **SC-OPS-03** | OBJ-02 | Interview Scheduling Turnaround | Median time from `Shortlisted` to `Interview Scheduled` | **≥ 30%** reduction vs. pre-HireTrack baseline |
| **SC-OPS-04** | OBJ-05 | Application Completion Rate | % of applicants starting an application who successfully submit | **≥ 80%** |
| **SC-OPS-05** | OBJ-05 | User Satisfaction (Recruiter & Applicant) | Post-pilot survey rating (1–5 scale) | **≥ 4.0 / 5.0** average |
| **SC-OPS-06** | OBJ-04, NFR-REL | Reliability & Security Incidents | Unplanned downtime / confirmed PII breach incidents | **≥ 99.5%** uptime; **0** data-exposure incidents |

---

## 10. High-Level Architecture & Delivery Context

### 10.1 Recommended Technical Baseline (From Source Brief – Pending `DEC-01` Confirmation)

| Layer | Recommended Option | Notes |
| :--- | :--- | :--- |
| **Frontend** | React.js or Next.js (responsive layouts) | Figma for interface planning / wireframes |
| **Backend** | Node.js with Express (REST APIs) | Stateless API design with server-side validation |
| **Database** | PostgreSQL or MySQL | Relational schema with FK, `NOT NULL`, and `UNIQUE` constraints |
| **Authentication** | Secure password hashing + JWT/session + RBAC | Enforced across every backend endpoint |
| **Cloud & File Storage** | AWS deployment + AWS S3 (private bucket) or approved equivalent | Signed URLs / authorized download streaming for resumes |
| **Tooling** | GitHub, Postman, Figma, automated test runner | CI/linting recommended; zero secrets committed |

### 10.2 Conceptual Data Entities

To support all nine modules without over-engineering, the planned relational model centers on the following core entities:
- `users`, `roles` (and optional `departments` / `locations` master tables)
- `jobs` (linked to creator/recruiter and assigned hiring manager)
- `candidate_profiles` (linked 1:1 to applicant user)
- `resumes` (metadata + private object-storage key; linked to candidate and/or application)
- `applications` (unique on `(job_id, candidate_id)`)
- `application_stage_history` (immutable audit trail of stage transitions)
- `recruiter_notes` (internal-only, linked to application/candidate)
- `interviews` and `interview_feedback` (linked to application and interviewer user)
- `notifications` (recipient, event type, payload, read state)
- `audit_logs` (system-wide critical action log)

### 10.3 Alignment with Suggested 15-Day Sprint Schedule

From the source project brief (`Wrk/Big_Bucks_Innovation_Web_Development_Project.pdf`, Page 2):

| Days | Planned Sprint Focus | Key Milestone |
| :--- | :--- | :--- |
| **1–2** | Business analysis, requirements finalization, SRS, sign-off on `DEC-*` items | PM Approval of `PROJECT_OBJECTIVES.md` & SRS |
| **3–4** | Wireframes, ER diagram, API contract plan, repository & environment setup | Architecture & design freeze |
| **5–7** | Core frontend screens & backend CRUD APIs (Auth, Jobs, Profiles, Resumes) | Working core data layer |
| **8–10** | Workflows, RBAC enforcement, pipeline tracking, interviews, notifications, dashboards | End-to-end MVP workflow integration |
| **11–12** | Integration QA, security/negative testing, defect resolution | UAT readiness & test report |
| **13** | Cloud deployment (staging/production) & environment verification | Live deployed demo URL |
| **14–15** | Documentation polish, synthetic demo data seeding, final presentation | Sprint handoff & PM review |

---

## 11. Assumptions and Unresolved Decisions

### 11.1 Assumptions

| ID | Assumption | Impact if Invalid |
| :--- | :--- | :--- |
| **ASM-01** | **Single-Tenant Deployment:** HireTrack MVP serves one organization (no multi-company SaaS isolation required). | Major schema, RBAC, and hosting redesign needed. |
| **ASM-02** | **Language & Locale:** Initial UI and notifications will be in English only; dates/times stored in UTC and displayed in user/configured timezone. | Localization/i18n framework must be added early. |
| **ASM-03** | **Internal Account Provisioning:** Only Job Applicants self-register; System Admins create HR/Recruiter and Hiring Manager accounts. | Need email verification, org-invite flows, or SSO earlier. |
| **ASM-04** | **Synthetic Data for Dev/Demo:** No real candidate PII or live resumes will be used until production security/privacy sign-off is complete. | Real PII would require full legal review, AV scanning, and retention tooling before MVP. |
| **ASM-05** | **Team Capacity:** Delivery assumes a 3–5 person team working within the 15-day sprint window referenced in the source brief. | Smaller team or tighter deadline requires trimming MVP scope (e.g., deferring CSV export or email provider). |
| **ASM-06** | **Browser Support:** Latest two major releases of Chrome, Edge, Firefox, and Safari on desktop and mobile. | Legacy browser support increases QA/UI effort. |
| **ASM-07** | **External Meeting Tools:** Video interviews use externally generated links (Zoom/Teams/Meet) pasted manually by Recruiters in MVP. | Native video API integration would add external auth/approval work. |
| **ASM-08** | **File Formats & Size:** Acceptable resume formats are `PDF` and `DOCX` up to `5 MB`. | Larger files/portfolios require increased storage & timeout tuning. |
| **ASM-09** | **No Existing Metrics Baseline:** Current hiring metrics (time-to-review, scheduling turnaround) are not yet measured; post-launch KPI improvements will be benchmarked against a baseline recorded during initial discovery or pilot. | KPI target percentages may need recalibration post-baseline. |
| **ASM-10** | **No Paid External Integrations in MVP:** Zero paid third-party ATS parsers, SMS gateways, or job board APIs are funded for MVP. | Budget approval required to pull Phase 2 integrations forward. |

### 11.2 Unresolved Decisions

The following decisions must be resolved by the designated owner—ideally **before Day 3 (Architecture & Design Freeze)**—to avoid rework during implementation.

| ID | Decision Topic | Options to Consider | Recommended Default | Owner | Status | Target Resolution |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **DEC-01** | **Final Tech Stack** | (a) React.js + Express + PostgreSQL; (b) Next.js + Express + MySQL; Auth: HTTP-only cookie session vs. JWT | React.js (or Next.js) + Express + PostgreSQL; HTTP-only secure cookies (or short-lived JWT + refresh) | Technical Architect / Lead | **Open** | Day 2 |
| **DEC-02** | **Resume Storage & Malware Scanning** | (a) AWS S3 private bucket (no AV scan in MVP); (b) S3 + ClamAV/Lambda scan; (c) Approved local/MinIO storage for demo | Private AWS S3 (or MinIO in local dev) with strict validation; add AV scanning **mandatory before real external production intake** | Architect / Security | **Open** | Day 2 |
| **DEC-03** | **Resume Versioning Behavior** | (a) Snapshot resume per application (immutable once submitted); (b) Reference single mutable profile resume | **Snapshot per application** so recruiters always see the exact resume submitted for that job | PM / Architect | **Open** | Day 3 |
| **DEC-04** | **Canonical Pipeline Stages & Rules** | Confirm exact stage names, whether backward transitions are allowed, and whether rejection reason is mandatory | Lock stages in Sec 1.4; require rejection reason code internally; allow Admin/Recruiter stage corrections with audit log | PM / HR Lead | **Open** | Day 2 |
| **DEC-05** | **Hiring Manager Permissions** | (a) Scoped view + interview feedback only; (b) Scoped view + ability to shortlist/reject directly; (c) Org-wide vs. assigned-jobs-only access | **Assigned jobs only**; view + feedback/recommendation in MVP (Recruiter executes stage change) | PM / HR Lead | **Open** | Day 2 |
| **DEC-06** | **Transactional Email Provider for MVP** | (a) Integrate SMTP/SES/SendGrid/Resend in MVP; (b) In-app notifications only in MVP with email adapter stubbed | **In-app guaranteed in MVP**; wire transactional email if provider credentials/domain are approved by Day 3 | PM / DevOps | **Open** | Day 3 |
| **DEC-07** | **Interview Conflict Handling** | (a) Hard-block overlapping interviewer slots; (b) Soft warning allowing intentional panel/override | **Soft warning** displaying conflicting interview details (avoids blocking edge cases without calendar sync) | PM / HR Lead | **Open** | Day 4 |
| **DEC-08** | **Public vs. Login-Gated Job Board** | (a) Public browsing/search (login required to apply); (b) Login required to browse jobs | **Public browsing** of `Published` jobs (standard ATS experience; login required to apply/track) | PM | **Open** | Day 2 |
| **DEC-09** | **Data Privacy Jurisdiction & Retention Policy** | Define target jurisdiction (e.g., GDPR, India DPDP Act 2023) and rejected-candidate retention duration (e.g., 6/12/24 months) | Draft standard privacy notice; confirm exact retention period & deletion SLA with legal/HR prior to live launch | Legal / HR / PM | **Open** | Pre-Production |
| **DEC-10** | **Hosting Environment & Budget** | (a) AWS (EC2/ECS/RDS/S3); (b) Managed PaaS (e.g., Render/Railway/Vercel + managed DB + S3) | Align with brief's AWS recommendation if account/credits are provisioned; otherwise select approved PaaS | PM / DevOps | **Open** | Day 3 |
| **DEC-11** | **Job Publishing Approval Gate** | (a) Recruiter can publish immediately; (b) Admin or Hiring Manager approval required before going live | **Recruiter publishes immediately** in MVP; add approval chain in Phase 2 | PM / HR Lead | **Open** | Day 2 |
| **DEC-12** | **Applicant Self-Service Actions** | Include application withdrawal & account deletion request in MVP or defer deletion to manual admin request | Allow **application withdrawal** in MVP (before final offer/hire); handle PII deletion via Admin process until Phase 2 | PM / Legal | **Open** | Day 3 |

---

## 12. Key Risks and Mitigations

| Risk ID | Risk Description | Likelihood | Impact | Mitigation Strategy |
| :--- | :--- | :---: | :---: | :--- |
| **RSK-01** | **Scope Creep Across 9 Modules in 15 Days** | High | High | Enforce strict MVP boundary ([Section 8](#8-project-scope)); defer Phase 2 features behind backlog; prioritize core E2E flow before polish. |
| **RSK-02** | **Insecure File Uploads / Public Resume Exposure** | Medium | Critical | Mandatory server-side MIME/extension/size checks, private storage bucket, signed/authenticated access only, and dedicated security test cases. |
| **RSK-03** | **Cross-Role Data Leakage (Notes / Feedback / Unassigned Jobs)** | Medium | Critical | Separate DTO/API serializers for Applicant vs. internal roles; enforce RBAC + ownership checks in backend middleware; execute full RBAC test matrix. |
| **RSK-04** | **Email / Cloud Provisioning Delays** | Medium | Medium | Decouple email via an adapter interface; ship reliable in-app notifications regardless; provision cloud/S3 accounts by Day 3. |
| **RSK-05** | **Ambiguous Workflow & Stage Rules Late in Sprint** | Medium | Medium | Freeze `DEC-04`, `DEC-05`, and `DEC-08` by Day 2 before backend schema and API development begins. |
| **RSK-06** | **Timezone Confusion in Interview Scheduling** | Medium | Medium | Store all timestamps in UTC in the database; persist explicit IANA timezone with each interview; clearly display timezone in UI and notifications. |

---

## 13. Approval and Sign-Off

Reviewers confirm that the project objectives, target user roles, core module scope, functional/non-functional requirements, MVP boundaries, success criteria, assumptions, and unresolved decisions are accurately captured and approved to proceed to the **Design & Architecture Phase** (wireframes, ER diagram, and API specification). **No implementation code should begin until open critical decisions (`DEC-01`–`DEC-05`, `DEC-08`, `DEC-11`) are closed or formally defaulted.**

| Role | Name | Signature / Approval | Date | Decision |
| :--- | :--- | :--- | :--- | :--- |
| **Project Manager** | *Pending Assignment* | ________________________ | YYYY-MM-DD | `[ ] Approved  [ ] Revise` |
| **Technical Architect / Lead** | *Pending Assignment* | ________________________ | YYYY-MM-DD | `[ ] Approved  [ ] Revise` |
| **Product Owner / HR Stakeholder** | *Pending Assignment* | ________________________ | YYYY-MM-DD | `[ ] Approved  [ ] Revise` |
| **QA / Test Lead** | *Pending Assignment* | ________________________ | YYYY-MM-DD | `[ ] Approved  [ ] Revise` |
