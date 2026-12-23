# HireTrack – Non-Functional Requirements Specification (V1.0)

| Document Control | Details |
| :--- | :--- |
| **Document ID** | `HT-NFR-V1.0` |
| **Task** | Task 02 – Requirement Gathering & SRS Preparation (Day 2) |
| **Version** | `1.0` (Draft for Review & Sign-Off) |
| **Date** | 2026-12-23 |
| **Companion Doc** | [NON_FUNCTIONAL_REQUIREMENTS.md](./NON_FUNCTIONAL_REQUIREMENTS.md) · [docs/QUALITY_AND_SECURITY_STANDARDS.md](./docs/QUALITY_AND_SECURITY_STANDARDS.md) |
| **Parent SRS** | [HireTrack_SRS_V1.0.md](./HireTrack_SRS_V1.0.md) |

> **Testability Mandate:** Every NFR specifies a measurable target and an objective acceptance verification method separating **MVP Gate (15-day demo/pilot)** from **Production Target (live external launch)**.

---

## 1. Security (`NFR-SEC`)

| ID | Category | Requirement | MVP Target | Production Target | Acceptance Criteria / Test |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **NFR-SEC-01** | Encryption | HTTPS/TLS 1.2+ in transit; SSE-S3 & encrypted DB at rest | TLS on demo URL; SSE on bucket if AWS | TLS 1.3 + KMS/RDS encryption | Verify HTTP redirects to HTTPS & bucket policy denies public access |
| **NFR-SEC-02** | Credentials & Secrets | `bcrypt` cost ≥12; zero hardcoded secrets; `.env` excluded from Git | `0` secrets in repo; Zod startup env check | Managed Secrets Manager + rotation | Static secret scan + code review returns `0` findings |
| **NFR-SEC-03** | OWASP Defenses | Parameterized SQL, Helmet, strict CORS, `SameSite=Lax` cookies, auth/upload rate limits, Zod `.strip()` | `0` Critical/High manual OWASP findings | + CI SAST (`npm audit`/CodeQL) & ZAP | Negative SQLi, XSS, CSRF, mass-assignment & rate-limit tests pass |
| **NFR-SEC-04** | File Upload Security | Allow-list `.pdf`/`.docx`, MIME + magic-byte check, `≤5 MB`, UUID key, private ACL, `nosniff`, `attachment` | `100%` invalid uploads rejected | + Async ClamAV scan pre-download | Upload spoofed `.exe→.pdf`, `.html`, `>5 MB` → rejected `415`/`413` |
| **NFR-SEC-05** | Audit & Forensics | Append-only `audit_logs` for auth fails, user/role edits, job publish/close, stage changes, resume downloads, CSV exports | `100%` listed events recorded; `0` secrets in logs | ≥1-yr retention + SIEM shipping | Trigger each action & verify DB row exists w/o PII/token leaks |

## 2. Performance (`NFR-PERF`)

| ID | Metric | MVP Target (`≤50` users, `≤5,000` apps) | Production Target (`≤500` users, `100k+` apps) | Acceptance Criteria / Test |
| :--- | :--- | :--- | :--- | :--- |
| **NFR-PERF-01** | Standard CRUD API latency (`p95`) | `≤ 500 ms` | `≤ 300 ms` | Postman / k6 smoke run across `/jobs`, `/applications`, `/auth/me` |
| **NFR-PERF-02** | Search, reports & CSV export (`p95`) | `≤ 2,000 ms` | `≤ 1,500 ms` | `EXPLAIN ANALYZE` + timed filtered query & export test |
| **NFR-PERF-03** | Frontend LCP | `≤ 2.5 s` | `≤ 2.0 s` | Lighthouse audit on `/jobs` & dashboards (no unoptimized hero assets) |
| **NFR-PERF-04** | `5 MB` resume upload | `≤ 5 s` (standard network) | `≤ 4 s` | Timed `5 MB` PDF upload showing progress bar & clean `201` |
| **NFR-PERF-05** | Bounded pagination | Default `20`, max `100` rows/page | Same + cursor option for audit logs | Passing `limit=5000` clamped or rejected (`400`) |

## 3. Scalability (`NFR-SCAL`)

