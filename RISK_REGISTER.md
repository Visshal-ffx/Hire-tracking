# HireTrack – Risk Register

| Document Control | Details |
| :--- | :--- |
| **Document ID** | `HT-RISK-001` |
| **Version** | `1.0` |
| **Status** | Active — Pre-Development Baseline |
| **Date** | 2026-12-23 |
| **Review Cadence** | Twice weekly during Sprint 1–2 / every milestone gate |

## Scoring Scale

- **Likelihood (L):** `1` Rare, `2` Unlikely, `3` Possible, `4` Likely, `5` Almost Certain
- **Impact (I):** `1` Negligible, `2` Minor, `3` Moderate, `4` Major, `5` Critical
- **Risk Score (`L × I`):** `1–4` Low · `5–9` Medium · `10–14` High · `15–25` Critical

## Active Risk Log

| ID | Category | Risk Description | L | I | Score | Rating | Mitigation Plan | Contingency Plan | Owner | Status |
| :--- | :--- | :--- | :-: | :-: | :-: | :---: | :--- | :--- | :--- | :---: |
| **RSK-01** | Scope | **Scope creep across 9 modules in a 15-day sprint** dilutes quality and blocks core workflows. | 4 | 4 | **16** | Critical | Enforce strict MVP boundary (`PROJECT_OBJECTIVES.md §8.1`); freeze requirements at M1; deliver core E2E flow before polish. | Move CSV export, Kanban view, or email sending to Phase 1.1; protect Auth + Job + Resume + App + Interview core. | TPM | Open |
| **RSK-02** | Security | **Insecure resume upload or public bucket exposure** leads to malware upload or candidate PII breach. | 3 | 5 | **15** | Critical | Server-side extension + MIME/magic-byte + `5 MB` cap; UUID filenames; private S3/MinIO bucket; short-lived signed URLs; no execution from web root. | Temporarily restrict uploads to admin/demo reviewers or disable direct inline preview (`Content-Disposition: attachment` only) until AV scan added. | ARCH | Open |
| **RSK-03** | Security | **Cross-role data leakage** (Applicants viewing internal notes/feedback, HMs seeing unassigned jobs). | 3 | 5 | **15** | Critical | Separate API DTOs/serializers per role; enforce RBAC + ownership checks in backend middleware; run negative RBAC test matrix before release. | Block deployment until all Critical/High authorization defects are resolved and re-tested. | ARCH / QA | Open |
| **RSK-04** | Tooling | **Missing local development toolchain** (`git`, `node`, `npm`, `docker`, `psql` not installed on workstation) delays Sprint 1 kickoff. | 5 | 4 | **20** | Critical | Install `Git`, `Node.js 20 LTS`, and `Docker Desktop` (or native PostgreSQL 16) before Day 5; verify via checklist in `README.md`. | Use free-tier cloud dev workspace or managed PostgreSQL dev instance (with Sponsor approval) while local machine is configured. | TPM / BE | **Active Blocker** |
| **RSK-05** | Governance | **Unresolved critical decisions (`DEC-01`–`DEC-12`)** cause mid-sprint schema/API rework. | 3 | 4 | **12** | High | Lock proposed defaults in `DECISION_LOG.md` at M1 sign-off before coding starts. | Escalate open `DEC-*` to PO within 24 hours; pause dependent module only rather than entire team. | PO / TPM | Open |
| **RSK-06** | Integration | **External integrations unauthorized** (GitHub, Figma, Postman, AWS, email provider) stall collaboration and deployment. | 4 | 3 | **12** | High | Request authorizations upfront; keep portable Markdown plans (`UI_UX_DESIGN_SYSTEM.md`, local MinIO) ready for immediate sync. | Deliver demo on approved free-tier hosting with local/in-app notifications if AWS/SMTP accounts are delayed. | PO / TPM | Open |
| **RSK-07** | Compliance | **Undefined PII retention & jurisdiction rules** (GDPR / India DPDP Act 2023) before live external candidate intake. | 3 | 4 | **12** | High | Use **synthetic data only** during dev/demo (`ASM-04`); include privacy consent notice & soft-delete/anonymization-ready columns in schema. | Do not open portal to real external applicants until legal/HR signs off on `DEC-09`. | PO / Legal | Open |
| **RSK-08** | Functional | **Timezone confusion in interview scheduling** causes missed interviews across regions. | 3 | 3 | **9** | Medium | Store all timestamps as `TIMESTAMPTZ` (UTC) in PostgreSQL; store explicit IANA timezone per interview; always display timezone suffix in UI/alerts. | Default UI display to single organization timezone with explicit UTC tooltip. | BE / FE | Open |
| **RSK-09** | Quality | **Duplicate applications or inconsistent stage transitions** under concurrent requests. | 2 | 4 | **8** | Medium | Database `UNIQUE (job_id, candidate_id)` constraint; explicit backend state-transition table inside SQL transactions. | Return HTTP `409 Conflict` with clear reload prompt; add automated concurrency test in QA. | BE | Open |
| **RSK-10** | Cost | **Accidental paid cloud/service charges** (AWS RDS, SES, third-party SaaS). | 2 | 3 | **6** | Medium | Enforce zero-cost local Docker stack; require written Sponsor approval before creating paid cloud resources; set billing alerts if AWS account is activated. | Shut down non-essential cloud environments immediately after demo. | TPM / ARCH | Open |
| **RSK-11** | Architecture | **Single-point-of-failure knowledge / bus factor** in a small 3–5 person team. | 3 | 3 | **9** | Medium | Keep comprehensive ADRs, schema docs, API contracts, and mandatory peer PR reviews so any engineer can cover another module. | Rebalance tasks daily via `TASK_TRACKER.md` updates. | TPM | Open |
| **RSK-12** | Operations | **Email notification failures block core user actions** if SMTP times out or errors. | 3 | 3 | **9** | Medium | Persist application/stage/interview transaction first; dispatch email asynchronously via adapter; always write in-app notification row. | Disable email adapter flag (`EMAIL_ENABLED=false`) and rely on in-app notifications until SMTP is stable. | BE | Open |

## Escalation Rules

- Any **Critical (`15–25`)** risk requires active daily mitigation tracking and Sponsor visibility.
- Any **High (`10–14`)** risk unresolved for > 48 hours escalates from TPM to Project Sponsor.
- Closed risks remain in the register (status updated to `Mitigated` or `Closed` with evidence) for auditability.
