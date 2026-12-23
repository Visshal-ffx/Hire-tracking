# HireTrack – RACI Matrix

| Document Control | Details |
| :--- | :--- |
| **Document ID** | `HT-RACI-001` |
| **Version** | `1.0` |
| **Status** | Draft — Team Member Names Pending Assignment |
| **Date** | 2026-12-23 |
| **Related Docs** | [PROJECT_CHARTER.md](./PROJECT_CHARTER.md), [WORK_BREAKDOWN_STRUCTURE.md](./WORK_BREAKDOWN_STRUCTURE.md) |

## Legend

- **R — Responsible:** Performs the work to complete the deliverable.
- **A — Accountable:** Single final owner with approval/veto authority (exactly one `A` per row).
- **C — Consulted:** Provides domain input prior to completion (two-way communication).
- **I — Informed:** Updated on progress or decisions (one-way communication).

## Role Columns

- **PO:** Product Owner / Project Sponsor (HR & Business Stakeholder)
- **TPM:** Technical Project Manager
- **ARCH:** Principal Software Architect / Tech Lead
- **FE:** Frontend Engineer(s)
- **BE:** Backend Engineer(s)
- **QA:** QA / Test Lead
- **UIUX:** UI/UX Designer *(may be combined with FE in a 3–5 person team)*

## Responsibility Assignment Matrix

| ID | Activity / Deliverable | PO | TPM | ARCH | FE | BE | QA | UIUX |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **1.1** | Project Objectives & Charter Sign-Off | **A** | R | C | I | I | I | I |
| **1.2** | SRS, Functional & Non-Functional Specs | C | **A** | R | C | C | C | C |
| **1.3** | Open Decisions Closure (`DEC-01`–`DEC-12`) | **A** | R | C | I | I | C | I |
| **1.4** | Antigravity Task Tracking (`TASK_TRACKER.md`), WBS & Risk Tracking | I | **A/R** | C | I | I | I | I |
| **2.1** | System Architecture & Security Standards | I | I | **A/R** | C | C | C | I |
| **2.2** | PostgreSQL Schema & ER Diagram | I | I | **A** | I | R | C | I |
| **2.3** | REST API Specification & Auth/RBAC Contract | C | I | **A** | C | R | C | I |
| **2.4** | Design System, Sitemap & Responsive Wireframes | C | I | C | C | I | I | **A/R** |
| **3.1** | GitHub Repo, Branching, Hygiene & CI Blueprint | I | I | **A/R** | C | C | C | I |
| **3.2** | Dev/Test Environment Setup (Node, Docker, DB) | I | I | **A** | R | R | C | I |
| **3.3** | Tool Authorizations (GitHub, Figma, Postman, AWS) | **A** | R | C | I | I | I | I |
| **4.1** | Auth, RBAC Middleware & Admin User Mgmt | I | I | **A** | R | R | C | I |
| **4.2** | Job Management & Public Listing UI/API | C | I | **A** | R | R | C | C |
| **4.3** | Candidate Profiles & Secure Resume Storage | I | I | **A** | R | R | C | I |
| **4.4** | Application Pipeline & Stage History | C | I | **A** | R | R | C | C |
| **4.5** | Interview Scheduling & HM Feedback | C | I | **A** | R | R | C | C |
| **4.6** | Notifications, Admin Dashboard & Reports/CSV | C | I | **A** | R | R | C | C |
| **5.1** | Automated & Manual Testing (API, UI, RBAC) | I | I | C | C | C | **A/R** | I |
| **5.2** | Security / File-Upload Negative Verification | I | I | C | I | C | **A/R** | I |
| **5.3** | User Acceptance Testing (UAT) Sign-Off | **A** | R | C | I | I | R | I |
| **6.1** | Cloud Deployment, Backup Config & Env Audit | I | I | **A** | I | R | C | I |
| **6.2** | Synthetic Seed Data & Demo Walkthrough | C | **A** | C | R | R | C | I |
| **6.3** | README, API Docs, Test Report & Handoff | I | **A** | R | R | R | R | I |

## Team-Member Mapping (To Be Filled Before Sprint 1)

| Role Code | Assigned Individual | GitHub Handle | Backup Contact |
| :--- | :--- | :--- | :--- |
| PO | *Pending* | *Pending* | *Pending* |
| TPM | *Pending* | *Pending* | *Pending* |
| ARCH | *Pending* | *Pending* | *Pending* |
| FE | *Pending* | *Pending* | *Pending* |
| BE | *Pending* | *Pending* | *Pending* |
| QA | *Pending* | *Pending* | *Pending* |
| UIUX | *Pending* | *Pending* | *Pending* |

> **Governance Note:** No person may be marked `A` (Accountable) for approving their own code changes in production branches; PR reviews require peer or Tech Lead sign-off per [docs/QUALITY_AND_SECURITY_STANDARDS.md](./docs/QUALITY_AND_SECURITY_STANDARDS.md).
