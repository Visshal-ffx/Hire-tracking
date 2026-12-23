# HireTrack – Quality, Security, DevOps & Environment Standards

| Document Control | Details |
| :--- | :--- |
| **Document ID** | `HT-QS-001` |
| **Version** | `1.0` |
| **Status** | Active Standard — Pre-Sprint 1 |
| **Date** | 2026-12-23 |

---

## 1. Coding Standards

- **Language:** TypeScript (`"strict": true`) across both `frontend/` and `backend/`. Disallow implicit `any`; prefer explicit domain types/DTOs.
- **Formatting & Linting:** ESLint + Prettier enforced via shared configs before merge. Zero lint errors allowed in CI.
- **Naming Conventions:**
  - Files: `kebab-case.ts` (backend modules) / `PascalCase.tsx` (React components).
  - DB tables/columns: `snake_case`; JSON API fields: `snake_case` or `camelCase` — **select one convention globally (`snake_case` matches DB & API spec examples, or explicit Zod mapper)** before Sprint 1 scaffold.
  - Constants/Enums: `UPPER_SNAKE_CASE`.
- **Architecture Rule:** Keep controllers thin (parse/validate → call service → serialize DTO). Business logic, transactions, and RBAC scope checks belong in services/middleware—never duplicated in React.
- **Error Handling:** Throw typed `ApiError(statusCode, code, message, details?)`; central Express error middleware catches and formats responses with zero stack traces leaked in production.

---

## 2. API Validation & Security Standards

- **Schema-First Validation:** Every `POST`, `PATCH`, `PUT`, and query-parameter payload is validated via **Zod** middleware (`strip()` unknown keys to prevent mass-assignment attacks like injecting `role: "ADMIN"`).
- **Database Safety:** Parameterized queries / ORM only. Zero raw string concatenation in SQL.
- **HTTP Security Headers:** `helmet()` enabled; `X-Content-Type-Options: nosniff`; strict CORS `origin` allow-list with `credentials: true`.
- **CSV Formula Neutralization:** Prefix cells starting with `=`, `+`, `-`, `@`, `\t`, or `\r` with `'` before CSV export.
- **Resume Upload Defense:** Extension allow-list + MIME match + magic-byte check + `5 MB` cap + UUID object key + private bucket + pre-signed URL (`≤ 300s`).
- **Secret Management:**
  - Never commit `.env`, `.pem`, `.key`, AWS credentials, JWT secrets, or real candidate files.
  - Validate required env vars at startup using Zod (fail fast if missing).
  - Use CSPRNG-generated `JWT_ACCESS_SECRET` (≥ 64 hex chars / 256 bits) unique per environment.
  - Rotate credentials immediately if accidental exposure is suspected.
  - In production AWS, prefer IAM Task/Instance Roles and Secrets Manager / SSM Parameter Store over static keys.

---

## 3. Testing Strategy

| Test Level | Tooling (Planned) | Scope & Target | When Run |
| :--- | :--- | :--- | :--- |
| **Static Checks** | `tsc --noEmit`, ESLint | Type safety & style | Every PR |
| **Unit Tests** | Vitest / Jest | State-machine transitions, file magic-byte validator, CSV sanitizer, pagination helpers (`≥ 70%` target on critical services) | Every PR |
| **API Integration** | Supertest + ephemeral test PostgreSQL | Auth lifecycle, duplicate app `409`, job deadline guard, stage history atomicity, soft interview conflict warning | Every PR / Sprint Gate |
| **RBAC Security Matrix** | Supertest + Postman suite | Verify `401`/`403` across all 4 roles (Applicant cannot read notes/feedback/others' resumes; HM cannot access unassigned jobs; non-Admin blocked from `/admin/*`) | Pre-Release (Day 11–12) |
| **Upload Negative Tests** | Automated + manual | `.exe`, renamed `.exe→.pdf`, zero-byte, `>5 MB`, unauthenticated download | Pre-Release |
| **Cross-Viewport UI & UAT** | Manual checklist + Lighthouse | `1280px`, `768px`, `375px`; loading/empty/error/success states; PO walkthrough | Day 11–12 |

---

## 4. Backup & Recovery Strategy

- **Local / Dev:** Ephemeral Docker volumes (`postgres_data`, `minio_data`) resettable via migration + synthetic seed script.
- **Production Target (`DEC-10`):**
  - Automated daily PostgreSQL snapshots (`7-day` retention minimum) + manual `pg_dump` prior to schema migrations.
  - S3 bucket **Versioning** enabled on private resume bucket to protect against accidental overwrite/deletion.
  - Recovery Objectives: **RPO ≤ 24 hours**, **RTO ≤ 4 hours**.
  - Verify one restore dry-run into a temporary DB prior to live external production launch.

---

## 5. Git Branching & Pull Request Rules (`DEC-14`)

- **Branches:**
  - `main` — Protected, release-ready baseline only (no direct pushes).
  - `develop` — Active sprint integration branch.
  - `feature/<ticket-or-module>-<short-desc>` — New functionality (branch from `develop`).
  - `fix/<short-desc>` — Bug fixes.
  - `docs/<short-desc>` — Documentation-only updates.
- **Commit Convention:** Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`, `test:`, `refactor:`).
- **PR Rules:**
  - Use [.github/PULL_REQUEST_TEMPLATE.md](../.github/PULL_REQUEST_TEMPLATE.md).
  - At least **1 peer or Tech Lead approval** required before merging to `develop` or `main`.
  - No self-merged PRs containing backend auth/RBAC/schema changes.
  - All CI checks green (once GitHub Actions is active).
  - Squash merge for feature branches; regular merge commit for `develop → main` releases tagged `v1.0.0`.

---

## 6. Development & Testing Environment Setup Guide

### Prerequisites (Must Be Installed Locally — Currently Missing!)
1. **Git** (`git --version`)
2. **Node.js 20 LTS** + **npm 10+** (`node -v`, `npm -v`)
3. **Docker Desktop** *(recommended)* — runs PostgreSQL 16 & MinIO with zero host conflicts — **OR** native **PostgreSQL 16**
4. **VS Code** *(already installed)* with ESLint, Prettier, and Tailwind CSS IntelliSense extensions
5. **Postman** *(optional for manual API verification)*

### Planned `infra/docker/docker-compose.yml` Blueprint *(Activate in Sprint 1)*
- `postgres`: `postgres:16-alpine` on `localhost:5432` (db `hiretrack_dev`, healthcheck `pg_isready`, named volume).
- `minio`: `minio/minio` on `localhost:9000` (S3 API) + `localhost:9001` (console) with private bucket `hiretrack-resumes-dev`.

---

## 7. GitHub Actions CI/CD Blueprint *(Activate After Repo Connection)*

Save as `.github/workflows/ci.yml` once `frontend/` and `backend/` `package.json` manifests exist:

1. **Trigger:** `pull_request` to `develop`/`main`; `push` to `develop`/`main`.
2. **Jobs:**
   - `frontend-check`: checkout → setup-node 20 → `npm ci` → lint → `tsc --noEmit` → `npm run build`.
   - `backend-check`: checkout → setup-node 20 + PostgreSQL 16 service container → `npm ci` → lint → `tsc --noEmit` → migrate → unit & Supertest integration tests → `npm run build`.
   - `secret-scan`: lightweight secret pattern check (e.g., Gitleaks action).
3. **CD (Optional Post-M5):** Deploy on tagged release `v*` to approved hosting (`DEC-10`) using GitHub Environment secrets + manual approval gate.
