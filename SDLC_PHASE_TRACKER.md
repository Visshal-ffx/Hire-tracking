# HireTrack – SDLC Phase Tracker

| Document Control | Details |
| :--- | :--- |
| **Project** | HireTrack – Recruitment and Applicant Tracking System |
| **Last Updated** | 2026-12-23 |
| **Current Active Gate** | Gate 2: Pre-Development Baseline Review & Environment Readiness |

## SDLC Phase Overview

| Phase | Name | Brief Days | Status | Entry Gate | Exit Gate / Evidence |
| :---: | :--- | :---: | :---: | :--- | :--- |
| **0** | Project Foundation Audit | Day 1 | **Complete** | Source brief present | Audit report delivered; gaps & missing tools identified |
| **1** | Planning & Requirements | Days 1–2 | **In Review** | Phase 0 complete | `PROJECT_OBJECTIVES.md`, `PROJECT_CHARTER.md`, `SRS.md`, `FUNCTIONAL_REQUIREMENTS.md`, `NON_FUNCTIONAL_REQUIREMENTS.md`, `RISK_REGISTER.md`, `RACI_MATRIX.md`, `WBS` — *awaiting PO sign-off* |
| **2** | Architecture, DB, API & UI/UX Design | Days 2–4 | **In Review** | Phase 1 draft ready | `ARCHITECTURE.md`, `DATABASE_SCHEMA.md`, `API_SPECIFICATION.md`, `docs/UI_UX_DESIGN_SYSTEM.md`, `docs/QUALITY_AND_SECURITY_STANDARDS.md` — *Figma sync optional* |
| **3** | Repo, Toolchain & CI Setup | Days 3–4 | **Partial / Blocked** | Phase 2 baseline ready | Skeleton/hygiene files ready; **blocked on local CLI installs & GitHub auth** |
| **4** | Database Development (setup, schema, PK/FK, constraints, seed) | Day 5 | **Partial / Blocked** | Phase 3 toolchain ready | Prisma schema, SQL migration/rollback, seed, DB config, test script & docs authored; **live execution blocked on missing `node`/`psql`/`docker`** |
| **5** | Frontend Development (candidate portal, recruiter dashboard, jobs, apps UI) | Days 6–7 | **Partial / Blocked** | Phase 4 started | Candidate Portal (`frontend/` + Express APIs) authored; **Recruiter/HM/Admin UI & live runtime build/tests pending** |
| **6** | Backend & Integration (auth, jobs, candidates, apps, resumes, FE/BE wiring) | Days 8–10 | **Not Started** | Phase 4–5 ready | Full E2E 7-stage pipeline & interview workflow integrated |
| **7** | Testing (functional, RBAC security, responsive, bug fixing) | Days 11–12 | **Not Started** | Phase 6 complete | Test matrix, RBAC/upload verification, UAT sign-off |
| **8** | Deployment (prod config, AWS/approved hosting, DB config, live URL) | Day 13 | **Not Started** | Phase 7 (`0` Crit/High bugs) | Live demo URL, HTTPS, DB backups, smoke test pass |
| **9** | Documentation & Submission (docs, test report, README, slides, live demo) | Days 14–15 | **Not Started** | Phase 8 complete | All 15 Master Rule submission deliverables complete |

## Gate Transition History

| Date | From → To | Decision / Notes | Recorded By |
| :--- | :--- | :--- | :--- |
| 2026-12-23 | Initiation → Phase 0 Complete | Foundation audit completed; no existing code or local dev CLI tools found | Principal Architect / TPM |
| 2026-12-23 | Phase 0 → Phase 1/2/3 (Draft Complete) | Pre-development documentation, architecture, DB, API, UI/UX, quality standards, Odoo blueprint, and repo skeleton created. Coding intentionally deferred. | Principal Architect / TPM |
| 2026-12-23 | Master Rules Alignment | Saved `HIRETRACK_MASTER_RULES.md`; reconciled 7-stage pipeline (`SELECTED`/`REJECTED`), Recruiter/Candidate dashboard KPIs, and Day 5–15 execution order. | Principal Architect / TPM |
| 2026-12-23 | Task 02 (Day 2) Deliverables Ready | Generated `HireTrack_SRS_V1.0.md` + 5 companion Task 02 specs (roles, FR, NFR, workflow/use cases, DB requirements). Pending review, `DEC-*` sign-off, and Git commit. | BA / SRE / Backend Architect |
| 2026-12-23 | Task 03 (Days 3–4) Specs & Prototype Ready | Created 8 `docs/ui-ux/*.md` docs + clickable responsive HTML/CSS/JS prototype (`prototype/`). Native Figma file & GitHub commit remain **Blocked** on external auth. | Principal UI/UX / Product Designer |
| 2026-12-23 | Task 04 (Day 4) DB, API & AI Plan Complete | Created `docs/database/` (36 tables, 3NF), `docs/api/` (10 docs + OpenAPI 3.1), `docs/ai/` (xAI Grok runtime spec). Zero code/migrations executed. | Principal DB / API Architect |

> **Rule:** Move a phase to `Complete` only after its exit deliverables are verified AND required stakeholder sign-offs are recorded.
