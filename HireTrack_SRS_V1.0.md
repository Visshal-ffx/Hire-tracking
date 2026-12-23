# HireTrack – Software Requirements Specification (SRS V1.0)

| Document Control | Details |
| :--- | :--- |
| **Project Name** | HireTrack – Recruitment and Applicant Tracking System |
| **Client / Program** | Big Bucks Innovation Private Limited |
| **Document ID** | `HT-SRS-MASTER-V1.0` |
| **Task** | **Task 02: Requirement Gathering and SRS Preparation (Day 2)** |
| **Version** | `1.0` — Draft for Review & Sign-Off |
| **Prepared Date** | 2026-12-23 |
| **Status** | Ready for Stakeholder Review *(Pending Decision Approvals & Git Commit)* |
| **Primary Source** | [Big_Bucks_Innovation_Web_Development_Project.pdf](./Wrk/Big_Bucks_Innovation_Web_Development_Project.pdf) (Pages 1–2, Page 11 – Project 09) |
| **Governing Rules** | [HIRETRACK_MASTER_RULES.md](./HIRETRACK_MASTER_RULES.md) · [PROJECT_OBJECTIVES.md](./PROJECT_OBJECTIVES.md) |

> **Important Status Notice:** This document is a **requirements specification only**. **No application source code has been written yet.** In addition, the local `.git` repository and `git` CLI are not yet initialized on the current workstation; therefore, GitHub version control sync remains pending setup.

---

## 1. Task 02 Deliverable Package

| # | Deliverable Document | Contents |
| :-: | :--- | :--- |
| 1 | **HireTrack_SRS_V1.0.md** *(this file)* | Master SRS, system scope, technical requirements, traceability, missing info, sign-off |
| 2 | [HireTrack_User_Roles.md](./HireTrack_User_Roles.md) | 4 roles, responsibilities, granular RBAC action matrix, field-level DTO visibility |
| 3 | [HireTrack_Functional_Requirements.md](./HireTrack_Functional_Requirements.md) | Unique `FR-*` catalogue (Modules A–I), priority, testable acceptance criteria |
| 4 | [HireTrack_Non_Functional_Requirements.md](./HireTrack_Non_Functional_Requirements.md) | Unique `NFR-*` catalogue (Security, Perf, Scale, Reliability, UX, Privacy, Maint.) |
| 5 | [HireTrack_Recruitment_Workflow.md](./HireTrack_Recruitment_Workflow.md) | Exact 7-stage pipeline diagram, transition rules, rejection taxonomy, `UC-01`–`UC-12` |
| 6 | [HireTrack_Database_Requirements.md](./HireTrack_Database_Requirements.md) | 13 entities, integrity constraints, ACID transactions, indexes, backup & retention rules |

*Supporting engineering references:* [ARCHITECTURE.md](./ARCHITECTURE.md) · [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) · [API_SPECIFICATION.md](./API_SPECIFICATION.md) · [DECISION_LOG.md](./DECISION_LOG.md) · [docs/UI_UX_DESIGN_SYSTEM.md](./docs/UI_UX_DESIGN_SYSTEM.md).

---

## 2. Introduction & Product Scope

### 2.1 Purpose
HireTrack centralizes recruitment operations for Big Bucks Innovation's Project 09 specification, replacing scattered job portal emails, folders, and spreadsheets with a secure, role-based Applicant Tracking System covering **job publishing**, **candidate profiles**, **secure resume upload**, **7-stage application tracking**, **interview scheduling**, **in-app notifications**, **role-specific dashboards**, **admin oversight**, and **CSV reporting**.

### 2.2 In-Scope (MVP V1.0) vs. Deferred
- **In Scope:** All 9 modules defined in [HireTrack_Functional_Requirements.md](./HireTrack_Functional_Requirements.md) (`FR-AUTH`, `FR-JOB`, `FR-CAND`, `FR-RES`, `FR-APP`, `FR-INT`, `FR-NOTIF`, `FR-ADM`, `FR-RPT`) supporting the 4 roles (`APPLICANT`, `RECRUITER`, `HIRING_MANAGER`, `ADMIN`) across desktop, laptop, tablet, and mobile viewports.
- **Deferred (Phase 2+):** Resume parsing/OCR, async ClamAV malware scanning *(mandatory before live external applicant launch)*, calendar sync (Google/Outlook), job-board syndication, SSO/MFA, bulk stage edits, SMS/WhatsApp alerts, multi-tenancy, advanced historical analytics.
- **Out of Scope:** Payroll, onboarding/HRIS, built-in video conferencing engine, BGV checks, billing, native mobile apps.

---

## 3. User Classes & Recruitment Workflow Summary

