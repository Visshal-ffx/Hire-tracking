# HireTrack – Work Breakdown Structure (WBS)

| Document Control | Details |
| :--- | :--- |
| **Document ID** | `HT-WBS-001` |
| **Version** | `1.0` |
| **Status** | Baseline Draft (Pre-Sprint 1) |
| **Date** | 2026-12-23 |
| **Alignment** | 15-Day Sprint Brief (`Big_Bucks_Innovation_Web_Development_Project.pdf`, Page 2) |
| **Related Docs** | [PROJECT_CHARTER.md](./PROJECT_CHARTER.md) · [TASK_TRACKER.md](./TASK_TRACKER.md) · [PROJECT_ROADMAP.md](./PROJECT_ROADMAP.md) |

## Level-1 Summary

| WBS Code | Workstream / Phase | Target Days | Primary Owner | Exit Deliverable |
| :--- | :--- | :---: | :--- | :--- |
| **1.0** | Project Initiation & Requirements | 1–2 | TPM / PO | Charter, Objectives, SRS, FR/NFR, Decision Log |
| **2.0** | Architecture, Design & UI/UX Foundation | 2–4 | ARCH / UIUX | Architecture, DB Schema/ERD, API Spec, Design System & Wireframes |
| **3.0** | Repository, Environment & Tooling Setup | 3–4 | ARCH / BE | Git repo, local toolchain, Docker/Postgres setup, hygiene & CI skeleton |
| **4.0** | Database (Day 5), Frontend (Days 6–7) & Backend/Integration (Days 8–10) | 5–10 | FE / BE | Working frontend + backend across all MVP modules & 7-stage pipeline |
| **5.0** | Integration, Security QA & UAT | 11–12 | QA / ARCH | Test report, RBAC & upload verification, resolved defects |
| **6.0** | Deployment, Seeding & Handover | 13–15 | ARCH / TPM | Deployed URL, synthetic seed data, README, final presentation |

## Detailed Work Breakdown (Level 2 & Level 3)

### 1.0 Project Initiation & Requirements (M0–M1)
- **1.1** Foundation Audit (workspace, docs, local tools, SDLC status) — *Complete*
- **1.2** Finalize `PROJECT_OBJECTIVES.md` and `PROJECT_CHARTER.md` — *Draft complete; pending sign-off*
- **1.3** Author `SRS.md`, `FUNCTIONAL_REQUIREMENTS.md`, `NON_FUNCTIONAL_REQUIREMENTS.md` — *In progress*
- **1.4** Establish `RISK_REGISTER.md`, `RACI_MATRIX.md`, `DECISION_LOG.md`, `DEFINITION_OF_READY.md` — *In progress*
- **1.5** Sponsor review & closure of blocking `DEC-01`–`DEC-05`, `DEC-08`, `DEC-11` — *Pending PO input*

### 2.0 Architecture, Design & UI/UX Foundation (M1)
- **2.1** System Architecture & Security Design (`ARCHITECTURE.md`, `QUALITY_AND_SECURITY_STANDARDS.md`)
- **2.2** Database Modeling & ER Diagram (`DATABASE_SCHEMA.md`, constraints, indexes, soft-delete plan)
- **2.3** REST API Contract (`API_SPECIFICATION.md` — auth, endpoints, DTOs, errors, pagination)
- **2.4** UI/UX Foundation (`docs/UI_UX_DESIGN_SYSTEM.md` — tokens, components, sitemap, 4-role wireframes)
- **2.5** Sync wireframes to Figma (conditional on Figma authorization)

