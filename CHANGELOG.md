# HireTrack – Project Changelog

All notable changes to documentation, governance, architecture, and (later) application code are recorded chronologically in this file. Format based on [Keep a Changelog](https://keepachangelog.com/).

## [Unreleased] — Pre-Development Phase (No Application Code Yet)

### Added
- **2026-12-23 — Toolchain Verification, Build Check & GitHub Repository Sync:**
  - Verified `node v26.15.1`, `git 2.56.1.windows.2`, `PostgreSQL 16.16` service running (`postgresql-x64-16`), and Docker Desktop installed.
  - Verified `backend/` (`npm.cmd install`, `prisma validate`, `prisma generate v5.22.0`, `14/14` `node --check`) and `frontend/` (`npm.cmd install`, `tsc --noEmit` 0 errors, `vite build` 2.04s).
  - Connected `origin` to `https://github.com/Visshal-ffx/Hire-tracking.git`, merged `origin/main` preserving `CNAME` (`auraa.xyz`), pushed `125` files with zero `.env` secrets committed (`0f2c6b4`).
  - Updated `TASK_TRACKER.md` and `PROJECT_STATUS.md` as end-of-session handoff snapshot.
- **2026-12-23 — GitHub Pages Landing Page (`index.html`, `site.css`, `.nojekyll`):**
  - Replaced plain `README.md` Jekyll rendering on `visshal-ffx.github.io/Hire-tracking/` with a responsive HTML5 + CSS3 HireTrack landing page matching the design system and linking directly to `./prototype/index.html`.
- **2026-12-23 — Task 06 (Candidate Portal Development — Full-Stack Code Authored; Live Runtime Blocked):**
  - Added Express REST API layer under `backend/src/` (`env.js`, `storage.js`, `auth.js`, `errorHandler.js`, `app.js`, `server.js`, and routes `auth`, `candidate`, `job`, `resume`, `application`). Updated `backend/package.json` & `backend/.env.example`.
  - Added React 18 + Vite + TypeScript + Tailwind CSS Candidate Portal under `frontend/` (7 pages, `AuthContext`, XHR upload-progress API client, `AppLayout`, `ProtectedRoute`, `StatusBadge`, `States`, responsive mobile/tablet/desktop).
  - Added [docs/candidate-portal.md](./docs/candidate-portal.md) documenting routes, API integrations, workflows, and Phase 1B schema gaps (`photo`, `certifications`, `saved_jobs`, `cover_note`).
- **2026-12-23 — Task 05 (Database Implementation — Source Files Ready; Live Execution Blocked):**
  - Added `backend/package.json`, `backend/.env.example`, `backend/prisma/schema.prisma` (7 core tables, UUID PKs, 9 FK relationships, 7 SRS pipeline stages), `migration_lock.toml`, `migration.sql`, and `down.sql`.
  - Added `backend/src/config/database.js`, idempotent synthetic `backend/prisma/seed.js` (zero hardcoded real passwords), `backend/src/scripts/verify-database.js` (11-check DB test suite), and `infra/docker/docker-compose.yml`.
  - Added `docs/database-schema.md`, `docs/database-relationships.md`, `docs/database-setup.md`, and updated `README.md`. Fixed `36 → 37` table count label in `docs/database/DATABASE_SCHEMA.md`.
- **2026-12-23 — Task 04 (Database, REST API, OpenAPI 3.1 & xAI Grok AI Planning):**
  - Added 6 normalized 3NF PostgreSQL planning docs under `docs/database/` (`ER_DIAGRAM.md`, `DATABASE_SCHEMA.md`, `DATABASE_RELATIONSHIPS.md`, `DATABASE_CONSTRAINTS.md`, `DATABASE_INDEXING.md`, `MIGRATION_PLAN.md`) — 36 tables.
  - Added 10 REST API docs + `openapi.yaml` (OpenAPI 3.1.0) under `docs/api/` covering Auth, Users, Candidates, Jobs, Applications, Resumes, Interviews, Recruiter Notes, Health, and planned AI endpoints.
  - Added `docs/ai/GROK_API_INTEGRATION.md` & `docs/ai/AI_FEATURE_REQUIREMENTS.md` grounded in official `docs.x.ai` documentation (`https://api.x.ai/v1/responses`, configurable `XAI_MODEL=grok-4.7`).
  - Updated `.env.example` with safe Grok placeholders (`AI_FEATURES_ENABLED=false`, `XAI_API_KEY`). Added `DEC-15` & `DEC-16` to `DECISION_LOG.md`.
- **2026-12-23 — Task 03 (Website Wireframe & Interface Design — Docs + Prototype Alternative):**
  - Added 8 handoff specifications under `docs/ui-ux/` (`design-system.md`, `candidate-interface.md`, `recruiter-interface.md`, `user-flows.md`, `responsive-guidelines.md`, `component-specifications.md`, `design-review.md`, `developer-handoff.md`).
  - Added temporary self-contained clickable prototype (`prototype/index.html`, `prototype/styles.css`, `prototype/app.js`) covering all 9 Candidate/Recruiter screens, exact 7 SRS pipeline stages, responsive `1440/1280/768/375` preview switcher, and Loading/Empty/Error/Default state simulator. *(Figma integration not connected; native Figma links pending authorization.)*
- **2026-12-23 — Antigravity-Central Project Management Transition:**
  - Added [TASK_TRACKER.md](./TASK_TRACKER.md) (complete task/subtask register replacing Odoo).
  - Added [PROJECT_ROADMAP.md](./PROJECT_ROADMAP.md) (15-day roadmap with milestones `M0`–`M8` and critical path).
  - Added `CHANGELOG.md` (this file).
- **2026-12-23 — Task 02 (Day 2) Requirement Gathering & SRS V1.0 Package:**
  - Added [HireTrack_SRS_V1.0.md](./HireTrack_SRS_V1.0.md) (master IEEE-aligned SRS V1.0, traceability matrix, assumptions/missing info, sign-off table).
  - Added [HireTrack_User_Roles.md](./HireTrack_User_Roles.md) (4 roles, granular RBAC matrix, field-level DTO visibility).
  - Added [HireTrack_Functional_Requirements.md](./HireTrack_Functional_Requirements.md) (48 unique `FR-*` IDs with testable acceptance criteria).
  - Added [HireTrack_Non_Functional_Requirements.md](./HireTrack_Non_Functional_Requirements.md) (32 unique `NFR-*` IDs with MVP vs. Production gates).
  - Added [HireTrack_Recruitment_Workflow.md](./HireTrack_Recruitment_Workflow.md) (7-stage pipeline diagram, rejection taxonomy, `UC-01`–`UC-12`).
  - Added [HireTrack_Database_Requirements.md](./HireTrack_Database_Requirements.md) (13 entities, integrity constraints, ACID tx rules, indexes, backup/privacy rules).
- **2026-12-23 — Master Project Development Rules:**
  - Added [HIRETRACK_MASTER_RULES.md](./HIRETRACK_MASTER_RULES.md) capturing Big Bucks Innovation mandatory stack, 7-stage pipeline, dashboard KPIs, security/testing rules, 15-day schedule, and 15 final deliverables.
- **2026-12-23 — Pre-Development Technical Foundation:**
  - Added `PROJECT_CHARTER.md`, `RACI_MATRIX.md`, `RISK_REGISTER.md`, `WORK_BREAKDOWN_STRUCTURE.md`, `DECISION_LOG.md`, `DEFINITION_OF_READY.md`, `PROJECT_STATUS.md`, `SDLC_PHASE_TRACKER.md`.
  - Added `SRS.md`, `FUNCTIONAL_REQUIREMENTS.md`, `NON_FUNCTIONAL_REQUIREMENTS.md`, `ARCHITECTURE.md`, `DATABASE_SCHEMA.md`, `API_SPECIFICATION.md`.
  - Added `docs/UI_UX_DESIGN_SYSTEM.md`, `docs/QUALITY_AND_SECURITY_STANDARDS.md`, `docs/PRE_DEVELOPMENT_COMPLETION_REPORT.md`.
  - Added repository foundation hygiene: `README.md`, `.gitignore`, `.env.example`, `.github/PULL_REQUEST_TEMPLATE.md`, and empty placeholder dirs (`frontend/`, `backend/`, `database/migrations/`, `database/seeds/`, `tests/`, `infra/docker/`).
- **2026-12-23 — Initial Objectives Baseline:**
  - Added `PROJECT_OBJECTIVES.md` (v1.0 draft derived from `Wrk/Big_Bucks_Innovation_Web_Development_Project.pdf`).

### Changed
- **2026-12-23:** Replaced earlier draft `OFFERED`/`HIRED` stages with the exact mandated 7-stage workflow (`Applied → Under Review → Shortlisted → Interview Scheduled → Interview Completed → Selected / Rejected`) across active specs (`DEC-04`).
- **2026-12-23:** Aligned Recruiter Dashboard metrics (all 9 KPIs including `Selected`, `Rejected`, and 7-stage stats) and 15-day execution schedule (`Day 5` DB, `Days 6–7` FE, `Days 8–10` BE/Integration).
- **2026-12-23:** Updated governance rule to **prohibit Odoo** and manage all project planning/tracking exclusively inside Antigravity repository docs (`TASK_TRACKER.md`, `PROJECT_ROADMAP.md`, `PROJECT_STATUS.md`, `CHANGELOG.md`).

### Deprecated
- **2026-12-23:** Deprecated [docs/ODOO_PROJECT_PLAN.md](./docs/ODOO_PROJECT_PLAN.md) — superseded by [TASK_TRACKER.md](./TASK_TRACKER.md) and [PROJECT_ROADMAP.md](./PROJECT_ROADMAP.md). Do not use Odoo.