- **Four Roles** ([HireTrack_User_Roles.md](./HireTrack_User_Roles.md)):
  1. **Candidate (`APPLICANT`)** — Self-registers, manages profile, uploads resume, applies, tracks status & interviews.
  2. **Recruiter / HR (`RECRUITER`)** — Publishes/closes jobs, screens candidates, updates 7 stages, schedules interviews, views all 9 KPIs & exports CSV.
  3. **Hiring Manager (`HIRING_MANAGER`)** — Assigned jobs only; reviews candidates/resumes, submits internal interview feedback (`DEC-05`: recommend-only default).
  4. **Admin (`ADMIN`)** — Provisions internal users, manages roles/departments, views read-only audit logs, oversees system.
- **Mandated 7-Stage Pipeline** ([HireTrack_Recruitment_Workflow.md](./HireTrack_Recruitment_Workflow.md)):
  `Applied` → `Under Review` → `Shortlisted` → `Interview Scheduled` → `Interview Completed` → `Selected` / `Rejected` *(optional `WITHDRAWN` pending `DEC-12`)*.

---

## 4. Technical Requirements (Stack Baseline)

Aligned with [HIRETRACK_MASTER_RULES.md §2](./HIRETRACK_MASTER_RULES.md) and [ARCHITECTURE.md](./ARCHITECTURE.md):

| Layer | Mandated / Proposed Specification | Key Technical Requirements |
| :--- | :--- | :--- |
| **Frontend** | **React.js (Vite + TypeScript + Tailwind CSS)** *(proposed baseline; Next.js also allowed by brief pending final `DEC-01` sign-off)* | Reusable components; React Router v6; TanStack Query; Zod client hints; responsive across desktop/laptop/tablet/mobile; loading/empty/error/success states; zero secrets bundled. |
| **Backend** | **Node.js 20 LTS + Express.js + TypeScript** | Stateless modular REST API (`/api/v1/*`); Zod `.strip()` server validation; Helmet; strict CORS; rate limiting; Pino structured logs; central typed error handler. |
| **Database** | **PostgreSQL 16+** *(preferred per PDF & Master Rules)* | 13 relational tables; UUID v4 PKs; explicit FKs, `UNIQUE (job_id, candidate_profile_id)`, `CHECK`, `ENUM` constraints; UTC `TIMESTAMPTZ`; ACID transactions; versioned migrations. |
| **Auth & RBAC** | **JWT Access (`15m`) + Rotating Refresh Token (`7d`) in `HttpOnly`, `Secure`, `SameSite=Lax` cookies** | `bcrypt` cost `12`; DB-backed refresh revocation + token-family reuse detection; 4-layer defense-in-depth (Auth → Role → Record Scope → Role-Specific DTOs). |
| **File Storage** | **AWS S3 (private bucket)** in production; **MinIO** (S3-compatible Docker) in local dev | `PDF`/`DOCX`, `≤ 5 MB`, ext + MIME + magic-byte check, UUID object keys, `Block Public Access = ON`, short-lived pre-signed download URLs (`≤ 300 s`), `nosniff`, `attachment`. |
| **Deployment & Tooling** | AWS (or approved free-tier hosting per `DEC-10`), GitHub, Postman, Figma, Vitest/Jest + Supertest | Zero unapproved paid spend; reproducible setup via Docker Compose & `README.md`; CI/CD via GitHub Actions once repo connected. |

---

## 5. System Architecture Overview

```mermaid
flowchart TB
    Users["Candidate / Recruiter / Hiring Manager / Admin"] -->|HTTPS| FE["React + Vite + TS SPA"]
    FE -->|REST JSON + HttpOnly Cookies| API["Node.js 20 + Express API (/api/v1)"]
    API -->|Parameterized SQL + ACID Tx| DB[("PostgreSQL 16")]
    API -->|Pre-signed URLs / S3 SDK| S3[("Private AWS S3 / MinIO Bucket")]
    API -.->|Optional: EMAIL_ENABLED| Email["Transactional Email Adapter"]
```

---

## 6. Master Requirements Traceability Matrix

