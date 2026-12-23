# HIRETRACK – MASTER PROJECT DEVELOPMENT RULES
## BIG BUCKS INNOVATION PRIVATE LIMITED

| Control | Details |
| :--- | :--- |
| **Document ID** | `HT-RULES-001` |
| **Authority** | Primary Governance Rulebook (Supersedes draft baseline defaults where conflicts exist) |
| **Source Specification** | `Wrk/Big_Bucks_Innovation_Web_Development_Project.pdf` (Pages 1–2, Page 11 – Project 09: HireTrack) |
| **Recorded Date** | 2026-12-23 |
| **Project Duration** | 15 Days |
| **Development Standard** | Professional, production-oriented, secure, and scalable web application |

---

## 1. Core Mandate & Primary Rule

- Treat `Wrk/Big_Bucks_Innovation_Web_Development_Project.pdf` as the **primary source of truth**. Do not ignore, remove, replace, or unnecessarily simplify any specified functionality.
- Before implementing any feature: (1) understand purpose, (2) review existing project structure, (3) plan implementation, (4) identify dependencies, (5) implement cleanly, (6) test functionality, (7) verify existing features still work.
- **Never** claim a feature is complete, tested, or deployed unless it has been implemented and verified.

## 2. Mandatory Technology Stack

- **Frontend:** React.js or Next.js; responsive HTML5/CSS3/JS/TS; reusable components; Figma for interface planning.
- **Backend:** Node.js + Express.js REST API with proper validation and error handling.
- **Database:** PostgreSQL (preferred; MySQL acceptable alternative) with PK/FK relationships, constraints, indexes, and transactions.
- **Authentication:** Secure password hashing, session or JWT auth, backend-enforced RBAC, secure logout.
- **Cloud & Storage:** AWS deployment; AWS S3 or approved secure storage for resume files; zero exposed credentials.
- **Tooling:** Google Antigravity, GitHub, Postman, Figma, automated/manual testing tools.
- Do not change framework, database, or backend architecture without explaining the reason and obtaining approval.

## 3. Core Functional Modules

- **A. Authentication & User Management** (Candidate registration, Recruiter/Admin accounts, login/logout, hashing, RBAC, profile management)
- **B. Job Management** (create, edit, publish/close, required skills, eligibility, search/filter, details)
- **C. Candidate Management** (profiles, personal info, education, skills, experience, resume upload, application history)
- **D. Application Management** (submit, link to job, prevent duplicates, view details, track progress, update stages, history)
- **E. Recruitment Pipeline (Exact 7 Authorized Stages):**
  1. `Applied`
  2. `Under Review`
  3. `Shortlisted`
  4. `Interview Scheduled`
  5. `Interview Completed`
  6. `Selected`
  7. `Rejected`
- **F. Interview Management** (schedule, date/time, mode, interviewers, details, status updates)
- **G. Recruiter Dashboard** (Total jobs, Active jobs, Total applications, Under review, Shortlisted, Scheduled interviews, Selected, Rejected, Stage-wise statistics)
- **H. Candidate Dashboard** (Profile, Available jobs, Applied jobs, Application status, Interview information, Application history)

## 4. UI/UX & Mandatory Application Standards

- Commercial-grade, responsive (**desktop, laptop, tablet, mobile**), accessible contrast, clean navigation, zero placeholder/dead buttons.
- **8 Compulsory Rules:** (1) Dual-layer validation, (2) Backend auth protection, (3) Backend RBAC enforcement, (4) Record ownership verification, (5) Search/filter/pagination, (6) Zero hardcoded secrets / no `.env` in Git, (7) Synthetic demo data only, (8) Loading, empty, success, and error states on every key screen.

## 5. Code Quality, Security & Testing Rules

- Clean separation of FE/BE/DB, reusable components, strict error handling, reproducible DB migrations, meaningful Git commits, no pushing broken code to `main`.
- Security: password hashing, server validation, file type/size limits, safe storage, SQLi/XSS defenses, strict CORS, rate limiting, no secret leaks, resume access control.
- Mandatory testing after every major module (auth, RBAC, jobs, apps, resume upload/validation, stage updates, interviews, search/filter, DB integrity, API errors, responsive layouts).

## 6. 15-Day Development Execution Order

- **Days 1–2:** Planning and Requirements (initialization, GitHub repo, team roles, objectives, SRS)
- **Days 3–4:** Design and Architecture (Figma wireframes, user flows, ER diagram, API planning)
- **Day 5:** Database Development (setup, schema, relationships, constraints)
- **Days 6–7:** Frontend Development (candidate portal, recruiter dashboard, job listings, application UI)
- **Days 8–10:** Backend & Integration (auth, jobs, candidates, applications, resume upload, FE/BE integration)
- **Days 11–12:** Testing (functional, security, responsive, bug fixing)
- **Day 13:** Deployment (prod config, AWS/approved hosting, DB config, deployment)
- **Days 14–15:** Documentation & Submission (technical docs, test report, README, presentation, live demo)

## 7. Final Submission Checklist (15 Required Deliverables)

1. Complete working HireTrack application
2. Deployment URL
3. Team GitHub repository
4. Software Requirements Specification (SRS)
5. User-flow diagram
6. Interface wireframes
7. Database ER diagram
8. API documentation
9. Test cases and execution results
10. Testing report
11. README documentation
12. Installation instructions
13. Environment configuration instructions
14. Deployment instructions
15. Final project presentation (problem, solution, architecture, stack, workflows, live demo)

## 8. Final Quality Gate

Verify all functional requirements, roles, E2E workflows, DB constraints, auth/RBAC, secure resume upload, search/pagination, responsive layouts, UI states, executed tests, zero critical errors, complete GitHub repo, live deployment URL, and all 15 final deliverables before declaring HireTrack complete.

## 9. Project Management Rule (Antigravity Central Workspace — No Odoo)

- **Antigravity** is the **single central workspace** for managing, planning, documenting, developing, testing, and refining HireTrack.
- **Do NOT use Odoo** for project management.
- Maintain all tasks, subtasks, deadlines, and assignments inside the repository using:
  - [PROJECT_STATUS.md](./PROJECT_STATUS.md) (central status dashboard)
  - [TASK_TRACKER.md](./TASK_TRACKER.md) (tasks, subtasks, owners, statuses, evidence)
  - [PROJECT_ROADMAP.md](./PROJECT_ROADMAP.md) (15-day development timeline & milestones)
  - [CHANGELOG.md](./CHANGELOG.md) (chronological project change log)
- Use **Gemini Helium High** for requirement analysis, architecture planning, and code review.
- Use **GitHub** for source-code version control.
- Update project documentation whenever a task is completed; never mark a task completed without verifying its deliverables; always inspect the previous task's deliverables before starting the next task.
