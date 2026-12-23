# HireTrack – Central Task Tracker

| Control | Details |
| :--- | :--- |
| **Document ID** | `HT-TASKS-001` |
| **Management Mode** | **Antigravity Repository-Only (No Odoo)** |
| **Last Updated** | 2026-12-23 |
| **Companion Docs** | [PROJECT_STATUS.md](./PROJECT_STATUS.md) · [PROJECT_ROADMAP.md](./PROJECT_ROADMAP.md) · [CHANGELOG.md](./CHANGELOG.md) |

> **Governance Rules:**
> - Never mark a task `Completed` without verifying its deliverable(s) first.
> - Inspect the preceding task's deliverables before starting the next task.
> - Assign named team members in [RACI_MATRIX.md](./RACI_MATRIX.md) before Sprint coding starts.

## Status Legend
- `Completed (Verified)` — Deliverable exists and passed verification checks.
- `Pending Review` — Deliverable generated & verified technically; awaiting Stakeholder/PM approval (and/or Git commit).
- `Blocked` — Waiting on missing tool, decision, or authorization.
- `Not Started` — Queued per [PROJECT_ROADMAP.md](./PROJECT_ROADMAP.md).

---

## Task & Subtask Register

| Task ID | Task / Subtask | Day(s) | Owner Role | Depends On | Status | Deliverable / Verification Evidence |
| :--- | :--- | :---: | :--- | :--- | :---: | :--- |
| **HT-01** | Project Foundation Audit (workspace, docs, tools, SDLC) | Day 1 | ARCH / TPM | — | `Completed (Verified)` | Audit delivered; gaps & missing CLI tools identified |
| **HT-02** | Pre-Development Documentation & Governance Package | Day 1–2 | ARCH / TPM | HT-01 | `Pending Review` | Charter, SRS, FR/NFR, Arch, DB Schema, API Spec, UI/UX, Quality, Risk, RACI, WBS, DoR, Decision Log verified (`0` broken links) |
| **HT-02.1** | Save `HIRETRACK_MASTER_RULES.md` & reconcile 7-stage pipeline (`Selected`/`Rejected`) | Day 1–2 | ARCH / TPM | HT-02 | `Completed (Verified)` | [HIRETRACK_MASTER_RULES.md](./HIRETRACK_MASTER_RULES.md); `0` stale `OFFERED`/`HIRED` refs in active specs |
| **HT-02.2** | **Task 02: Requirement Gathering & SRS V1.0 Package** | Day 2 | BA / SRE / ARCH | HT-02.1 | `Pending Review` | 6 docs (`HireTrack_SRS_V1.0.md` + User Roles, FR, NFR, Workflow, DB Reqs); `48` unique FRs, `32` unique NFRs, `0` broken links. *Pending sign-off & Git commit.* |
| **HT-02.3** | Transition PM exclusively to Antigravity docs (retire Odoo) | Day 2 | TPM | — | `Completed (Verified)` | `TASK_TRACKER.md`, `PROJECT_ROADMAP.md`, `CHANGELOG.md` created; Odoo marked deprecated |
| **HT-03** | Stakeholder Review & Sign-Off on `DEC-01`–`DEC-14` & SRS V1.0 | Day 2 | PO / Sponsor | HT-02.2 | `Blocked` | Approval signatures required in `HireTrack_SRS_V1.0.md` & `DECISION_LOG.md` |
| **HT-04** | Assign Named Team Members in `RACI_MATRIX.md` & Tasks | Day 2 | PO / TPM | — | `Blocked` | Roster pending from user |
| **HT-05** | **Task 03: Website Wireframe & Interface Design (All 9 Screens + Handoff)** | Day 3–4 | UIUX / ARCH | HT-02.2 | `Blocked` | All 8 `docs/ui-ux/*.md` + interactive prototype (`prototype/index.html`) built & verified (`0` broken links). **Blocked on Figma plugin auth (native Figma file/prototype link) & GitHub commit.** |
| **HT-05.1** | Sync `docs/ui-ux/` & prototype frames to Figma (Pages 01–12) | Day 3–4 | UIUX | Figma Auth | `Blocked` | Figma design & prototype links pending authorization |
| **HT-05.2** | **Task 04: Database, REST API, OpenAPI 3.1 & xAI Grok AI Planning** | Day 4 | ARCH / DB / API | HT-02.2 | `Completed (Verified)` | 36-table 3NF suite (`docs/database/*`), 10 API docs + `openapi.yaml` (`52` ops incl. health/AI), 2 Grok AI docs (`docs/ai/*`), updated `.env.example`; `0` broken links |
| **HT-06** | Install Local Dev Toolchain (`Git`, `Node.js`, `PostgreSQL 16`, `Docker`) | Day 3–4 | FE / BE | — | `Completed (Verified)` | `node v26.15.1`, `git 2.56.1`, `PostgreSQL 16.16` service running (`pgAdmin`), Docker Desktop installed *(off shell PATH)* |
| **HT-07** | Initialize Git Repo, Connect GitHub & Push Baseline | Day 3–4 | ARCH | HT-06 | `Completed (Verified)` | Synced `origin/main` → `https://github.com/Visshal-ffx/Hire-tracking.git` (`0f2c6b4`, `CNAME` `auraa.xyz` preserved, `0` `.env` committed) |
| **HT-08** | Local Docker Compose (`postgres:16` + `minio`) & Postman Collection Setup | Day 4 | BE / QA | HT-06 | `Not Started` | `infra/docker/docker-compose.yml` + Postman collection |
| **HT-09** | **Day 5: Database Development** — Prisma Schema, PostgreSQL Migration, Rollback & Config | Day 5 | BE | HT-03, HT-06 | `Blocked` | **Schema validated & Prisma Client generated (`v5.22.0`).** `migration.sql` + `down.sql` + `database.js` ready. **Live DB creation/migration blocked on user setting `postgres` password in `backend/.env` & creating `hiretrack_db`.** |
| **HT-09.1** | Synthetic Seed Script & DB Integrity Verification | Day 5 | BE | HT-09 | `Blocked` | `seed.js` & `verify-database.js` passed `node --check`; **NOT yet executed against live PostgreSQL**. |
| **HT-10** | **Days 6–7: Frontend Development** — React (Vite + TS + Tailwind) Scaffold & App Shell | Day 6 | FE | HT-03, HT-07 | `Completed (Verified)` | `frontend/` installed (`138` pkgs), `tsc --noEmit` (`0` errors), `vite build` passed (`2.04s`). Dev preview running on `:5173`. |
| **HT-10.1** | **Task 06: Candidate Portal Development** (FE Modules 01–08 + Express Candidate APIs) | Day 6–7 | FE / BE | HT-10 | `Blocked` | **Code & Build Green:** 7 pages + 5 Express route groups + `node --check` `14/14` + `tsc`/`vite build` passed. **Live E2E API/DB tests pending `backend/.env` + `hiretrack_db`.** |
| **HT-10.2** | Recruiter, HM & Admin Dashboards (all 9 KPIs, 7-stage funnel, jobs, interviews, reports) | Day 6–7 | FE | HT-10 | `Not Started` | Responsive desktop/laptop/tablet/mobile layouts |
| **HT-11** | **Days 8–10: Backend & Integration** — Express Scaffold, Health Probes, Auth & RBAC | Day 8 | BE | HT-09 | `Not Started` | `/health`, `/health/ready`, `register`/`login`/`refresh`/`logout`/`me`, RBAC middleware |
| **HT-12** | Job Management APIs + FE Integration | Day 8 | BE / FE | HT-10.1, HT-11 | `Not Started` | CRUD, publish/close, search/filter/pagination |
| **HT-13** | Candidate Profile, Directory & Internal Notes APIs + FE Integration | Day 8–9 | BE / FE | HT-11 | `Not Started` | Profile CRUD, directory search, internal notes DTO isolation |
| **HT-14** | Secure Resume Upload & Pre-Signed Download APIs + FE Integration | Day 9 | BE / FE | HT-08, HT-13 | `Not Started` | Ext/MIME/magic-byte check, `≤5 MB`, private bucket, signed URL |
| **HT-15** | Application Management & Exact 7-Stage Pipeline APIs + History + FE Integration | Day 9 | BE / FE | HT-12, HT-14 | `Not Started` | Atomic apply, `409` duplicate guard, stage machine, immutable history |
| **HT-16** | Interview Scheduling (soft conflict check, UTC/TZ, status, HM feedback) + FE Integration | Day 9–10 | BE / FE | HT-15 | `Not Started` | Scheduling, reschedule/cancel, feedback internal-only |
| **HT-17** | In-App Notifications + Pluggable Email Adapter (`EMAIL_ENABLED=false` default) | Day 10 | BE / FE | HT-15 | `Not Started` | Feed, unread badge, mark read |
| **HT-18** | Admin Dashboard APIs (overview KPIs, user/role CRUD, departments, audit logs) | Day 10 | BE / FE | HT-11, HT-15 | `Not Started` | Admin panel + read-only audit log viewer |
| **HT-19** | Reports & Analytics APIs (Recruiter 9 KPIs, 7-stage stats, filters, CSV export) | Day 10 | BE / FE | HT-15, HT-16 | `Not Started` | DB-reconciled metrics + formula-safe CSV |
| **HT-20** | **Days 11–12: Testing** — Functional, Integration, Negative RBAC & Upload Security Suite | Day 11–12 | QA | HT-19 | `Not Started` | Executed test cases & defect log (`0` Crit/High open) |
| **HT-21** | Responsive Cross-Viewport QA (Desktop/Laptop/Tablet/Mobile) & PO UAT | Day 11–12 | QA / FE / PO | HT-20 | `Not Started` | Cross-viewport matrix + UAT sign-off |
| **HT-22** | **Day 13: Deployment** — GitHub Actions CI, Approved Hosting, HTTPS, DB & Backup Config | Day 13 | ARCH / BE | HT-21, `DEC-10` | `Not Started` | Live accessible deployment URL + smoke test pass |
| **HT-23** | **Days 14–15: Documentation & Final Submission** — Seed Demo, Test Report, README, Deck | Day 14–15 | TPM / All | HT-22 | `Not Started` | All 15 Master Rule submission deliverables verified |

## Task Summary Snapshot (2026-12-23 – End of Session)
- **Completed (Verified):** `7` (`HT-01`, `HT-02.1`, `HT-02.3`, `HT-05.2`, `HT-06`, `HT-07`, `HT-10`)
- **Pending Review:** `2` (`HT-02`, `HT-02.2`)
- **Blocked (Pending Sign-Off / `backend/.env` / Figma):** `7` (`HT-03`, `HT-04`, `HT-05`, `HT-05.1`, `HT-09`, `HT-09.1`, `HT-10.1`)
- **Not Started:** `12`
