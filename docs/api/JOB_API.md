# HireTrack – Job API (`/api/v1/jobs`)

| Method | Endpoint | Auth | Required Role / Scope |
| :--- | :--- | :---: | :--- |
| `GET` | `/jobs` | Public* | Public sees `PUBLISHED` only; internal sees scoped `DRAFT`/`PUBLISHED`/`CLOSED` |
| `GET` | `/jobs/:id` | Public* | Public: `PUBLISHED` only; HM: assigned; Recruiter: own company; Admin: all |
| `POST` | `/jobs` | Required | `RECRUITER`, `ADMIN` |
| `PATCH` | `/jobs/:id` | Required | Owning company `RECRUITER`, `ADMIN` |
| `DELETE` | `/jobs/:id` | Required | Owning company `RECRUITER`, `ADMIN` (soft delete) |
| `GET` | `/jobs/:id/applications` | Required | Owning company `RECRUITER`, `ADMIN`, assigned `HIRING_MANAGER` |

### `GET /jobs`
- **Query Params:** `q`, `category_id`, `department_id`, `location_id`, `work_mode`, `employment_type`, `status` (internal only), `exp_min`, `exp_max`, `salary_min`, `sort` (`newest|deadline`), `page`, `limit`.
- **Response `200`:** Paginated job cards (`id`, `job_code`, `title`, `company`, `department`, `category`, `location`, `employment_type`, `experience_min_years`, `experience_max_years`, `salary_min`, `salary_max`, `salary_currency`, `status`, `application_deadline`, `skills[]`).

### `POST /jobs`
- **Body:** `{ "title": "Senior Backend Engineer", "department_id": "uuid", "category_id": "uuid", "location_id": "uuid", "hiring_manager_user_id": "uuid", "description": "...", "eligibility_criteria": "...", "employment_type": "FULL_TIME", "experience_min_years": 3, "experience_max_years": 5, "salary_min": 1800000, "salary_max": 2600000, "salary_currency": "INR", "application_deadline": "2027-01-20", "skill_ids": ["uuid"] }`.
- **Validation:** `salary_min <= salary_max`; `experience_min_years <= experience_max_years`; `status` defaults to `DRAFT`.
- **Response `201`:** Created job with unique `job_code`.

### `PATCH /jobs/:id`
- Supports updating fields and lifecycle status transitions (`DRAFT → PUBLISHED → CLOSED`). Publishing stamps `published_at` and validates future deadline & required fields. Closing sets `closed_at` (blocks new apps; keeps in-flight apps active). Logs `JOB_STATUS_CHANGED` in `audit_logs`.

### `DELETE /jobs/:id`
- Soft-deletes job (`deleted_at = NOW()`). If active applications exist, sets `status = 'CLOSED'` instead of destroying references.

### `GET /jobs/:id/applications`
- Paginated applications for `:id` filterable by `status` (7 SRS stages) and `q`. **`CANDIDATE` → `403`**.
