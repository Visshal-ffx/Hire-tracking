# HireTrack – Implemented Database Relationships (`hiretrack_db`)

| Control | Details |
| :--- | :--- |
| **Document ID** | `HT-DB-REL-IMPL-001` |
| **Task** | Task 05 – Database Implementation |
| **Companion Schema** | [database-schema.md](./database-schema.md) |

## All 9 Required Relationships

| # | Relationship | Foreign Key Column | Cardinality | `ON DELETE` | `ON UPDATE` | Integrity Rationale |
| :-: | :--- | :--- | :-: | :---: | :---: | :--- |
| 1 | `users` → `jobs` | `jobs.recruiter_id → users.id` | `1 : N` | `RESTRICT` | `CASCADE` | Prevents deleting a recruiter who owns historical job postings |
| 2 | `users` → `candidates` | `candidates.user_id → users.id` (`UNIQUE`) | `1 : 1` | `RESTRICT` | `CASCADE` | Exactly one candidate profile per candidate user account |
| 3 | `candidates` → `applications` | `applications.candidate_id → candidates.id` | `1 : N` | `RESTRICT` | `CASCADE` | Preserves candidate application history; blocks orphaned apps |
| 4 | `jobs` → `applications` | `applications.job_id → jobs.id` | `1 : N` | `RESTRICT` | `CASCADE` | Preserves hiring records per job; close job instead of hard-deleting |
| 5 | `candidates` → `resumes` | `resumes.candidate_id → candidates.id` | `1 : N` | `RESTRICT` | `CASCADE` | Candidate can maintain multiple resume uploads over time |
| 6 | `applications` → `interviews` | `interviews.application_id → applications.id` | `1 : N` | `RESTRICT` | `CASCADE` | Supports multiple interview rounds per application |
| 7 | `users` → `interviews` | `interviews.recruiter_id → users.id` | `1 : N` | `RESTRICT` | `CASCADE` | Tracks recruiter/interviewer owning each interview schedule |
| 8 | `users` → `recruiter_notes` | `recruiter_notes.recruiter_id → users.id` | `1 : N` | `RESTRICT` | `CASCADE` | Attributes every private note to its author |
| 9 | `applications` → `recruiter_notes` | `recruiter_notes.application_id → applications.id` | `1 : N` | `RESTRICT` | `CASCADE` | Keeps internal recruiter observations attached to the application |

*Optional Link:* `resumes.application_id → applications.id` (`ON DELETE SET NULL`) attaches a resume snapshot optionally without forcing deletion if an application row is ever detached.

## Visual Summary

```mermaid
erDiagram
    users ||--o{ jobs : "creates (recruiter_id)"
    users ||--o| candidates : "profile (user_id UK)"
    candidates ||--o{ applications : "submits"
    jobs ||--o{ applications : "receives"
    candidates ||--o{ resumes : "uploads"
    applications ||--o{ resumes : "links (opt)"
    applications ||--o{ interviews : "schedules"
    users ||--o{ interviews : "coordinates (recruiter_id)"
    users ||--o{ recruiter_notes : "authors"
    applications ||--o{ recruiter_notes : "annotated_by"
```
