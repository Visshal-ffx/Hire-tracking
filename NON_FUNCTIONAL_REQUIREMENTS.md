# HireTrack – Non-Functional Requirements Specification

| Document Control | Details |
| :--- | :--- |
| **Document ID** | `HT-NFR-001` |
| **Version** | `1.0` |
| **Status** | Baseline Draft |
| **Date** | 2026-12-23 |
| **Summary Reference** | [PROJECT_OBJECTIVES.md §6](./PROJECT_OBJECTIVES.md#6-non-functional-requirements) |

This document converts qualitative quality goals into **verifiable engineering targets** separating **MVP Gate (15-day demo/pilot)** from **Production Target (live external launch)**.

## 1. Security (`NFR-SEC`)

| ID | Quality Attribute | Requirement / Control | MVP Target / Gate | Production Target | Verification Method |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **NFR-SEC-01** | Transport & Storage Encryption | HTTPS/TLS 1.2+ in deployed environments; encryption at rest for DB & S3 | TLS enabled on demo URL; SSE on bucket (if AWS) | TLS 1.3 + KMS/SSE-S3 + RDS encryption | SSL Labs / infra check |
| **NFR-SEC-02** | Password & Secret Hygiene | `bcrypt` cost ≥ `12` (or `argon2id`); zero secrets in Git; `.env` gitignored | `0` secrets committed; secret scan clean | Managed Secrets Manager + key rotation | Repo scan + code review |
| **NFR-SEC-03** | OWASP Top 10 Mitigation | Parameterized SQL/ORM, Helmet headers, strict CORS allow-list, CSRF-safe `SameSite=Lax` cookies, rate limiting (`auth` & uploads) | `0` Critical/High findings in manual checklist | Automated DAST/SAST (`npm audit`, CodeQL, ZAP) | Security checklist + audit |
| **NFR-SEC-04** | Upload Safety | Extension + MIME + magic-byte validation, `≤ 5 MB`, UUID storage key, private ACL, `nosniff` header | `100%` malicious/invalid test cases rejected | + Async ClamAV malware scan pre-download | Negative upload test suite |
| **NFR-SEC-05** | Audit Trail | Immutable log of auth failures, role/status changes, job publish/close, stage transitions, resume downloads, CSV exports | `100%` critical events logged; no secrets/raw PII in logs | Log retention ≥ 1 yr + central SIEM shipping | DB & log inspection |

## 2. Performance (`NFR-PERF`)

| ID | Metric | MVP Target (`≤ 50` concurrent users, `≤ 5,000` apps) | Production Target (`≤ 500` concurrent users, `100k+` apps) | Verification |
| :--- | :--- | :--- | :--- | :--- |
| **NFR-PERF-01** | Standard CRUD API Latency (`p95`) | `≤ 500 ms` | `≤ 300 ms` | Postman / k6 smoke test |
| **NFR-PERF-02** | Search, Aggregations & CSV Export (`p95`) | `≤ 2,000 ms` | `≤ 1,500 ms` | Query profiling (`EXPLAIN ANALYZE`) |
| **NFR-PERF-03** | Frontend Page Load (LCP) | `≤ 2.5 s` (broadband) | `≤ 2.0 s` (CDN cached) | Chrome Lighthouse |
| **NFR-PERF-04** | `5 MB` Resume Upload Time | `≤ 5 s` (normal LAN/broadband) | `≤ 4 s` (direct pre-signed S3 PUT opt) | Manual + integration test |
| **NFR-PERF-05** | Pagination Cap | Default `20`, max `100` records/page | Same + cursor pagination for large logs | API boundary test |

## 3. Scalability (`NFR-SCAL`)

| ID | Requirement | Architectural Mechanism |
| :--- | :--- | :--- |
| **NFR-SCAL-01** | Stateless API tier enabling horizontal replicas | No in-memory session state; DB-backed refresh revocation + JWT cookies |
| **NFR-SCAL-02** | Decoupled binary storage | Resumes stored exclusively in S3/MinIO object storage |
| **NFR-SCAL-03** | Database query scaling | B-tree + composite indexes on FK/filter columns; GIN index on `skills` if needed at scale |
| **NFR-SCAL-04** | Growth headroom | Clean schema capable of `500+` active jobs & `100,000+` applications without breaking redesign |

## 4. Reliability & Recoverability (`NFR-REL`)

| ID | Metric / Rule | MVP Target | Production Target | Verification |
| :--- | :--- | :--- | :--- | :--- |
| **NFR-REL-01** | Availability | `≥ 99.0%` during demo/UAT window | `≥ 99.5%` monthly (excl. scheduled maint.) | Healthcheck uptime monitor |
| **NFR-REL-02** | Transactional Integrity | `100%` multi-step mutations wrapped in SQL transactions (stage + history + notif) | Same | Integration rollback tests |
| **NFR-REL-03** | Backup & Recovery | Documented `pg_dump` script before demo | Automated daily backups, RPO `≤ 24 h`, RTO `≤ 4 h`, quarterly restore drill | Restore verification log |
| **NFR-REL-04** | Graceful Degradation | Email outage never blocks app submission/scheduling; friendly JSON error envelope (no stack traces) | + retry queue / dead-letter log | Fault-injection test |

## 5. Usability & Accessibility (`NFR-USE`)

| ID | Requirement | Target / Verification |
| :--- | :--- | :--- |
| **NFR-USE-01** | Responsive Viewports | Clean layout at `1280px+` (Desktop), `768px` (Tablet), `360–375px` (Mobile); zero horizontal overflow |
| **NFR-USE-02** | Mandatory UI States | Every async view implements: Loading skeleton/spinner, Empty state w/ CTA, Validation error, Server error w/ retry, Success feedback |
| **NFR-USE-03** | Dual-Layer Validation | Immediate inline client validation + authoritative server validation mapped to specific form fields |
| **NFR-USE-04** | Accessibility Baseline | WCAG 2.1 Level AA fundamentals: semantic landmarks, `<label>` bindings, visible keyboard focus, `≥ 4.5:1` text contrast |
| **NFR-USE-05** | Browser Compatibility | Latest 2 stable releases of Chrome, Edge, Firefox, Safari |

## 6. Data Privacy & Compliance (`NFR-PRIV`)

| ID | Requirement | Architectural Control |
| :--- | :--- | :--- |
| **NFR-PRIV-01** | Data Minimization | No unnecessary demographic/government-ID fields collected in MVP |
| **NFR-PRIV-02** | Role-Based Confidentiality | Separate DTO mappers prevent internal notes/feedback leakage to Applicants |
| **NFR-PRIV-03** | Explicit Consent Capture | `privacy_consent_at` timestamp persisted on applicant registration |
| **NFR-PRIV-04** | Retention & Deletion Readiness | `deleted_at` soft-delete + anonymization design ready for GDPR / India DPDP Act 2023 pending legal policy (`DEC-09`) |
| **NFR-PRIV-05** | Synthetic Dev/Demo Data | Seed script generates fictional names/emails/resumes only; zero real PII in Git or staging |

## 7. Maintainability & Observability (`NFR-MNT`)

| ID | Requirement | Target |
| :--- | :--- | :--- |
| **NFR-MNT-01** | Type Safety & Linting | TypeScript `strict: true`, ESLint + Prettier passing with `0` errors in CI |
| **NFR-MNT-02** | Structured Logging | JSON request logs (e.g., `pino` / `winston`) with correlation `request_id`, excluding credentials/cookies/PII |
| **NFR-MNT-03** | Health Endpoints | `GET /api/v1/health` (liveness) and `GET /api/v1/health/ready` (DB connectivity check) |
| **NFR-MNT-04** | Code Test Coverage | Target `≥ 70%` unit/integration coverage on critical backend domain services (Auth, RBAC, Applications, Resumes) |
