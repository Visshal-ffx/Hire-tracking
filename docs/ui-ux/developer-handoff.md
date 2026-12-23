# HireTrack – UI/UX Developer Handoff Package

| Control | Details |
| :--- | :--- |
| **Document ID** | `HT-UX-HANDOFF-001` |
| **Task** | Task 03 – Phase 9: Development Handoff |
| **Version** | `1.0` |
| **Target Stack** | React 18+ · Vite · TypeScript (`strict`) · Tailwind CSS · Express · PostgreSQL 16 (`DEC-01`) |

---

## 1. Handoff Artifact Index

| # | Deliverable | Location / Status |
| :-: | :--- | :--- |
| 1 | **Figma Design File Link** | **Not Yet Available** — Figma integration not connected (`antigravity-plugins-partners/plugin/figma`) |
| 2 | **Figma Prototype Link** | **Not Yet Available** — Temporary clickable alternative below |
| 3 | **Clickable Interactive Prototype** | [prototype/index.html](../../prototype/index.html) (`styles.css` + `app.js` — zero external deps, synthetic data) |
| 4 | **Design System & Tokens** | [design-system.md](./design-system.md) |
| 5 | **Candidate Screen Specs (01–06)** | [candidate-interface.md](./candidate-interface.md) |
| 6 | **Recruiter Screen Specs (07–09)** | [recruiter-interface.md](./recruiter-interface.md) |
| 7 | **User Journeys & Navigation Map** | [user-flows.md](./user-flows.md) |
| 8 | **Responsive Guidelines (1440/1280/768/375)** | [responsive-guidelines.md](./responsive-guidelines.md) |
| 9 | **Reusable Component Specs (17)** | [component-specifications.md](./component-specifications.md) |
| 10 | **Design QA Review** | [design-review.md](./design-review.md) |

---

## 2. Tailwind Config Token Mapping (`tailwind.config.ts`)

Map CSS variables from `prototype/styles.css` / `design-system.md` directly into Tailwind theme colors:
- `primary`: `700: #1D4ED8`, `800: #1E40AF`, `50: #EFF6FF`
- `accent`: `600: #0F766E`, `50: #F0FDFA`
- `canvas`: `#F8FAFC` · `surface`: `#FFFFFF` · `muted`: `#F1F5F9` · `border`: `#E2E8F0`
- `semantic`: `success #15803D`, `warning #B45309`, `danger #B91C1C`, `info #0369A1`
- `fontFamily`: `sans: ['Inter', ...defaultTheme.fontFamily.sans]`, `mono: ['JetBrains Mono', ...defaultTheme.fontFamily.mono]`

---

## 3. Interaction & Form Validation Handoff Matrix

| Screen / Form | Frontend Validation (Zod Hints) | Backend Authoritative Endpoint | Key Error Codes |
| :--- | :--- | :--- | :--- |
| **01 Login** | Valid email, non-empty password | `POST /api/v1/auth/login` | `401` (generic), `429` (rate limit) |
| **02 Register** | Name ≥2 chars, email, phone, strong pw (`8+`, U/l/d/s), confirm match, consent checked, optional `.pdf/.docx ≤5 MB` | `POST /api/v1/auth/register` | `400`, `409` (dup email), `413`/`415` (file) |
| **04 Jobs Listing** | Debounced search `300ms`, bounded `limit ≤ 100` | `GET /api/v1/jobs` | `400` invalid filter |
| **06 Apply Form** | Valid owned resume required, URL `https://` check | `POST /api/v1/resumes` → `POST /api/v1/applications` | `400` (closed), `403` (foreign resume), `409` (duplicate) |
| **08 Move Stage** | Reason code required if `REJECTED`; note required on backward correction | `PATCH /api/v1/applications/:id/stage` | `400`, `403` (HM/Applicant) |
| **08 Notes** | Non-empty text | `POST /api/v1/applications/:id/notes` | `403` (Applicant) |
| **09 Schedule** | Future UTC date/time, valid IANA TZ, `https://` link or address, cancel reason | `POST /api/v1/interviews`, `PATCH /api/v1/interviews/:id/status` | `400`; `201` w/ `warnings[]` on soft conflict (`DEC-07`) |

---

## 4. Developer Implementation Guardrails
1. **Never rely on frontend hiding alone** — every protected route MUST verify JWT cookie + Role + Ownership on Express middleware.
2. **Do not build Phase 1.1 UI Assumption features (`Save Job`, `Recently Viewed`, extra `questions`)** into PostgreSQL schema unless Product Owner approves changing `DATABASE_SCHEMA.md`.
3. **Never copy `prototype/app.js` synthetic data** into production runtime code; keep synthetic fixtures strictly inside `database/seeds/`.
4. **Always build all 5 async UI states** (`Loading`, `Empty`, `Validation Error`, `Server Error`, `Success`).
5. **Reconcile Admin & Hiring Manager screens** (documented in `docs/UI_UX_DESIGN_SYSTEM.md §5.3–5.4`) alongside these 9 Candidate/Recruiter screens during Days 6–7 Frontend Development.
