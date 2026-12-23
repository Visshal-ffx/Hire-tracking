# HireTrack – Interview Management API (`/api/v1/interviews`)

| Method | Endpoint | Auth | Required Role / Scope |
| :--- | :--- | :---: | :--- |
| `POST` | `/interviews` | Required | `RECRUITER` (company-scoped), `ADMIN` |
| `GET` | `/interviews` | Required | `RECRUITER` (company), `ADMIN`, `HIRING_MANAGER` (participant/assigned), `CANDIDATE` (own) |
| `GET` | `/interviews/:id` | Required | Role-scoped (feedback stripped for `CANDIDATE`) |
| `PATCH` | `/interviews/:id` | Required | `RECRUITER` (company-scoped), `ADMIN` |
| `DELETE` | `/interviews/:id` | Required | `RECRUITER` (company-scoped), `ADMIN` (cancels w/ reason) |
| `POST` | `/interviews/:id/feedback` | Required | Assigned `interview_participants` (`INTERVIEWER`/`PANELIST`) |

### `POST /interviews`
- **Body:** `{ "application_id": "uuid", "round_id"?: "uuid", "interview_type": "VIDEO", "scheduled_start": "2026-12-28T05:00:00Z", "scheduled_end": "2026-12-28T05:45:00Z", "timezone": "Asia/Kolkata", "meeting_link_or_location": "https://meet.example.com/ht-101", "participant_user_ids": ["uuid"], "candidate_instructions"?: "..." }`.
- **Rules:**
  - `scheduled_end > scheduled_start`; valid IANA timezone (`BR-11`).
  - Checks active overlaps for each participant — returns **soft warning** `warnings: [{ code: "INTERVIEWER_CONFLICT", participant_id, conflicting_interview_id }]` without blocking (`DEC-07`).
  - Atomic TX (`DBR-TX03`): inserts `interviews`, `interview_participants`, transitions application to `INTERVIEW_SCHEDULED` (plus history row), notifies candidate & interviewers.
- **Response `201`:** Created interview + `warnings[]`.

### `GET /interviews` & `GET /interviews/:id`
- Filters: `status`, `application_id`, `job_id`, `from`, `to`, `page`, `limit`.
- **DTO Isolation (`BR-07`):** `CANDIDATE` never receives `interview_feedback` or internal ratings.

### `PATCH /interviews/:id`
- Reschedules time/date/mode/link/participants (increments `rescheduled_count`, sets `status='RESCHEDULED'` if time changed, notifies participants) OR marks `COMPLETED`/`NO_SHOW`/`CANCELLED` (`cancellation_reason` required when `CANCELLED`).

### `DELETE /interviews/:id`
- Performs logical cancellation (`status = 'CANCELLED'`, requires `?reason=` or body `cancellation_reason`) preserving interview audit record; notifies participants.

### `POST /interviews/:id/feedback`
- **Body:** `{ "rating": 4, "recommendation": "YES", "strengths": "...", "concerns": "...", "comments": "..." }`.
- **Validation:** `rating` integer `1–5`; `recommendation IN ('STRONG_YES','YES','NEUTRAL','NO','STRONG_NO')`. Upserts per `(interview_id, author_user_id)`. **`CANDIDATE` → `403`**.
