# HireTrack – Recruitment and Applicant Tracking System

> **Project Status:** **Pre-Development Foundation Complete (Pending Approvals & Toolchain Setup).** No application source code has been written yet. Track live readiness in [PROJECT_STATUS.md](./PROJECT_STATUS.md) and [DEFINITION_OF_READY.md](./DEFINITION_OF_READY.md).

HireTrack is a planned web-based Recruitment and Applicant Tracking System (ATS) designed to centralize job publishing, candidate management, secure resume uploads, application pipeline tracking, interview scheduling, notifications, admin governance, and recruitment reporting.

---

## Documentation Index

| Area | Document |
| :--- | :--- |
| **Objectives & Scope** | [PROJECT_OBJECTIVES.md](./PROJECT_OBJECTIVES.md) · [HIRETRACK_MASTER_RULES.md](./HIRETRACK_MASTER_RULES.md) |
| **Governance** | [PROJECT_CHARTER.md](./PROJECT_CHARTER.md) · [RACI_MATRIX.md](./RACI_MATRIX.md) · [DECISION_LOG.md](./DECISION_LOG.md) |
| **Planning & Tracking** | [TASK_TRACKER.md](./TASK_TRACKER.md) · [PROJECT_ROADMAP.md](./PROJECT_ROADMAP.md) · [CHANGELOG.md](./CHANGELOG.md) · [PROJECT_STATUS.md](./PROJECT_STATUS.md) · [SDLC_PHASE_TRACKER.md](./SDLC_PHASE_TRACKER.md) · [WORK_BREAKDOWN_STRUCTURE.md](./WORK_BREAKDOWN_STRUCTURE.md) · [RISK_REGISTER.md](./RISK_REGISTER.md) · [DEFINITION_OF_READY.md](./DEFINITION_OF_READY.md) |
| **Task 02 – SRS V1.0 Package** | [HireTrack_SRS_V1.0.md](./HireTrack_SRS_V1.0.md) · [HireTrack_User_Roles.md](./HireTrack_User_Roles.md) · [HireTrack_Functional_Requirements.md](./HireTrack_Functional_Requirements.md) · [HireTrack_Non_Functional_Requirements.md](./HireTrack_Non_Functional_Requirements.md) · [HireTrack_Recruitment_Workflow.md](./HireTrack_Recruitment_Workflow.md) · [HireTrack_Database_Requirements.md](./HireTrack_Database_Requirements.md) |
| **Requirements (Baseline Refs)** | [SRS.md](./SRS.md) · [FUNCTIONAL_REQUIREMENTS.md](./FUNCTIONAL_REQUIREMENTS.md) · [NON_FUNCTIONAL_REQUIREMENTS.md](./NON_FUNCTIONAL_REQUIREMENTS.md) |
| **Technical Design** | [ARCHITECTURE.md](./ARCHITECTURE.md) · [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) · [API_SPECIFICATION.md](./API_SPECIFICATION.md) |
| **Task 06 – Candidate Portal** | [candidate-portal.md](./docs/candidate-portal.md) · `frontend/` (React + Vite + TS + Tailwind) · `backend/src/routes/` *(code authored; live build/tests pending local Node + PostgreSQL install)* |
| **Task 05 – DB Implementation** | [database-schema.md](./docs/database-schema.md) · [database-relationships.md](./docs/database-relationships.md) · [database-setup.md](./docs/database-setup.md) · `backend/prisma/schema.prisma` *(pending local Node/PostgreSQL install to execute live)* |
| **Task 04 – DB, API & Grok AI** | [ER_DIAGRAM.md](./docs/database/ER_DIAGRAM.md) · [DATABASE_SCHEMA.md](./docs/database/DATABASE_SCHEMA.md) · [DATABASE_RELATIONSHIPS.md](./docs/database/DATABASE_RELATIONSHIPS.md) · [DATABASE_CONSTRAINTS.md](./docs/database/DATABASE_CONSTRAINTS.md) · [DATABASE_INDEXING.md](./docs/database/DATABASE_INDEXING.md) · [MIGRATION_PLAN.md](./docs/database/MIGRATION_PLAN.md) · [API_OVERVIEW.md](./docs/api/API_OVERVIEW.md) · [OpenAPI 3.1](./docs/api/openapi.yaml) · [GROK_API_INTEGRATION.md](./docs/ai/GROK_API_INTEGRATION.md) · [AI_FEATURE_REQUIREMENTS.md](./docs/ai/AI_FEATURE_REQUIREMENTS.md) |
| **Task 03 – UI/UX & Prototype** | [design-system.md](./docs/ui-ux/design-system.md) · [candidate-interface.md](./docs/ui-ux/candidate-interface.md) · [recruiter-interface.md](./docs/ui-ux/recruiter-interface.md) · [user-flows.md](./docs/ui-ux/user-flows.md) · [responsive-guidelines.md](./docs/ui-ux/responsive-guidelines.md) · [component-specifications.md](./docs/ui-ux/component-specifications.md) · [design-review.md](./docs/ui-ux/design-review.md) · [developer-handoff.md](./docs/ui-ux/developer-handoff.md) · [Interactive Prototype](./prototype/index.html) *(Figma not yet connected)* |
| **UI/UX Baseline & Quality** | [docs/UI_UX_DESIGN_SYSTEM.md](./docs/UI_UX_DESIGN_SYSTEM.md) · [docs/QUALITY_AND_SECURITY_STANDARDS.md](./docs/QUALITY_AND_SECURITY_STANDARDS.md) |
| **Completion Report** | [docs/PRE_DEVELOPMENT_COMPLETION_REPORT.md](./docs/PRE_DEVELOPMENT_COMPLETION_REPORT.md) |
| **Source Brief** | [Wrk/Big_Bucks_Innovation_Web_Development_Project.pdf](./Wrk/Big_Bucks_Innovation_Web_Development_Project.pdf) |

