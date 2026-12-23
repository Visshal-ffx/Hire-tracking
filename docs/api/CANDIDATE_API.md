# HireTrack – Candidate API (`/api/v1/candidates`)

| Method | Endpoint | Auth | Required Role / Scope |
| :--- | :--- | :---: | :--- |
| `GET` | `/candidates` | Required | `ADMIN`, `RECRUITER` (company-scoped apps), `HIRING_MANAGER` (assigned jobs) |
| `GET` | `/candidates/:id` | Required | `ADMIN`, `RECRUITER`, `HIRING_MANAGER` (assigned), or owning `CANDIDATE` |
| `POST` | `/candidates` | Required | `ADMIN` / `RECRUITER` (internal onboarding) or owning user if profile uninitialized |
| `PATCH` | `/candidates/:id` | Required | Owning `CANDIDATE` or `ADMIN` |
| `GET` | `/candidates/:id/profile` | Required | Same scope as `GET /candidates/:id` |
| `GET` | `/candidates/:id/applications` | Required | Owning `CANDIDATE` (Safe DTO), `RECRUITER`/`ADMIN`, `HIRING_MANAGER` (assigned) |

### `GET /candidates`
- **Query Params:** `q` (name/email/skill), `skill`, `job_id`, `status`, `page`, `limit`.
- **Response `200`:** Paginated summaries (`id`, `full_name`, `email`, `current_location`, `headline`, `total_experience_years`, `profile_completion_pct`, `skills[]`, `application_count`). **Never leaks other companies' applicants.**

### `GET /candidates/:id` & `GET /candidates/:id/profile`
- Returns candidate identity (`GET /:id`) or expanded profile (`/:id/profile`: `candidate_profiles`, `candidate_skills`, `candidate_education`, `candidate_experience`, `candidate_certifications`, plus `tags` **stripped for `CANDIDATE` role**).
- **Errors:** `403 FORBIDDEN` (another candidate / unassigned HM), `404 CANDIDATE_NOT_FOUND`.

### `POST /candidates`
- **Body:** `{ "user_id"?, "phone"?, "current_location"?, "headline"?, "summary"?, "total_experience_years"?, "skills"?: [] }`.
- **Response `201`:** Created candidate record (`409` if candidate already exists for `user_id`).

### `PATCH /candidates/:id`
- **Validation:** `https://` URLs only (`linkedin_url`, `portfolio_url`); `total_experience_years >= 0`; recomputes `profile_completion_pct` server-side (`0–100`).
- **Response `200`:** Updated candidate & profile.

### `GET /candidates/:id/applications`
- **Role Safety (`BR-07`):** Returns **Candidate-Safe DTO** to `CANDIDATE` (strips `rejection_reason_code`, `internal_note`, recruiter metadata).
