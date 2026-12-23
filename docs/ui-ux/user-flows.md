# HireTrack – User Journeys & Navigation Flows

| Control | Details |
| :--- | :--- |
| **Document ID** | `HT-UX-FLOW-001` |
| **Task** | Task 03 – Website Wireframe & Interface Design |
| **Version** | `1.0` |
| **Alignment** | [HireTrack_Recruitment_Workflow.md](../../HireTrack_Recruitment_Workflow.md) · [HireTrack_SRS_V1.0.md](../../HireTrack_SRS_V1.0.md) |

---

## 1. Candidate End-to-End Journey

```mermaid
flowchart LR
    L0["Public Job Listing<br/>(Screen 04)"] --> JD["Job Details<br/>(Screen 05)"]
    REG["Candidate Registration<br/>(Screen 02)"] --> LOG["Login<br/>(Screen 01)"]
    LOG --> CD["Candidate Dashboard<br/>(Screen 03)"]
    CD --> L0
    JD -->|"Apply Now (Auth check)"| APP["Application Form<br/>(Screen 06)"]
    APP -->|"Submit OK"| CONF["Success Confirmation<br/>→ Track Status"]
    CONF --> CD
    CD --> INT["Upcoming Interviews &<br/>Application History"]
```

## 2. Recruiter End-to-End Journey

```mermaid
flowchart LR
    RLOG["Login<br/>(Screen 01)"] --> RD["Recruiter Dashboard<br/>(Screen 07)"]
    RD -->|"Create/Manage Jobs"| JOBS["Job Posting Management<br/>(Draft/Publish/Close)"]
    RD -->|"Review Applications"| PIPE["Candidate Management Pipeline<br/>(Screen 08 – 7 Stages)"]
    PIPE -->|"Move Stage:<br/>Under Review → Shortlisted"| PIPE
    PIPE -->|"Schedule Interview"| SCH["Interview Scheduling<br/>(Screen 09)"]
    SCH -->|"Confirm / Conflict Warn"| PIPE
    PIPE -->|"Interview Completed →<br/>Selected / Rejected"| RD
```

## 3. Master Screen Navigation Map

| From Screen | Trigger / Element | Destination | Role / Guard |
| :--- | :--- | :--- | :--- |
| `01 Login` | `Create candidate account` | `02 Registration` | Public |
| `01 Login` | `Forgot password?` | Reset Info Notice Modal | Public (`DEC-06` note) |
| `01 Login` | `Sign In` (Role Demo Switch in prototype) | `03 Candidate Dashboard` or `07 Recruiter Dashboard` | Role-gated |
| `02 Registration` | `Create Account` (valid) | `03 Candidate Dashboard` | Creates `APPLICANT` |
| `03 Candidate Dashboard` | `Browse Jobs` / `View All` | `04 Job Listing` | Auth / Public |
| `03 Candidate Dashboard` | Job card click | `05 Job Details` | Public |
| `04 Job Listing` | `View Details` / card title | `05 Job Details` | Public |
| `04 Job Listing` | `Apply Now` | `06 Application Form` | Redirects to `01` if guest |
| `05 Job Details` | `Apply Now` | `06 Application Form` | Auth `APPLICANT` |
| `06 Application Form` | `Submit Application` (valid) | Success State → `03 Candidate Dashboard` | Auth `APPLICANT` |
| `07 Recruiter Dashboard` | `View Pipeline` / stage KPI card | `08 Pipeline` (pre-filtered by stage) | `RECRUITER`/`ADMIN` |
| `07 Recruiter Dashboard` | `Schedule Interview` / `Upcoming` | `09 Interview Scheduling` | `RECRUITER`/`ADMIN` |
| `08 Pipeline` | Candidate card `Schedule Interview` | `09 Interview Scheduling` (pre-filled) | `RECRUITER`/`ADMIN` |
| `08 Pipeline` | Move stage selector / arrow | Updates stage + logs history + Toast | `RECRUITER`/`ADMIN` |
| `09 Interview Scheduling` | `Confirm Schedule` / `Reschedule` / `Cancel` | Updates list/calendar + Toast | `RECRUITER`/`ADMIN` |

## 4. Required Application States Per Screen

Every screen includes designed behavior for:
1. **Default / Populated** — realistic synthetic demonstration records.
2. **Loading** — subtle skeleton shimmer cards/rows matching content shape (no jarring full-page spinners where layout exists).
3. **Empty** — friendly icon, concise explanation, and one clear primary CTA (e.g., *"No applications match your filters → Clear Filters"*).
4. **Error** — inline field validation messages (`border-danger` + icon + clear fix instruction) and banner/toast for API failures with `Retry`.
5. **Success** — toast banner or confirmation view (e.g., `Screen 06` application receipt with application reference ID).
