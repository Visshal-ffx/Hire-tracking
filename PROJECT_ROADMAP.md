# HireTrack – Project Roadmap (15-Day Delivery Plan)

| Control | Details |
| :--- | :--- |
| **Document ID** | `HT-ROADMAP-001` |
| **Management Mode** | **Antigravity Central Workspace (No Odoo)** |
| **Last Updated** | 2026-12-23 |
| **Execution Order Source** | [HIRETRACK_MASTER_RULES.md §6](./HIRETRACK_MASTER_RULES.md) |
| **Task Details** | [TASK_TRACKER.md](./TASK_TRACKER.md) |

---

## 1. Visual Timeline Overview

```mermaid
flowchart LR
    M0["Day 1<br/>M0: Audit ✅"] --> M1["Days 1–2<br/>M1: Planning & SRS V1.0 ⏳"]
    M1 --> M2["Days 3–4<br/>M2: Design, Toolchain & Git ⛔"]
    M2 --> M3["Day 5<br/>M3: PostgreSQL DB Dev"]
    M3 --> M4["Days 6–7<br/>M4: Frontend Dev"]
    M4 --> M5["Days 8–10<br/>M5: Backend & Integration"]
    M5 --> M6["Days 11–12<br/>M6: Testing & Bug Fixes"]
    M6 --> M7["Day 13<br/>M7: Deployment"]
    M7 --> M8["Days 14–15<br/>M8: Docs & Final Demo"]
```

## 2. Phase-by-Phase Roadmap & Exit Gates

| Window | Milestone | Key Focus | Target Tasks | Status | Gate / Exit Criteria |
| :--- | :---: | :--- | :--- | :---: | :--- |
| **Day 1** | **M0** | Foundation Audit | `HT-01` | `Completed` | Existing workspace, docs & tool gaps documented |
| **Days 1–2** | **M1** | Planning, Requirements & SRS V1.0 | `HT-02`, `HT-02.1–2.3`, `HT-03`, `HT-04` | `In Review / Blocked` | SRS V1.0 approved, `DEC-*` locked, team roster filled |
| **Days 3–4** | **M2** | Design, Architecture & Repo Setup | `HT-05`–`HT-08` | `Partial / Blocked` | Wireframes (Figma opt.), ER & API reviewed, `Git`/`Node`/`Docker` installed, GitHub repo connected |
| **Day 5** | **M3** | Database Development | `HT-09`, `HT-09.1` | `Not Started` | PostgreSQL 16 migrations, constraints, indexes, synthetic seeds verified |
| **Days 6–7** | **M4** | Frontend Development | `HT-10`, `HT-10.1`, `HT-10.2` | `Not Started` | Responsive Candidate Portal & Recruiter/HM/Admin dashboards (all UI states) |
| **Days 8–10** | **M5** | Backend & Full Integration | `HT-11`–`HT-19` | `Not Started` | Auth/RBAC, jobs, profiles, secure resumes, 7-stage pipeline, interviews, notifs, admin, reports wired end-to-end |
| **Days 11–12** | **M6** | QA, Security & Responsive Testing | `HT-20`, `HT-21` | `Not Started` | Functional/RBAC/upload tests executed, `0` Crit/High bugs, cross-viewport & UAT pass |
| **Day 13** | **M7** | Production Deployment | `HT-22` | `Not Started` | Approved hosting (`DEC-10`), HTTPS, DB/S3 config, backups, live URL smoke test |
| **Days 14–15** | **M8** | Documentation & Submission | `HT-23` | `Not Started` | All 15 Master Rule final deliverables verified & live demo ready |

## 3. Critical Path & Immediate Bottlenecks

1. **Critical Path:** `HT-03` (SRS & `DEC-*` approval) + `HT-06` (Toolchain install) + `HT-07` (GitHub repo) → `HT-09` (DB) → `HT-11` (Auth/RBAC) → `HT-12/14/15` (Jobs, Resumes, 7-Stage Pipeline) → `HT-16..19` → `HT-20..21` (QA) → `HT-22` (Deploy) → `HT-23` (Submission).
2. **Active Bottleneck:** **Days 1–4 cannot close** until `Git` / `Node.js 20` / `Docker` (or PostgreSQL 16) are installed and `DEC-01`–`DEC-14` + `HireTrack_SRS_V1.0.md` are approved.

## 4. Phase 2 Post-MVP Backlog (After Day 15)

Resume parsing/OCR, async ClamAV malware scanning *(mandatory before live external applicant intake)*, calendar sync (Google/Outlook), job-board syndication, SSO/MFA, bulk stage actions, SMS/WhatsApp alerts, advanced analytics, multi-tenant orgs, and automated GDPR/DPDP retention purging.