| ID | Requirement | Target / Mechanism | Acceptance Criteria |
| :--- | :--- | :--- | :--- |
| **NFR-SCAL-01** | Stateless API tier | Zero in-memory session storage; DB-backed refresh revocation | Restarting API container preserves valid access tokens & logins |
| **NFR-SCAL-02** | Decoupled object storage | Binary resumes stored strictly in S3/MinIO (never local API disk) | Zero files saved under API working directory after upload |
| **NFR-SCAL-03** | Schema headroom | Indexed PostgreSQL 16 schema supporting `500+` jobs, `100k+` apps | Verified via index definitions in `DATABASE_SCHEMA.md` |

## 4. Reliability & Recoverability (`NFR-REL`)

| ID | Requirement | MVP Target | Production Target | Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- |
| **NFR-REL-01** | Availability | `≥ 99.0%` during demo/UAT | `≥ 99.5%` monthly | `/api/v1/health/ready` returns `200` when DB reachable, `503` when down |
| **NFR-REL-02** | ACID transaction integrity | `100%` multi-step writes atomic | Same | Simulated failure mid-transition rolls back stage + history + notif cleanly |
| **NFR-REL-03** | Backup & Recovery | Documented `pg_dump` script | Daily backups, RPO `≤24 h`, RTO `≤4 h`, restore drill | One documented test restore verified before live launch |
| **NFR-REL-04** | Graceful error handling | Structured JSON errors; no stack traces; email failure non-blocking | + retry queue / alert | Turning off SMTP still completes `POST /applications` with `201` |

## 5. Usability & Accessibility (`NFR-USE`)

| ID | Requirement | Target | Acceptance Criteria |
| :--- | :--- | :--- | :--- |
| **NFR-USE-01** | Responsive across **4 device tiers** | Desktop (`≥1280px`), Laptop (`1024–1279px`), Tablet (`768–1023px`), Mobile (`360–767px`) | Zero horizontal scroll or clipped controls across all 4 viewports |
| **NFR-USE-02** | Mandatory UI states | Loading, Empty (with CTA), Validation Error, Server Error (with retry), Success | QA verifies all 5 states on key screens (no blank white screens) |
| **NFR-USE-03** | Dual-layer validation | Client inline Zod hints + authoritative server errors mapped per field | Disabling client JS/calling API directly still validates and returns clear messages |
| **NFR-USE-04** | Accessibility baseline | WCAG 2.1 Level AA basics (`≥4.5:1` contrast, labels, keyboard focus, semantic tags) | Lighthouse Accessibility score `≥ 90` + keyboard-only form test |
| **NFR-USE-05** | Browser compatibility | Latest 2 stable Chrome, Edge, Firefox, Safari | Smoke check on Chromium + second browser |
| **NFR-USE-06** | Zero dead elements | Every visible button/link performs a real action | Click-through audit finds `0` placeholder/no-op controls |

## 6. Data Privacy & Protection (`NFR-PRIV`)

| ID | Requirement | Mechanism | Acceptance Criteria |
| :--- | :--- | :--- | :--- |
| **NFR-PRIV-01** | Data minimization | No government IDs / sensitive protected classes collected | Form & DB schema review confirms recruitment-essential fields only |
| **NFR-PRIV-02** | Strict role confidentiality | Role-scoped DTO serializers hide notes/feedback/rejection codes | Automated check confirms `APPLICANT` JSON never contains restricted keys |
| **NFR-PRIV-03** | Privacy consent capture | Explicit consent checkbox + `privacy_consent_at` timestamp | Registration rejected (`400`) without consent |
| **NFR-PRIV-04** | Retention / deletion readiness | Soft-delete hooks ready for GDPR / India DPDP Act 2023 (`DEC-09`) | Legal sign-off required **prior to live external applicant intake** |
| **NFR-PRIV-05** | Synthetic test data only | Dev/test/demo seed uses fictional names, emails & dummy PDFs | Repo/seed audit confirms `0` real candidate records |

## 7. Maintainability & Observability (`NFR-MNT`)

| ID | Requirement | Target | Acceptance Criteria |
| :--- | :--- | :--- | :--- |
| **NFR-MNT-01** | Strict typing & linting | TypeScript `strict: true`, ESLint + Prettier `0` errors | `tsc --noEmit` & lint pass cleanly |
| **NFR-MNT-02** | Structured logging | JSON logs (Pino) with `requestId`; redact cookies/auth/passwords | Inspect sample logs confirming zero sensitive headers leaked |
| **NFR-MNT-03** | Health probes | `GET /api/v1/health` + `GET /api/v1/health/ready` | Both return documented JSON status codes |
| **NFR-MNT-04** | Critical test coverage | `≥ 70%` unit/integration coverage on Auth, RBAC, Applications, Resumes | Coverage report generated in Day 11–12 testing |
