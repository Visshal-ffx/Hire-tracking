# HireTrack – UI/UX Design System & Responsive Wireframes

| Document Control | Details |
| :--- | :--- |
| **Document ID** | `HT-UIUX-001` |
| **Version** | `1.0` |
| **Status** | Documented Baseline *(Figma sync pending authorization)* |
| **Date** | 2026-12-23 |
| **CSS System** | Tailwind CSS utility tokens mapped below |

> **Figma Status:** No Figma account/plugin is currently connected. This document serves as the source of truth for building wireframes in Figma once authorized and implementing the React + Tailwind UI in Sprint 1.

---

## 1. Design Principles

- **Clarity Over Clutter:** High-signal dashboards showing next actions first (e.g., pending reviews, upcoming interviews).
- **Accessible by Default:** WCAG 2.1 AA contrast (`≥ 4.5:1` for body text), visible focus rings, semantic HTML, full keyboard navigation.
- **Role-Tailored Density:** Spacious, welcoming career portal for **Job Applicants**; compact, scannable tables/pipelines for **Recruiters**, **Hiring Managers**, and **Admins**.
- **Consistent State Feedback:** Every data view explicitly handles **Loading**, **Empty**, **Validation Error**, **Server Error (with retry)**, and **Success** states.

---

## 2. Design Tokens

### 2.1 Color Palette (Light Mode Baseline)

| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--color-brand-primary` | `#1D4ED8` | Primary CTAs, active nav, links (Blue 700 — AA contrast on white) |
| `--color-brand-primary-hover` | `#1E40AF` | Hover state for primary actions |
| `--color-brand-soft` | `#EFF6FF` | Active nav background, subtle callouts |
| `--color-surface-canvas` | `#F8FAFC` | App background canvas (Slate 50) |
| `--color-surface-card` | `#FFFFFF` | Cards, modals, tables, inputs |
| `--color-border-default` | `#E2E8F0` | Card/table dividers, input borders |
| `--color-text-primary` | `#0F172A` | Headings, primary data values (Slate 900) |
| `--color-text-secondary` | `#475569` | Labels, metadata, helper copy (Slate 600) |
| `--color-status-success` | `#15803D` / bg `#F0FDF4` | `SELECTED`, `PUBLISHED`, `COMPLETED`, `STRONG_YES` |
| `--color-status-warning` | `#B45309` / bg `#FFFBEB` | `UNDER_REVIEW`, `INTERVIEW_SCHEDULED`, conflict warning |
| `--color-status-danger` | `#B91C1C` / bg `#FEF2F2` | `REJECTED`, `CANCELLED`, destructive actions, form errors |
| `--color-status-neutral` | `#475569` / bg `#F1F5F9` | `DRAFT`, `CLOSED`, `NO_SHOW` |

### 2.2 Typography (`Inter` with System Sans Fallback)

| Role | Size / Line-Height | Weight | Usage |
| :--- | :--- | :---: | :--- |
| **Page Title (`H1`)** | `24px / 32px` | `700` | Screen headers |
| **Section Title (`H2`)** | `18px / 26px` | `600` | Card & modal titles |
| **Subsection (`H3`)** | `15px / 22px` | `600` | Table group / tab labels |
| **Body Default** | `14px / 20px` | `400` | Forms, table rows, paragraphs |
| **Body Emphasized** | `14px / 20px` | `500` | Nav items, field labels, primary table cell |
| **Caption / Badge** | `12px / 16px` | `500` | Status pills, timestamps, helper text |
| **Mono (`JetBrains Mono`/mono)** | `12px / 16px` | `500` | Job codes (`HT-JOB-0001`), IDs |

### 2.3 Spacing, Radius & Elevation

- **Base Grid:** `4px` (`4, 8, 12, 16, 20, 24, 32, 48px`). Card padding: `20–24px` desktop, `16px` mobile.
- **Border Radius:** Inputs/buttons `6px`, cards/dropdowns `8px`, modals `12px`, status pills `9999px`.
- **Breakpoints:** Mobile `< 768px` (single column, slide-out drawer nav) · Tablet `768px–1023px` (2-col grids, collapsible sidebar) · Desktop `≥ 1024px` (fixed `240px` sidebar + fluid content max `1280px`).