---

## Planned Architecture (`DEC-01` Proposed Baseline)

- **Frontend:** React 18+ · Vite · TypeScript (`strict`) · Tailwind CSS · TanStack Query · Zod
- **Backend:** Node.js 20 LTS · Express · TypeScript (`strict`) · Zod · Pino · Helmet
- **Database:** PostgreSQL 16 (UTC `TIMESTAMPTZ`, explicit FK/CHECK/UNIQUE constraints)
- **Storage:** Private S3-compatible object storage (MinIO locally, AWS S3 in production)
- **Auth:** `bcrypt` (cost `12`) + `HttpOnly` JWT access (`15m`) & rotating refresh (`7d`) cookies

## Planned Repository Structure

```text
.
├── .github/                  # PR template (and future Actions CI workflow)
├── backend/                  # Express + TypeScript REST API (Sprint 1)
├── frontend/                 # React + Vite + TypeScript SPA (Sprint 1)
├── database/
│   ├── migrations/           # Versioned PostgreSQL migrations (Sprint 1)
│   └── seeds/                # Synthetic demo data only (Sprint 1)
├── docs/                     # database/, api/, ai/, ui-ux/, quality/security, pre-dev report
├── prototype/                # Temporary clickable HTML/CSS/JS wireframe prototype (Task 03; Figma alt)
├── infra/
│   └── docker/               # Planned docker-compose.yml (Postgres + MinIO)
├── tests/                    # Cross-layer / RBAC / E2E test suites (Sprint 1–2)
├── Wrk/                      # Original project brief PDF (read-only reference)
├── .env.example              # Safe environment variable template
├── .gitignore                # Git hygiene rules
└── *.md                      # Core governance, requirements, and architecture specs
```

## Prerequisites (Local Development)

Before **Sprint 1**, install and verify:
- **Git** (`git --version`)
- **Node.js 20 LTS** & **npm** (`node -v`, `npm -v`)
- **Docker Desktop** *(recommended for PostgreSQL 16 + MinIO)* — or native **PostgreSQL 16**
- **VS Code** (ESLint, Prettier, Tailwind CSS extensions recommended)

> **Security Rule:** Copy `.env.example` to `.env` locally and generate strong secrets. Never commit `.env` files, credentials, or real candidate PII/resumes. Use synthetic data only in development, testing, and demo environments.

## Database Setup Quickstart (Task 05)

Full guide & troubleshooting: [docs/database-setup.md](./docs/database-setup.md).

```powershell
docker compose -f infra/docker/docker-compose.yml up -d
Copy-Item backend/.env.example backend/.env
cd backend; npm install; npm run prisma:generate; npm run db:migrate:deploy; npm run db:seed; npm run db:verify
```

## Running the Candidate Portal Locally (Once Node & Docker Are Installed)

```powershell
# 1. Start PostgreSQL 16 & MinIO
docker compose -f infra/docker/docker-compose.yml up -d

# 2. Backend API (http://localhost:4000/api/v1)
Copy-Item backend/.env.example backend/.env
cd backend; npm install; npm run prisma:generate; npm run db:migrate:deploy; npm run db:seed; npm run dev

# 3. Frontend SPA (http://localhost:5173) — separate terminal
Copy-Item frontend/.env.example frontend/.env
cd frontend; npm install; npm run dev
```

## Development Workflow (Once Repo Is Initialized)

1. Branch from `develop`: `git checkout -b feature/<id>-<short-name>`
2. Follow [docs/QUALITY_AND_SECURITY_STANDARDS.md](./docs/QUALITY_AND_SECURITY_STANDARDS.md)
3. Open a PR using [.github/PULL_REQUEST_TEMPLATE.md](./.github/PULL_REQUEST_TEMPLATE.md) (≥ 1 peer/Tech Lead review required)
