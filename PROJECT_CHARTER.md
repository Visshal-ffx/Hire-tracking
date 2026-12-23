# HireTrack – Project Charter

| Document Control | Details |
| :--- | :--- |
| **Project Name** | HireTrack – Recruitment and Applicant Tracking System (ATS) |
| **Document ID** | `HT-CHARTER-001` |
| **Version** | `1.0` |
| **Status** | Baseline Draft — Pending Sponsor Approval |
| **Date** | 2026-12-23 |
| **Source Brief** | `Wrk/Big_Bucks_Innovation_Web_Development_Project.pdf` (Pages 1–2, Page 11 – Project 09) |
| **Related Baseline** | [PROJECT_OBJECTIVES.md](./PROJECT_OBJECTIVES.md) |

---

## 1. Purpose and Authority

This Project Charter formally authorizes the pre-development foundation and planned delivery of **HireTrack**, a web-based Recruitment and Applicant Tracking System. Objectives, problem background, user roles, and measurable success indicators are maintained in [PROJECT_OBJECTIVES.md](./PROJECT_OBJECTIVES.md) and are referenced here without duplication.

This charter establishes governance, high-level scope boundaries, delivery cadence, key milestones, budget posture, and approval authority prior to **Development Sprint 1**.

## 2. Executive Summary

Organizations relying on fragmented emails, job portals, folders, and spreadsheets lose pipeline visibility, risk duplicate candidate records, delay interview coordination, and expose sensitive resume files. **HireTrack** replaces those ad-hoc workflows with a single, secure, role-based web platform supporting **System Administrators**, **HR / Recruiters**, **Hiring Managers**, and **Job Applicants** across nine functional modules.

## 3. High-Level Project Scope

- **In Scope (MVP / Release 1.0):** Auth & RBAC, Job Management, Candidate Profiles & Directory, Secure Resume Upload/Download (`PDF`/`DOCX`), Application Pipeline Tracking, Interview Scheduling & Feedback, In-App Notifications *(email conditional on provider approval)*, Admin Dashboard & Audit Logs, Basic Reports & CSV Export, Responsive UI, Documentation, and Automated/Manual QA. See [PROJECT_OBJECTIVES.md §8.1](./PROJECT_OBJECTIVES.md#81-in-scope--mvp-phase-1) and [SRS.md](./SRS.md).
- **Deferred (Phase 2+):** Resume parsing/OCR, antivirus scanning pipeline, calendar sync, job-board syndication, SSO/MFA, bulk actions, offer e-signature, SMS/WhatsApp alerts, advanced analytics, multi-tenancy.
- **Explicitly Excluded:** Payroll, employee onboarding/HRIS, native mobile apps, built-in video conferencing engine, BGV execution, billing/invoicing.

## 4. Target Delivery Schedule & Milestones

Aligned to the **15-day development sprint structure** from the source project brief (`Pages 1–2`):

| Milestone ID | Milestone Name | Target Day | Exit Criteria |
| :--- | :--- | :---: | :--- |
| **M0** | Project Foundation & Audit Complete | Day 1 | Existing workspace, docs, and tools audited; gaps documented |
| **M1** | Pre-Development Baseline & DoR Sign-Off | Day 2–4 | Charter, SRS, FR/NFR, Architecture, DB Schema, API Spec, UI/UX system, WBS, Risk Register, and critical `DEC-*` approved |
| **M2** | Repository & Environment Ready | Day 4 | Git repo initialized, local dev toolchain (`Git`, `Node`, `PostgreSQL`/`Docker`) verified, CI skeleton configured |
| **M3** | Core CRUD & Auth Complete | Day 7 | Auth/RBAC, Jobs, Candidate Profiles, Resume Upload APIs & core screens working |
| **M4** | End-to-End Workflows Integrated | Day 10 | Pipeline tracking, interviews, feedback, notifications, admin & reports integrated |
| **M5** | QA, Security Verification & UAT Pass | Day 12 | Test matrix executed; `0` Critical/High RBAC or file-upload defects |
| **M6** | Staging/Demo Deployment | Day 13 | Deployed URL operational with synthetic seed data and env verification |
| **M7** | Final Handoff & Presentation | Day 15 | README, API docs, test report, demo script, and presentation delivered |

## 5. Team Structure & Roles

Per the source brief, execution assumes a **3–5 member project team** (individual names to be assigned prior to Sprint 1; see [RACI_MATRIX.md](./RACI_MATRIX.md)):

| Role | Core Focus |
| :--- | :--- |
| **Project Sponsor / Product Owner** | Approves scope, priorities, and milestone exits; resolves business decisions |
| **Technical Project Manager (TPM)** | Tracks schedule, WBS, `TASK_TRACKER.md`, `PROJECT_ROADMAP.md`, risks, blockers, and DoR/DoD compliance |
| **Principal Software Architect / Tech Lead** | Owns architecture, schema, API contracts, security standards, and PR reviews |
| **Frontend Engineer(s)** | Implements React + TypeScript UI, design system, responsive layouts, state handling |
| **Backend Engineer(s)** | Implements Express REST APIs, PostgreSQL schema/migrations, RBAC, storage integration |
| **QA / Test Lead** | Owns test strategy, RBAC/negative security matrix, API Postman tests, UAT sign-off |

## 6. Budget & Resource Constraints

- **Target Cost Posture:** **$0 / Free-Tier Only** during pre-development and local MVP build (open-source stack: React, Vite, Express, PostgreSQL, Docker, MinIO, GitHub Free).
- **Zero Unapproved Spend:** No paid cloud instances, managed databases, SMS/email plans, or paid plugins may be provisioned without explicit Sponsor approval (`DEC-10`, `DEC-06`).
- **Synthetic Data Mandate:** All dev, test, QA, and demo environments must use synthetic candidate data only.

## 7. Key Assumptions, Constraints & Risks

- **Assumptions & Open Decisions:** Tracked centrally in [DECISION_LOG.md](./DECISION_LOG.md) and [PROJECT_OBJECTIVES.md §11](./PROJECT_OBJECTIVES.md#11-assumptions-and-unresolved-decisions).
- **Risks & Mitigations:** Tracked centrally in [RISK_REGISTER.md](./RISK_REGISTER.md).
- **Primary Constraints:** 15-day delivery window, 3–5 person team, missing local CLI toolchain (must be installed before Sprint 1), no external tool integrations yet authorized.

## 8. Change Control & Governance

Any change to MVP scope, database schema, security controls, or milestone dates after **M1 (Baseline Freeze)** requires:
1. A written change note referencing impacted `FR-*` / `NFR-*` / `DEC-*` IDs.
2. Impact assessment by Tech Lead (effort, risk, schema/API churn).
3. Written approval from Project Sponsor / TPM, recorded in [DECISION_LOG.md](./DECISION_LOG.md).

## 9. Charter Approval

| Role | Name | Signature / Approval | Date |
| :--- | :--- | :--- | :--- |
| Project Sponsor / Product Owner | *Pending Assignment* | _____________________ | YYYY-MM-DD |
| Technical Project Manager | *Pending Assignment* | _____________________ | YYYY-MM-DD |
| Principal Software Architect | *Pending Assignment* | _____________________ | YYYY-MM-DD |