---

## 3. Reusable Component Inventory

- **Shell & Navigation:** `AppLayout` (Sidebar + Topbar + Notification Bell + User Menu), `MobileDrawer`, `Breadcrumbs`, `PageHeader`
- **Data Display:** `KpiCard`, `StatusBadge` (stage/job/interview maps), `DataTable` (server-side sort, pagination, empty/loading skeleton), `PipelineBoard` (optional desktop Kanban view), `Timeline` (stage history & audit trail)
- **Inputs & Forms:** `TextInput`, `Select`, `MultiTagInput` (skills), `Textarea`, `DateTimeTimezonePicker`, `FileDropzone` (`PDF`/`DOCX` ≤ 5 MB + progress + error state), `SearchFilterBar`
- **Feedback & Overlays:** `Toast`, `InlineAlert`, `Modal` / `ConfirmDialog`, `Drawer` (quick candidate preview), `SkeletonLoader`, `EmptyState`, `ErrorBoundary`

---

## 4. Sitemap & Role-Based Navigation

```text
Public (Unauthenticated)
├── /jobs                        (Job Listings + Search & Filters)
├── /jobs/:id                    (Job Details + "Apply Now" CTA)
├── /login                       (Shared Login)
└── /register                    (Applicant Self-Registration + Privacy Consent)

Job Applicant (/applicant/*)
├── /applicant/dashboard         (Active Applications KPIs + Upcoming Interviews)
├── /applicant/applications      (My Applications & Status Tracker + Withdraw)
├── /applicant/interviews        (My Interview Schedule)
├── /applicant/profile           (Profile Details + Resume Upload/List)
└── /notifications               (Shared Notification Center)

HR / Recruiter (/recruiter/*)
├── /recruiter/dashboard         (KPIs, Stage Funnel, Upcoming Interviews)
├── /recruiter/jobs              (Jobs Table + Create/Edit/Publish/Close)
├── /recruiter/applications      (Pipeline Table / Filterable View)
├── /recruiter/applications/:id  (Resume Viewer, Stage Controls, Notes, History, Interviews)
├── /recruiter/candidates        (Searchable Candidate Directory)
├── /recruiter/interviews        (Schedule, Reschedule, Cancel, Status)
└── /recruiter/reports           (Filters + Funnel Charts + CSV Export)

Hiring Manager (/hm/*)
├── /hm/dashboard                (Assigned Jobs KPIs + Pending Feedback Count)
├── /hm/jobs                     (Assigned Jobs Only)
├── /hm/applications             (Candidates for Assigned Jobs)
├── /hm/applications/:id         (Scoped Profile, Resume Download, Notes)
└── /hm/interviews               (Assigned Interviews + Submit Feedback Form)

System Administrator (/admin/*)
├── /admin/dashboard             (System Overview KPIs)
├── /admin/users                 (Create/Edit/Deactivate Internal & Applicant Users)
├── /admin/departments           (Master Data CRUD)
├── /admin/audit-logs            (Read-Only Filterable Audit Log Table)
└── (Links to Recruiter operational/report views as Admin override)
```

---

## 5. Responsive Wireframes (Desktop Baseline + Mobile Behavior)

### 5.1 Job Applicant Dashboard (`/applicant/dashboard`)
```text
+----------------------------------------------------------------------+
| [HireTrack]          [Browse Jobs]           [Bell (2)] [Avatar v]   |
+----------------------------------------------------------------------+
| Welcome back, <Name>                           [Browse Open Roles]   |
|                                                                      |
| +-----------------+ +-----------------+ +--------------------------+ |
| | Active Apps: 3  | | Interviews: 1   | | Saved Resumes: 2         | |
| +-----------------+ +-----------------+ +--------------------------+ |
|                                                                      |
| UPCOMING INTERVIEW (if any)                                          |
| +------------------------------------------------------------------+ |
| | Tech Round 1 — Backend Engineer  | Dec 28, 10:30 AM IST | VIDEO  | |
| | [Join Link]                                     Status: SCHEDULED| |
| +------------------------------------------------------------------+ |
|                                                                      |
| MY APPLICATIONS                                                      |
| +------------------------------------------------------------------+ |
| | Role                 | Applied    | Status             | Action  | |
| | Backend Engineer     | Dec 20     | [INTERVIEW SCHED.] | View    | |
| | UI Designer          | Dec 18     | [UNDER REVIEW]     | Withdraw| |
| +------------------------------------------------------------------+ |
+----------------------------------------------------------------------+
Mobile (<768px): Topbar collapses to hamburger; KPI cards stack 1-col;
table converts to stacked application cards with full-width View button.
```