| Objective | Use Cases | Functional IDs | Non-Functional IDs | DB Entities | Verification Gate |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **OBJ-01** Efficiency | `UC-04`, `UC-07`, `UC-08` | `FR-JOB-01..04`, `FR-APP-01..06` | `NFR-USE-01..06` | `jobs`, `applications` | `SC-MVP-01` |
| **OBJ-02** Speed | `UC-08`, `UC-09`, `UC-10` | `FR-APP-05`, `FR-INT-01..05` | `NFR-PERF-01..05` | `interviews`, `interview_feedback` | `SC-MVP-06` |
| **OBJ-03** Data Quality | `UC-06`, `UC-07` | `FR-CAND-01..04`, `FR-APP-02` | `NFR-REL-02`, `DBR-C01..C08` | `candidate_profiles`, `applications` | `SC-MVP-02` |
| **OBJ-04** Security | `UC-01..03`, `UC-06`, `UC-12` | `FR-AUTH-01..05`, `FR-RES-01..04` | `NFR-SEC-01..05`, `NFR-PRIV-01..05` | `users`, `refresh_tokens`, `resumes` | `SC-MVP-03..04` |
| **OBJ-05** Candidate UX | `UC-05..07`, `UC-09` | `FR-JOB-03`, `FR-APP-06`, `FR-NOTIF-01..02` | `NFR-USE-01..06` | `notifications`, `applications` | `SC-MVP-07` |
| **OBJ-06** HR Ops | `UC-11`, `UC-12` | `FR-ADM-01..03`, `FR-RPT-01..04` | `NFR-PERF-02`, `NFR-REL-02` | `departments`, `jobs`, `applications` | `SC-MVP-05` |
| **OBJ-07** Auditability | `UC-03`, `UC-08`, `UC-12` | `FR-APP-04`, `FR-ADM-03` | `NFR-SEC-05`, `NFR-REL-02` | `application_stage_history`, `audit_logs` | `SC-MVP-05` |

---

## 7. Key Assumptions & Missing Information Requiring Confirmation

### 7.1 Documented Assumptions
- Single-tenant organization (`ASM-01`); English-only UI (`ASM-02`); UTC storage with explicit IANA timezone display (`BR-11`).
- Synthetic demonstration data only across dev, QA, and demo environments (`NFR-PRIV-05`, `ASM-04`).
- External video links (Zoom/Teams/Meet) pasted manually by Recruiters in MVP (`ASM-07`).
- Closing a job blocks **new** applications while allowing in-flight applications/interviews to complete cleanly.
- All active Recruiters share visibility across org jobs in MVP (no per-recruiter silo).

### 7.2 Missing Information / Open Decisions (No Silent Assumptions)
| ID | Missing Information / Open Decision | Current Proposed Default | Required By |
| :--- | :--- | :--- | :---: |
| **DEC-01** | Final Frontend Choice (`React + Vite` vs. `Next.js`) | `React 18+ (Vite + TS)` + Express + PostgreSQL | Before Day 5 |
| **DEC-02** | Malware/AV scanning timing (`ClamAV`) | Required **before live external applicant intake** | Pre-Prod |
| **DEC-05** | Hiring Manager direct stage edits vs. recommend-only | Recommend-only (Recruiter moves stages) | Before Day 5 |
| **DEC-06** | Approved transactional email provider credentials | In-app guaranteed; `EMAIL_ENABLED=false` | Day 8 |
| **DEC-09** | Legal jurisdiction & exact rejected-resume retention duration | Synthetic data only; policy needed pre-launch | Pre-Prod |
| **DEC-10** | AWS hosting account, free-tier eligibility & budget | Zero spend until approved | Day 13 |
| **DEC-12** | Optional `WITHDRAWN` applicant exit stage | Not in base 7 stages unless confirmed | Before Day 5 |
| **HR-TAX** | Final HR approval of rejection reason code taxonomy | See `HireTrack_Recruitment_Workflow.md §2.1` | Day 5 |
| **GIT-ENV** | Local `Git`, `Node 20`, `Docker`/`PostgreSQL`, and GitHub repo | **Missing — blocking Day 5 DB & version control** | Immediate |
| **TEAM** | Named individuals for PO / TPM / ARCH / FE / BE / QA | Pending in [RACI_MATRIX.md](./RACI_MATRIX.md) | Immediate |

---

## 8. SRS V1.0 Acceptance & Sign-Off Gate

Task 02 cannot be marked **Approved / Frozen** until stakeholders review all 6 deliverables above and sign off below (or log revisions in [DECISION_LOG.md](./DECISION_LOG.md)):

| Role | Name | Decision | Date |
| :--- | :--- | :--- | :--- |
| Product Owner / HR Stakeholder | *Pending Assignment* | `[ ] Approved  [ ] Revise` | YYYY-MM-DD |
| Technical Project Manager | *Pending Assignment* | `[ ] Approved  [ ] Revise` | YYYY-MM-DD |
| Principal Software Architect | *Pending Assignment* | `[ ] Approved  [ ] Revise` | YYYY-MM-DD |
| QA / Test Lead | *Pending Assignment* | `[ ] Approved  [ ] Revise` | YYYY-MM-DD |
