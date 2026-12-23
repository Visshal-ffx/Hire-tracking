# HireTrack – Software Requirements Specification (SRS)

| Document Control | Details |
| :--- | :--- |
| **Document ID** | `HT-SRS-001` |
| **Standard Basis** | IEEE 830 / ISO/IEC/IEEE 29148 (Adapted for Agile 15-Day Sprint) |
| **Version** | `1.0` |
| **Status** | Baseline Draft — Pending PO / Architect Sign-Off |
| **Date** | 2026-12-23 |
| **Master Objectives** | [PROJECT_OBJECTIVES.md](./PROJECT_OBJECTIVES.md) |
| **Detailed Specs** | [FUNCTIONAL_REQUIREMENTS.md](./FUNCTIONAL_REQUIREMENTS.md) · [NON_FUNCTIONAL_REQUIREMENTS.md](./NON_FUNCTIONAL_REQUIREMENTS.md) |

---

## 1. Introduction

### 1.1 Purpose
This Software Requirements Specification (SRS) defines the system-level behavior, interfaces, business rules, state machines, operating constraints, and verification approach for **HireTrack v1.0 (MVP)**. It serves as the contract between Product Owner, Architects, Developers, and QA prior to Sprint 1.

### 1.2 Document Conventions
- **Shall** = mandatory requirement for MVP release.
- **Should** = recommended best practice / stretch goal.
- **May** = optional / future capability (Phase 2+).
- IDs map consistently across documents: `OBJ-*` (Objectives), `FR-*` (Functional), `NFR-*` (Non-Functional), `BR-*` (Business Rules), `DEC-*` (Decisions), `SC-*` (Success Criteria).

