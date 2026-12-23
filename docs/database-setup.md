# HireTrack – PostgreSQL Database Setup & Verification Guide

| Control | Details |
| :--- | :--- |
| **Document ID** | `HT-DB-SETUP-001` |
| **Task** | Task 05 – Database Implementation |
| **Target DB** | `hiretrack_db` (PostgreSQL `16+`) |

---

## 1. Prerequisites (Currently Missing on Workstation)
Install these free, open-source tools locally:
1. **Node.js 20 LTS** (includes `npm`) — https://nodejs.org
2. **Docker Desktop** *(easiest zero-config option for PostgreSQL 16 + MinIO)* — https://www.docker.com/products/docker-desktop  
   **OR** native **PostgreSQL 16 + pgAdmin 4** — https://www.postgresql.org/download/windows/
3. **Git** (for version control) — https://git-scm.com

Verify installations in PowerShell:
```powershell
node -v; npm -v; git --version
docker --version   # or: psql --version
```

---

## 2. Start PostgreSQL (`hiretrack_db`)

### Option A — Docker Compose (Recommended)
```powershell
docker compose -f infra/docker/docker-compose.yml up -d
docker ps
```
Starts PostgreSQL 16 on `127.0.0.1:5432` (`hiretrack_db`) and MinIO on `127.0.0.1:9000` (console `:9001`).

### Option B — Native PostgreSQL / pgAdmin 4
1. Open **pgAdmin 4** → connect to local PostgreSQL server.
2. Right-click **Databases** → **Create → Database** → Name: `hiretrack_db`.
3. Create a least-privilege app role (never use `postgres` superuser in app runtime!).

---

## 3. Configure Environment Variables

```powershell
Copy-Item backend/.env.example backend/.env
```
Edit `backend/.env` locally (**never commit `.env`**):
- Set `DATABASE_URL="postgresql://hiretrack:<YOUR_LOCAL_PASSWORD>@localhost:5432/hiretrack_db?schema=public"`
- Set `SEED_DEMO_PASSWORD` to a strong local-only password (≥12 chars) for synthetic demo accounts.

---

## 4. Install Dependencies, Validate & Apply Migrations

```powershell
cd backend
npm install
npm run prisma:validate
npm run prisma:generate
npm run db:migrate:deploy
npm run db:migrate:status
```

## 5. Seed Synthetic Demo Data & Run All Verification Checks

```powershell
npm run db:seed
npm run db:verify
```
Expected result: `ALL 11 CHECKS PASSED` (connection, 7 tables, PKs, 9 FKs, CRUD inserts, dup email `UNIQUE`, dup application `UNIQUE`, invalid FK, `CHECK` constraints, ACID tx rollback, and candidate-safe projection hiding private `recruiter_notes`).

Optional visual browser:
```powershell
npm run db:studio
```

---

## 6. Migration Rollback Procedure (Check 12 — Dev / CI Only)

> **Warning:** `down.sql` drops all 7 tables and destroys data. Never run in production without a verified `pg_dump` backup and Sponsor approval.

```powershell
psql "$env:DATABASE_URL" -f prisma/migrations/20261223000001_init_hiretrack_core/down.sql
npm run db:migrate:deploy   # Re-apply cleanly to verify reproducibility
```

---

## 7. Common Troubleshooting
- **`ECONNREFUSED 127.0.0.1:5432`**: PostgreSQL container/service is not running (`docker compose ... up -d` or start Windows `postgresql-x64-16` service).
- **`P1000 Authentication failed`**: User/password in `backend/.env` `DATABASE_URL` does not match Docker/pgAdmin credentials.
- **`extension "pgcrypto" does not exist`**: Ensure PostgreSQL user has extension creation rights during initial migration (or run `CREATE EXTENSION IF NOT EXISTS pgcrypto;` once as DB owner).
- **Seed refused**: `seed.js` intentionally exits when `NODE_ENV=production`.
