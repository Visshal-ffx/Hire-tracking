# HireTrack – Recruiter Interface Specifications (Screens 07–09)

| Control | Details |
| :--- | :--- |
| **Document ID** | `HT-UX-REC-001` |
| **Task** | Task 03 – Website Wireframe & Interface Design |
| **Version** | `1.0` |
| **Screens Covered** | `07 Recruiter Dashboard` · `08 Candidate Management Pipeline` · `09 Interview Scheduling` |
| **SRS Alignment** | [HireTrack_SRS_V1.0.md](../../HireTrack_SRS_V1.0.md) · [HIRETRACK_MASTER_RULES.md](../../HIRETRACK_MASTER_RULES.md) |

> **Pipeline Stage Reconciliation (`DEC-04`):** Task 03's prompt listed 6 pipeline labels (`New Applications`, `Under Review`, `Shortlisted`, `Interview Scheduled`, `Selected`, `Rejected`). Per the governing **Master Rules §3.E** and **SRS V1.0**, the pipeline MUST support **7 canonical stages**: `Applied (New)`, `Under Review`, `Shortlisted`, `Interview Scheduled`, **`Interview Completed`**, `Selected`, and `Rejected`. All designs and the interactive prototype include all **7 stages** so nothing conflicts with the SRS.

---

### Screen 07: Recruiter Dashboard (`/recruiter/dashboard`)
- **Purpose:** Operational command center displaying **all 9 required Master Rule KPIs** (`HIRETRACK_MASTER_RULES.md §3.G`).
- **Elements:**
  - Sidebar nav (`Dashboard`, `Pipeline`, `Interviews`, `Jobs [note]`, `Reports [note]`) + Topbar (`Global Search`, `Notifications Bell`, **Recruiter Profile** menu).
  - **Quick Actions:** `+ Create Job Opening`, `View Pipeline`, `Schedule Interview`.
  - **KPI Cards Row 1 (Jobs & Volume):** Total Job Postings, Active Job Postings, Total Applications, Pending / Under Review Applications.
  - **KPI Cards Row 2 (Decisions & Activity):** Shortlisted Candidates, Upcoming Scheduled Interviews, **Selected Candidates**, **Rejected Applications**.
  - **Recruitment Performance Overview:** Horizontal **7-Stage Funnel Bar Chart** (`Applied → Under Review → Shortlisted → Interview Scheduled → Interview Completed → Selected / Rejected`) — clickable bars jump to Screen 08 pre-filtered by stage!
  - **Recent Application Activity Feed** + **Upcoming Interviews Preview** (click → Screen 09).
- **States:** Loading skeletons, Empty ("No applications received yet → Publish a Job"), Error banner w/ Retry.

### Screen 08: Candidate Management Pipeline (`/recruiter/applications`)
- **Purpose:** Visually intuitive, fast stage-based candidate management fulfilling `FR-APP-03..05`, `FR-CAND-02..03`, and `FR-RES-04`.
- **Elements:**
  - **Toolbar:** Candidate search (name/email/skill), **Job Filter**, **Stage Filter**, **View Toggle (`Board / Kanban` ↔ `Table / List`)**, result counter.
  - **7-Column Kanban Board** (`Applied (New)`, `Under Review`, `Shortlisted`, `Interview Scheduled`, `Interview Completed`, `Selected`, `Rejected`) with column count badges.
  - **Candidate Cards:** Avatar initials, name, target job title/code, key skill chips, applied date, semantic status badge, quick actions (**Resume**, **Move Stage**, **Schedule Interview**, **View Details**).
  - **Slide-Over Candidate Detail Drawer:** Profile summary (education, experience, skills, contact), **Authorized Resume Download** button (notes pre-signed URL security), **Internal Recruiter Notes** composer (clearly marked *"Internal Only — Hidden from Candidate"*), **Stage Transition Control** (enforces mandatory internal **rejection reason code** when moving to `Rejected`), and **Immutable Stage History Timeline**.
  - **Confirmation Dialog:** Triggered for `Rejected` (requires reason code per `BR-10`) and backward stage corrections (requires note).
- **States:** Column empty dashed placeholder, Search zero-match empty state, Loading skeleton cards, Stage-update Toast confirmation, Error rollback banner.

### Screen 09: Interview Scheduling Interface (`/recruiter/interviews`)
- **Purpose:** Schedule, reschedule, cancel, and track interviews fulfilling `FR-INT-01..04` (`DEC-07` soft conflict check).
- **Elements:**
  - **View Toggle:** `Upcoming List` ↔ `Calendar Month Grid` (visual agenda highlighting dates with scheduled interviews).
  - **Schedule Interview Form / Modal:** Candidate & Application selector (shows candidate info + job position), Round Title (e.g., *Technical Round 1*), **Interview Date**, **Interview Start Time** & Duration, **Timezone** (IANA selector, UTC stored), **Interview Type / Mode** (`Video`, `In-Person`, `Phone`), **Location / Meeting Link** (`https://` validated), **Assigned Interviewer** (HM/Recruiter), Candidate Instructions.
  - **Soft Conflict Warning Banner (`DEC-07`):** Inline amber alert automatically shown if the selected interviewer already has an overlapping slot — warns clearly while permitting intentional override.
  - **Upcoming Interviews List / Cards:** Candidate, Job, Round, Date/Time + TZ, Mode badge, Meeting link/location, Interviewer, Status badge (`SCHEDULED`, `RESCHEDULED`, `COMPLETED`, `CANCELLED`, `NO_SHOW`), actions: **Reschedule**, **Cancel** (opens reason dialog), **Mark Completed**.
  - **Scheduling Confirmation:** Summary receipt toast + immediate list/calendar refresh.
- **States:** Loading skeletons, Empty day/list state ("No interviews scheduled → Schedule Interview"), Validation errors (past time / missing link / cancel without reason), Success toast.