### 1.3 Product Scope Summary
HireTrack is a single-tenant, web-based Recruitment and Applicant Tracking System covering nine modules (Authentication & RBAC, Job Management, Candidate Management, Resume Management, Application Tracking, Interview Scheduling, Notifications, Admin Dashboard, and Reports & Analytics). Full MVP vs. Phase 2 boundaries are defined in [PROJECT_OBJECTIVES.md §8](./PROJECT_OBJECTIVES.md#8-project-scope).

## 2. Overall Description

### 2.1 System Context Diagram

```mermaid
flowchart TB
    Applicant["Job Applicant (Browser)"] -->|HTTPS| FE["React + Vite SPA"]
    Recruiter["HR / Recruiter (Browser)"] -->|HTTPS| FE
    HM["Hiring Manager (Browser)"] -->|HTTPS| FE
    Admin["System Admin (Browser)"] -->|HTTPS| FE
    FE -->|REST JSON + HttpOnly Cookies| API["Node.js + Express API"]
    API -->|Parameterized SQL| DB["PostgreSQL 16"]
    API -->|Pre-signed URLs / SDK| S3["Private Object Storage (MinIO / AWS S3)"]
    API -.->|Optional Adapter: EMAIL_ENABLED| SMTP["Email Provider (Phase 1 Opt / Phase 2)"]
```

### 2.2 User Classes
Detailed responsibilities and access scopes are defined in [PROJECT_OBJECTIVES.md §3](./PROJECT_OBJECTIVES.md#3-target-users):
1. **System Administrator** (`ADMIN`)
2. **HR / Recruiter** (`RECRUITER`)
3. **Hiring Manager** (`HIRING_MANAGER`)
4. **Job Applicant** (`APPLICANT`)

*(Unauthenticated visitors have read-only access to `PUBLISHED` jobs per `DEC-08`.)*

### 2.3 Operating Environment
- **Client Browsers:** Latest 2 major releases of Chrome, Edge, Firefox, Safari (Desktop ≥ 1280px, Tablet 768px–1023px, Mobile 360px–767px).
- **Backend Runtime:** Node.js 20 LTS (Linux container / cross-platform dev).
- **Database:** PostgreSQL 16+.
- **File Storage:** S3-compatible private bucket (MinIO locally; AWS S3 in production).
- **Network:** HTTPS/TLS 1.2+ in staging/production; `localhost` HTTP allowed strictly in local dev.

### 2.4 Design Constraints & Dependencies
- 15-day sprint window; 3–5 person team; zero unapproved paid service spend.
- Synthetic/anonymized test data only in dev/staging/demo environments (`NFR-PRIV-05`).
- Detailed constraints & open decisions logged in [DECISION_LOG.md](./DECISION_LOG.md).

## 3. External Interface Requirements

| Interface Type | Specification Reference | Summary |
| :--- | :--- | :--- |
| **User Interface (UI)** | [docs/UI_UX_DESIGN_SYSTEM.md](./docs/UI_UX_DESIGN_SYSTEM.md) | Responsive web SPA with consistent design tokens, accessible forms, empty/loading/error/success states |
| **Application API (REST)** | [API_SPECIFICATION.md](./API_SPECIFICATION.md) | Versioned JSON REST API (`/api/v1/*`), consistent error envelope, cookie-based auth, server pagination |
| **Database Interface** | [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) | PostgreSQL 16 relational schema with FK, `CHECK`, and `UNIQUE` constraints; UTC `TIMESTAMPTZ` |
| **Object Storage Interface** | [ARCHITECTURE.md §6](./ARCHITECTURE.md#6-resume-storage--security-architecture) | Private S3/MinIO SDK integration; no public bucket ACLs; short-lived pre-signed downloads |
| **Notification / Email Adapter** | [ARCHITECTURE.md §7](./ARCHITECTURE.md#7-notification-adapter-architecture) | In-app DB persistence guaranteed; pluggable SMTP/SES adapter disabled by default (`EMAIL_ENABLED=false`) |

## 4. Core Business Rules & State Machines

### 4.1 Business Rules (`BR-*`)

| Rule ID | Rule Statement | Enforcement Layer |
| :--- | :--- | :--- |
| **BR-01** | Only `ADMIN` can create, change roles for, or deactivate internal accounts (`RECRUITER`, `HIRING_MANAGER`, `ADMIN`). Public self-registration creates `APPLICANT` accounts only. | Backend API + DB |
| **BR-02** | A deactivated user (`is_active = false`) cannot log in or refresh sessions; existing refresh tokens are revoked immediately. | Backend Auth Middleware |
| **BR-03** | Applications can only be submitted to jobs with `status = 'PUBLISHED'` and `application_deadline IS NULL OR application_deadline >= CURRENT_DATE`. | Backend Service (Transaction) |
| **BR-04** | A candidate may submit **at most one** application per job opening (`UNIQUE (job_id, candidate_id)`). | DB Constraint + API `409` |
| **BR-05** | Resume uploads must be `PDF` or `DOCX`, `≤ 5 MB`, validated by extension, MIME header, and file magic bytes (`%PDF` / `PK\x03\x04`). | Backend Upload Middleware |
| **BR-06** | Each submitted application stores an **immutable snapshot reference** (`resume_id`) to the uploaded resume used at submission time (`DEC-03`). | DB Foreign Key + Service |
| **BR-07** | Internal recruiter notes and interviewer feedback/ratings are **never** serialized into `APPLICANT` API responses. | Role-Scoped Response DTOs |
| **BR-08** | Hiring Managers can access only jobs where `jobs.hiring_manager_id = current_user.id` and related applications/resumes/interviews (`DEC-05`). | Backend Scope Guard |
| **BR-09** | Every application stage transition must create an immutable `application_stage_history` row inside the **same DB transaction**. | Backend Transaction |
| **BR-10** | Rejecting an application (`REJECTED`) requires an internal `rejection_reason_code` (`DEC-04`). | Backend Validation |
| **BR-11** | All timestamps are persisted in UTC (`TIMESTAMPTZ`); interviews also persist an explicit IANA timezone (e.g., `Asia/Kolkata`, `UTC`). | DB Schema + API |
| **BR-12** | An interview conflict for the same `interviewer_id` produces a **soft warning** in the API response (non-blocking override per `DEC-07`). | Backend Service |

### 4.2 Job Lifecycle State Machine

```mermaid
stateDiagram-v2
    [*] --> DRAFT
    DRAFT --> PUBLISHED: Recruiter / Admin publishes
    PUBLISHED --> CLOSED: Recruiter / Admin closes (or deadline passed)
    CLOSED --> PUBLISHED: Admin / Recruiter reopens (with future deadline)
    DRAFT --> CLOSED: Cancelled before publish
```

### 4.3 Application Pipeline State Machine (`DEC-04` — Master Rules §3.E)

Exact 7 mandated stages: `APPLIED` → `UNDER_REVIEW` → `SHORTLISTED` → `INTERVIEW_SCHEDULED` → `INTERVIEW_COMPLETED` → `SELECTED` / `REJECTED`. *(Optional `WITHDRAWN` pending `DEC-12`.)*

```mermaid
stateDiagram-v2
    [*] --> APPLIED
    APPLIED --> UNDER_REVIEW
    UNDER_REVIEW --> SHORTLISTED
    SHORTLISTED --> INTERVIEW_SCHEDULED
    INTERVIEW_SCHEDULED --> INTERVIEW_COMPLETED
    INTERVIEW_COMPLETED --> INTERVIEW_SCHEDULED: Additional round
    INTERVIEW_COMPLETED --> SELECTED
    UNDER_REVIEW --> REJECTED
    SHORTLISTED --> REJECTED
    INTERVIEW_COMPLETED --> REJECTED
    SELECTED --> [*]
    REJECTED --> [*]
```

*Correction rule:* Admin/Recruiter backward stage corrections require a non-empty internal note and write to both `application_stage_history` and `audit_logs`.

## 5. Key End-to-End Sequence Flow (Apply → Schedule → Track)

```mermaid
sequenceDiagram
    actor A as Job Applicant
    actor R as HR / Recruiter
    actor HM as Hiring Manager
    participant API as Express API
    participant DB as PostgreSQL
    participant S3 as Private Storage

    A->>API: POST /resumes (multipart PDF/DOCX)
    API->>API: Validate ext, MIME, magic bytes, ≤5MB
    API->>S3: PutObject (UUID key, private)
    API->>DB: Insert resumes metadata
    API-->>A: 201 Created (resume_id)

    A->>API: POST /applications (job_id, resume_id)
    API->>DB: Tx: verify job open & unique, insert application + stage_history + notifications
    API-->>A: 201 Created (status: APPLIED)

    R->>API: PATCH /applications/:id/stage (SHORTLISTED)
    API->>DB: Tx: update stage + history + applicant notification
    R->>API: POST /interviews (app_id, interviewer, UTC time, tz, mode)
    API->>DB: Check conflicts (soft warn) + insert interview + update stage + notifications
    HM->>API: POST /interviews/:id/feedback (rating, recommendation, notes)
    API->>DB: Insert interview_feedback (internal only)
    A->>API: GET /applications/me
    API-->>A: Candidate-safe DTO (latest status + interview info, NO internal notes/feedback)
```

## 6. Requirements Traceability Matrix (Summary)

| Objective | Functional Requirements | Non-Functional Requirements | Success Criteria |
| :--- | :--- | :--- | :--- |
| **OBJ-01** Efficiency | `FR-JOB-01..04`, `FR-APP-01..07` | `NFR-USE-01..05` | `SC-MVP-01`, `SC-OPS-01` |
| **OBJ-02** Speed | `FR-APP-05`, `FR-INT-01..05` | `NFR-PERF-01..04` | `SC-MVP-06`, `SC-OPS-02..03` |
| **OBJ-03** Data Quality | `FR-CAND-01..04`, `FR-APP-02` | `NFR-REL-02`, `NFR-PERF-03` | `SC-MVP-02` |
| **OBJ-04** Security | `FR-AUTH-01..05`, `FR-RES-01..04` | `NFR-SEC-01..05`, `NFR-PRIV-01..05` | `SC-MVP-03..04`, `SC-OPS-06` |
| **OBJ-05** Candidate UX | `FR-JOB-03`, `FR-APP-06..07`, `FR-NOTIF-01..02` | `NFR-USE-01..05` | `SC-MVP-07`, `SC-OPS-04..05` |
| **OBJ-06** HR Ops | `FR-ADM-01..03`, `FR-RPT-01..04` | `NFR-PERF-01`, `NFR-REL-02` | `SC-MVP-05` |
| **OBJ-07** Auditability | `FR-APP-04`, `FR-ADM-03` | `NFR-SEC-05`, `NFR-REL-02` | `SC-MVP-05` |

## 7. Verification Strategy

All MVP requirements shall be verified prior to Gate 6 (Release) using unit tests, API integration tests (Supertest/Postman), an explicit 4-role RBAC negative test matrix, file-upload security tests, cross-viewport UI checks, and Product Owner UAT walkthroughs. Detailed strategy is documented in [docs/QUALITY_AND_SECURITY_STANDARDS.md](./docs/QUALITY_AND_SECURITY_STANDARDS.md).
