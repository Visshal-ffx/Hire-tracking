# HireTrack – Candidate Portal Architecture & Documentation (Task 06)

| Control | Details |
| :--- | :--- |
| **Document ID** | `HT-CAND-PORTAL-001` |
| **Task** | Task 06 – Candidate Portal Development (`HT-10.1`) |
| **Stack** | React 18 · Vite · TypeScript (`strict`) · Tailwind CSS · Express.js · Prisma · PostgreSQL 16 · S3/MinIO |
| **Status** | **Code Authored & Statically Verified — Live Build/Runtime Tests Blocked** (no `node`/`npm`/`psql`/`docker` installed) |

---

## 1. Pages & Routes

| Route | Component | Auth | Module |
| :--- | :--- | :---: | :--- |
| `/login` | `LoginPage.tsx` | Public | Module 01 (Login, Show/Hide PW, Forgot PW modal) |
| `/register` | `RegisterPage.tsx` | Public | Module 01 (Self-registration, `CANDIDATE` role only, consent) |
| `/jobs` | `JobsPage.tsx` | Public / Auth | Module 03 (Search, Location/Type/Exp/Salary/Sort, Pagination) |
| `/jobs/:id` | `JobDetailPage.tsx` | Public / Auth | Module 04 (Full details, expired/applied guards) |
| `/jobs/:id/apply` | `ApplyJobPage.tsx` | `CANDIDATE` | Module 05 (3-step preview, resume snapshot, dup `409`, receipt) |
| `/profile` | `CandidateProfilePage.tsx` | `CANDIDATE` | Module 02 & 06 (Profile editor + XHR resume upload w/ progress & signed download) |
| `/dashboard` | `CandidateDashboardPage.tsx` | `CANDIDATE` | Module 07 (Live 7-stage KPIs, interview schedule, history table) |

## 2. Reusable Components (`frontend/src/`)
- `context/AuthContext.tsx` (session check via `/auth/me`, `login`, `register`, `logout`)
- `lib/api.ts` (`credentials: 'include'`, typed `ApiClientError`, XHR resume upload progress)
- `components/ui/AppLayout.tsx` (responsive topbar + mobile drawer + logout)
- `components/ui/ProtectedRoute.tsx` (auth & `CANDIDATE` role UX guard)
- `components/ui/StatusBadge.tsx` (semantic pills for exact 7 SRS stages)
- `components/ui/States.tsx` (`LoadingSkeleton`, `EmptyState`, `ErrorAlert`, `SuccessAlert`)

## 3. Integrated Express REST APIs (`backend/src/`)

| Route File | Endpoints Implemented | Key Security Controls |
| :--- | :--- | :--- |
| `routes/auth.routes.js` | `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `POST /auth/forgot-password`, `GET /auth/me` | `bcrypt` cost 12, `HttpOnly` `SameSite=Lax` JWT cookie, rate limit, role hardcoded `CANDIDATE`, Zod `.strip()` |
| `routes/candidate.routes.js` | `GET /candidates/me`, `PATCH /candidates/me` | Scoped strictly to `req.auth.id` (never trusts client IDs), `https://` URL validation |
| `routes/job.routes.js` | `GET /jobs`, `GET /jobs/:id` | `PUBLISHED` only, bounded `limit ≤ 100`, `isExpired` & `hasApplied` flags |
| `routes/resume.routes.js` | `POST /resumes/upload`, `GET /resumes/me`, `GET /resumes/:id/download` | Multer `5 MB` cap, ext + MIME + **magic-byte check**, private S3/MinIO, compensating delete on DB fail, signed URL `≤ 300s` |
| `routes/application.routes.js` | `POST /applications`, `GET /applications/me` | Atomic TX, closed/expired block, owned resume check, `UNIQUE` dup `409`, explicit safe DTO omitting `recruiterNotes`, `rejectionReasonCode`, `interviewerFeedback` |

## 4. Workflows
- **Auth:** Cookie JWT (`ht_access`, `15m`, `HttpOnly`, `SameSite=Lax`, `Secure` in prod); frontend never touches `localStorage` tokens.
- **Resume Upload:** Client hints → Multer memory buffer → ext + MIME + magic bytes (`%PDF` / `PK\x03\x04`) → private UUID S3 object → PostgreSQL metadata row → pre-signed GET URL (`≤ 300s`).
- **Application Submission:** Step 1 Details → Step 2 Resume → Step 3 Review → `POST /api/v1/applications` returns backend UUID reference ID → `/dashboard` displays real DB status.

## 5. Known Gaps / Phase 1B Dependencies (Explicitly Not Mocked)
- **Profile Photo Upload**, **Structured Certifications Table**, **`saved_jobs` (Save Job)**, and **`cover_note` column**: Not present in Task 05's 7-table core migration (`backend/prisma/schema.prisma`); clearly flagged in the UI pending the Phase 1B migration (`docs/database/MIGRATION_PLAN.md`).
- **Live Testing Pending:** `npm install`, `tsc`, `vite build`, Express startup, S3/MinIO upload test, and cross-viewport browser QA require local `Node.js 20 LTS` + `PostgreSQL 16`/`Docker` installation.