### 3.0 Repository, Environment & Tooling Setup (M2)
- **3.1** Install local prerequisites: `Git`, `Node.js 20 LTS`, `PostgreSQL 16` or `Docker Desktop`
- **3.2** Create/connect GitHub repository; push pre-development docs baseline
- **3.3** Configure branch strategy (`main`, `develop`, `feature/*`) & PR protection rules
- **3.4** Verify `.gitignore`, `.env.example`, `README.md`, folder skeleton, `.github/PULL_REQUEST_TEMPLATE.md`
- **3.5** Maintain central task board in `TASK_TRACKER.md` & `PROJECT_ROADMAP.md` *(Odoo retired)*
- **3.6** Prepare Docker Compose blueprint (`postgres` + `minio`) & Postman workspace (once connected)

### 4.0 Core Platform Development — Sprint 1 & 2 (M3–M4) *(Not Started)*
- **4.1** Project Scaffolding (Vite + React + TS frontend; Express + TS + Prisma/Knex/pg backend; health endpoint)
- **4.2** Database Migrations & Synthetic Seed Script (roles, admin user, departments, sample jobs/candidates)
- **4.3** Auth & RBAC Module (`register`, `login`, `logout`, `refresh`, `me`, role/ownership middleware, audit hook)
- **4.4** Job Management Module (Admin/Recruiter CRUD, lifecycle transitions, public listing/search/filter/detail)
- **4.5** Candidate Profile & Directory Module (applicant profile UI/API, recruiter search, internal notes)
- **4.6** Resume Management Module (upload validation, private S3/MinIO storage, signed download endpoint)
- **4.7** Application Tracking Module (apply flow, duplicate guard, stage state-machine, history, Kanban/table, status tracker)
- **4.8** Interview Scheduling Module (schedule/reschedule/cancel, conflict check, timezone handling, HM feedback)
- **4.9** Notifications Module (in-app feed, unread count, mark-read, pluggable email adapter interface)
- **4.10** Admin Dashboard & Master Data Module (system KPIs, user/role CRUD, departments/locations, read-only audit logs)
- **4.11** Reports & Analytics Module (stage funnel, job counts, filters, CSV export)

### 5.0 Integration, Security QA & UAT (M5) *(Not Started)*
- **5.1** Unit & integration tests (validation, state machine, duplicate checks, pagination)
- **5.2** Negative RBAC & ownership matrix test across all 4 roles
- **5.3** File-upload security test suite (extension spoofing, MIME mismatch, oversize, unauthorized download)
- **5.4** Cross-viewport responsive UI & loading/empty/error/success state audit
- **5.5** Smoke performance check (`p95 ≤ 500 ms` standard APIs; `≤ 2 s` reports)
- **5.6** Defect triage, fixes & UAT sign-off with Product Owner

### 6.0 Deployment, Seeding & Handover (M6–M7) *(Not Started)*
- **6.1** Provision approved hosting & private storage (`DEC-10`; zero unapproved spend)
- **6.2** Activate GitHub Actions CI/CD workflow (lint, typecheck, test, build)
- **6.3** Configure env vars, HTTPS, automated DB backup, and production smoke test
- **6.4** Seed realistic synthetic demonstration dataset
- **6.5** Finalize test report, Postman collection export, API docs, README, and demo presentation
- **6.6** Project Manager closeout & Sprint Retrospective

## Dependency Chain (Critical Path)

```text
1.1 Audit → 1.2–1.4 Docs Baseline → 1.5 Decision Freeze (M1)
  → 3.1 Toolchain + 3.2 Repo (M2)
  → 4.1 Scaffold → 4.2 DB Migrations → 4.3 Auth/RBAC
  → 4.4 Jobs → 4.5–4.6 Profiles & Resumes → 4.7 Applications (M3/M4)
  → 4.8 Interviews + 4.9 Notifications + 4.10–4.11 Admin & Reports (M4)
  → 5.1–5.6 QA/Security/UAT (M5)
  → 6.1–6.3 Deployment (M6) → 6.4–6.6 Handover (M7)
```

*Note: UI/UX wireframes (`2.4`) and frontend shell components (`4.1`) can run in parallel with backend schema/API setup once `M1` is approved.*