### 5.2 HR / Recruiter Dashboard (`/recruiter/dashboard`)
```text
+------------------+---------------------------------------------------+
| [HireTrack]      | Search candidates/jobs...   [Bell (5)] [Rec v]    |
| > Dashboard      +---------------------------------------------------+
|   Jobs           | Recruitment Overview      [+ Create Job] [Export] |
|   Applications   | +-----------+ +-----------+ +--------+ +--------+ |
|   Candidates     | | TotalJob:8| | Active: 6 | | Apps:48| | Int: 9 | |
|   Interviews     | +-----------+ +-----------+ +--------+ +--------+ |
|   Reports        | +-----------+ +-----------+ +--------+ +--------+ |
|                  | | Review:12 | | Short: 8  | | Sel: 4 | | Rej: 5 | |
|                  | +-----------+ +-----------+ +--------+ +--------+ |
|                  |                                                   |
|                  | STAGE-WISE STATS (7 Stages)       | UPCOMING INT. |
|                  | Applied       [########] 11       | Today 14:00   |
|                  | Under Review  [######  ] 12       | Alice / Tech1 |
|                  | Shortlisted   [####    ]  8       |               |
|                  | Int. Sched.   [###     ]  6       | Tomorrow 11:00|
|                  | Int. Comp.    [##      ]  2       | Bob / HR Rnd  |
|                  | Selected      [##      ]  4       |               |
|                  | Rejected      [##      ]  5       |               |
|                  +---------------------------------------------------+
|                  | RECENT APPLICATIONS                               |
|                  | Candidate | Job | Stage Badge | Action (Review)   |
+------------------+---------------------------------------------------+
Mobile: Sidebar → drawer; Funnel & Upcoming Interviews stack vertically.
```

### 5.3 Hiring Manager Dashboard (`/hm/dashboard`)
```text
+------------------+---------------------------------------------------+
| [HireTrack]      | Assigned Roles Overview     [Bell (1)] [HM v]     |
| > Dashboard      +---------------------------------------------------+
|   My Jobs        | +----------------+ +--------------+ +-----------+ |
|   Candidates     | | Assigned: 2    | | Shortlisted:5| | Feedback  | |
|   Interviews     | |                | |              | | Pending: 2| |
|                  | +----------------+ +--------------+ +-----------+ |
|                  |                                                   |
|                  | ACTION REQUIRED: PENDING INTERVIEW FEEDBACK       |
|                  | +-----------------------------------------------+ |
|                  | | Priya S. | Backend Engineer | [Submit Feedback| |
|                  | +-----------------------------------------------+ |
|                  |                                                   |
|                  | ASSIGNED JOB PIPELINES                            |
|                  | | Job Code | Title | Applied | Shortlist | View | |
+------------------+---------------------------------------------------+
```

### 5.4 System Administrator Dashboard (`/admin/dashboard`)
```text
+------------------+---------------------------------------------------+
| [HireTrack]      | System Administration       [Bell (0)] [Admin v]  |
| > Dashboard      +---------------------------------------------------+
|   Users & Roles  | +-----------+ +-----------+ +--------+ +--------+ |
|   Departments    | | Users: 14 | | Active:13 | | Jobs:6 | | Apps:48| |
|   Audit Logs     | +-----------+ +-----------+ +--------+ +--------+ |
|   Jobs (All)     |                                                   |
|   Reports        | QUICK USER BREAKDOWN      | RECENT AUDIT EVENTS   |
|                  | Admin: 1 | Recruiter: 2   | ROLE_CHANGED  2m ago  |
|                  | HM: 2    | Applicant: 9   | JOB_PUBLISHED 1h ago  |
|                  | [+ Provision User]        | RESUME_DL     2h ago  |
+------------------+---------------------------------------------------+
```
