# HireTrack – Database Indexing Strategy

| Control | Details |
| :--- | :--- |
| **Document ID** | `HT-DB-IDX-001` |
| **Target Workload** | `≤ 50` concurrent MVP → `500+` concurrent / `100k+` applications production |

| Table | Index Definition | Type | Query / Access Pattern Served |
| :--- | :--- | :---: | :--- |
| `users` | `UNIQUE INDEX idx_users_email_lower ON users (LOWER(email))` | B-tree | Case-insensitive login & signup uniqueness |
| `refresh_tokens` | `INDEX idx_rt_user_active ON refresh_tokens (user_id) WHERE revoked_at IS NULL` | Partial | Fast revocation on logout / deactivation |
| `jobs` | `INDEX idx_jobs_pub_deadline ON jobs (status, application_deadline, published_at DESC) WHERE deleted_at IS NULL` | Partial Composite | Public `/jobs` listing & active filter |
| `jobs` | `INDEX idx_jobs_company_recruiter ON jobs (company_id, recruiter_id, status)` | Composite | Recruiter dashboard KPIs & company scoping |
| `jobs` | `INDEX idx_jobs_hm ON jobs (hiring_manager_user_id) WHERE hiring_manager_user_id IS NOT NULL` | Partial | Hiring Manager assigned-jobs scope guard |
| `candidate_skills` | `INDEX idx_cand_skills_skill ON candidate_skills (skill_id, candidate_id)` | Composite | Filter candidates by required skill |
| `job_skills` | `INDEX idx_job_skills_skill ON job_skills (skill_id, job_id)` | Composite | Skill-based job search & matching |
| `applications` | `UNIQUE INDEX uq_apps_job_cand ON applications (job_id, candidate_id) WHERE deleted_at IS NULL` | Partial Unique | Duplicate application prevention (`409`) |
| `applications` | `INDEX idx_apps_status_submitted ON applications (status, submitted_at DESC) WHERE deleted_at IS NULL` | Composite | Recruiter 7-stage pipeline & funnel counts |
| `applications` | `INDEX idx_apps_candidate ON applications (candidate_id, submitted_at DESC)` | Composite | Candidate dashboard "My Applications" |
| `application_status_history` | `INDEX idx_ash_app_time ON application_status_history (application_id, changed_at ASC)` | Composite | Chronological stage history timeline |
| `resumes` | `INDEX idx_resumes_cand ON resumes (candidate_id) WHERE deleted_at IS NULL` | Partial | Candidate resume list |
| `resume_versions` | `INDEX idx_rv_resume_ver ON resume_versions (resume_id, version_number DESC)` | Composite | Latest version lookup |
| `interviews` | `INDEX idx_int_app ON interviews (application_id, scheduled_start)` | Composite | Candidate/app interview history |
| `interviews` | `INDEX idx_int_active_window ON interviews (scheduled_start, scheduled_end) WHERE status IN ('SCHEDULED','RESCHEDULED')` | Partial | Upcoming interview feed & conflict checks |
| `interview_participants` | `INDEX idx_ip_user ON interview_participants (user_id, interview_id)` | Composite | Interviewer schedule lookup & soft conflicts |
| `recruiter_notes` | `INDEX idx_rn_cand ON recruiter_notes (candidate_id, created_at DESC) WHERE deleted_at IS NULL` | Partial | Recruiter notes panel |
| `notifications` | `INDEX idx_notif_unread ON notifications (recipient_user_id, is_read, created_at DESC)` | Composite | Unread badge count & notification center |
| `audit_logs` | `INDEX idx_audit_time ON audit_logs (created_at DESC)` & `(entity_type, entity_id)` | B-tree | Admin audit log filters |
| `ai_analysis_logs` | `INDEX idx_ai_job_rv ON ai_analysis_logs (job_id, resume_version_id, feature_type, created_at DESC)` | Composite | Avoid redundant Grok API spend (cache lookup) |

*Note: Re-evaluate full-text search (`tsvector` + GIN) on `jobs(title, description)` once catalog exceeds `5,000` active postings.*
