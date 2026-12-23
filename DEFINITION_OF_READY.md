# HireTrack – Definition of Ready (DoR)

| Document Control | Details |
| :--- | :--- |
| **Document ID** | `HT-DOR-001` |
| **Version** | `1.0` |
| **Status** | Active Gate Checklist — Pre-Sprint 1 |
| **Date** | 2026-12-23 |
| **Rule** | **Development Sprint 1 MUST NOT begin until all Mandatory Gates are `Met` or formally waived by the Project Sponsor.** |

## Pre-Sprint 1 Readiness Checklist

Each criterion is weighted equally (`1` point per criterion; `20` total criteria = `100%`). Status values: `Met (1.0)` · `Partial (0.5)` · `Not Met (0.0)`.

### A. Governance & Requirements (6 Criteria)

| # | Criterion | Verification Evidence | Status | Score |
| :-: | :--- | :--- | :---: | :-: |
| 1 | Project Objectives documented with measurable goals & KPIs | `PROJECT_OBJECTIVES.md` created | Partial *(awaiting sign-off)* | `0.5` |
| 2 | Project Charter defines authority, milestones, team roles & budget rules | `PROJECT_CHARTER.md` created | Partial *(awaiting sign-off)* | `0.5` |
| 3 | SRS, Functional (`FR-*`) & Non-Functional (`NFR-*`) specs baselined | `SRS.md`, `FUNCTIONAL_REQUIREMENTS.md`, `NON_FUNCTIONAL_REQUIREMENTS.md` | Partial *(awaiting sign-off)* | `0.5` |
| 4 | Critical decisions (`DEC-01`–`DEC-05`, `DEC-08`, `DEC-11`) explicitly approved | `DECISION_LOG.md` (currently `Proposed Baseline`) | Not Met | `0.0` |
| 5 | Risk Register, RACI Matrix & WBS documented with owners | `RISK_REGISTER.md`, `RACI_MATRIX.md`, `WORK_BREAKDOWN_STRUCTURE.md` | Partial *(names pending)* | `0.5` |
| 6 | Legal/privacy rule acknowledged (synthetic data only for dev/demo) | `NFR-PRIV-05`, `ASM-04`, `DEC-09` recorded | Met | `1.0` |

### B. Technical Architecture & Design (5 Criteria)

| # | Criterion | Verification Evidence | Status | Score |
| :-: | :--- | :--- | :---: | :-: |
| 7 | System architecture finalized (Frontend, Backend, DB, Auth, Storage) | `ARCHITECTURE.md` | Met *(technical baseline)* | `1.0` |
| 8 | PostgreSQL relational schema, constraints, indexes & ER diagram complete | `DATABASE_SCHEMA.md` | Met | `1.0` |
| 9 | REST API endpoints, auth/RBAC matrix, DTOs & error contract specified | `API_SPECIFICATION.md` | Met | `1.0` |
| 10 | Design system, sitemap & responsive wireframes for all 4 roles complete | `docs/UI_UX_DESIGN_SYSTEM.md` *(Figma sync pending)* | Partial *(no Figma yet)* | `0.5` |
| 11 | Security, validation, secret mgmt, testing & PR standards documented | `docs/QUALITY_AND_SECURITY_STANDARDS.md` | Met | `1.0` |

### C. Repository & Tooling Readiness (5 Criteria)

| # | Criterion | Verification Evidence | Status | Score |
| :-: | :--- | :--- | :---: | :-: |
| 12 | Folder structure, `.gitignore`, `.env.example`, `README.md`, PR template created | Workspace verified | Met | `1.0` |
| 13 | Local dev toolchain installed & verified (`Git`, `Node 20`, `PostgreSQL`/`Docker`) | Local CLI audit (`NOT FOUND`) | Not Met | `0.0` |
| 14 | Git repository initialized, connected to GitHub & branch protections enabled | No `.git` / no GitHub auth | Not Met | `0.0` |
| 15 | CI/CD pipeline workflow active in GitHub Actions | Blueprint documented only | Not Met | `0.0` |
| 16 | Postman workspace / collection synced & executable | API spec ready; no Postman auth | Not Met | `0.0` |

### D. Project Management & Quality Readiness (4 Criteria)

| # | Criterion | Verification Evidence | Status | Score |
| :-: | :--- | :--- | :---: | :-: |
| 17 | Central PM tracking in Antigravity repo (`TASK_TRACKER.md`, `PROJECT_ROADMAP.md`, `CHANGELOG.md`; no Odoo) | All 3 files created & populated; Odoo deprecated | Met | `1.0` |
| 18 | Team member names assigned in `RACI_MATRIX.md` & `TASK_TRACKER.md` | Currently `*Pending*` | Not Met | `0.0` |
| 19 | Master System Prompt verified & saved in workspace | [HIRETRACK_MASTER_RULES.md](./HIRETRACK_MASTER_RULES.md) saved & reconciled | Met | `1.0` |
| 20 | Pre-development completion report audited & reviewed | `docs/PRE_DEVELOPMENT_COMPLETION_REPORT.md` | Met | `1.0` |

## Current Readiness Score

- **Points Earned:** `11.5 / 20.0`
- **Overall Definition of Ready Completion:** **`57.5%`** *(Documentation & Architecture Track: ~`89%` complete; Tooling, Integrations & Approvals Track: ~`13%` complete)*

> **Note:** Individual **documentation completeness** is high, but Sprint 1 cannot formally start until **blocking environmental and governance items (#4, #13, #14, #18)** are resolved.

## Story-Level Definition of Ready (For Sprint 1+)

Before any individual backlog item enters an active sprint:
1. Linked to at least one `FR-*` or `NFR-*` ID.
2. Clear acceptance criteria (happy path + negative/RBAC edge case).
3. API contract & DB schema impact identified.
4. UI/UX wireframe or layout reference linked (if frontend-facing).
5. Dependencies resolved and no blocking `DEC-*` item open.
6. Sized to fit within 1–2 developer days (otherwise split).
