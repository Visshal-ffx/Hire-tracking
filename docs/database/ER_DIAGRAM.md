# HireTrack – Complete Entity Relationship Diagram (ERD)

| Control | Details |
| :--- | :--- |
| **Document ID** | `HT-DB-ERD-001` |
| **Task** | Task 04 – Database & API Planning |
| **Target Engine** | **PostgreSQL 16+** (Normalized 3NF — **36 tables**) |
| **Evolution Note** | Expands the earlier 13-table MVP baseline (`DATABASE_SCHEMA.md`) into full 3NF multi-role/multi-company architecture while keeping all SRS rules & 7 pipeline stages intact. |

---

## 1. Domain A–C: Users, RBAC, Candidates & Recruiters

```mermaid
erDiagram
    users {
        UUID id PK
        VARCHAR email UK "NOT NULL"
        VARCHAR password_hash "NOT NULL"
        VARCHAR full_name "NOT NULL"
        VARCHAR account_status "NOT NULL DEFAULT ACTIVE"
        BOOLEAN email_verified "NOT NULL DEFAULT FALSE"
        TIMESTAMPTZ privacy_consent_at "NULL"
        TIMESTAMPTZ created_at "NOT NULL"
        TIMESTAMPTZ updated_at "NOT NULL"
        TIMESTAMPTZ deleted_at "NULL"
    }
    roles {
        UUID id PK
        VARCHAR code UK "NOT NULL"
        VARCHAR name "NOT NULL"
        TEXT description "NULL"
    }
    permissions {
        UUID id PK
        VARCHAR code UK "NOT NULL"
        VARCHAR module "NOT NULL"
        TEXT description "NULL"
    }
    user_roles {
        UUID user_id PK,FK
        UUID role_id PK,FK
        TIMESTAMPTZ assigned_at "NOT NULL"
    }
    role_permissions {
        UUID role_id PK,FK
        UUID permission_id PK,FK
    }
    refresh_tokens {
        UUID id PK
        UUID user_id FK "NOT NULL"
        UUID family_id "NOT NULL"
        VARCHAR token_hash UK "NOT NULL"
        TIMESTAMPTZ expires_at "NOT NULL"
        TIMESTAMPTZ revoked_at "NULL"
    }
    password_reset_tokens {
        UUID id PK
        UUID user_id FK "NOT NULL"
        VARCHAR token_hash UK "NOT NULL"
        TIMESTAMPTZ expires_at "NOT NULL"
        TIMESTAMPTZ used_at "NULL"
    }
    companies {
        UUID id PK
        VARCHAR name UK "NOT NULL"
        VARCHAR website "NULL"
        VARCHAR industry "NULL"
        BOOLEAN is_active "NOT NULL DEFAULT TRUE"
    }
    departments {
        UUID id PK
        UUID company_id FK "NOT NULL"
        VARCHAR name "NOT NULL"
        BOOLEAN is_active "NOT NULL DEFAULT TRUE"
    }
    recruiters {
        UUID id PK
        UUID user_id UK,FK "NOT NULL"
        UUID company_id FK "NOT NULL"
        UUID department_id FK "NULL"
        VARCHAR employee_code "NULL"
        BOOLEAN is_active "NOT NULL DEFAULT TRUE"
    }
    recruiter_profiles {
        UUID id PK
        UUID recruiter_id UK,FK "NOT NULL"
        VARCHAR designation "NULL"
        VARCHAR phone "NULL"
        TEXT bio "NULL"
    }
    candidates {
        UUID id PK
        UUID user_id UK,FK "NOT NULL"
        VARCHAR phone "NULL"
        VARCHAR current_location "NULL"
        TIMESTAMPTZ deleted_at "NULL"
    }
    candidate_profiles {
        UUID id PK
        UUID candidate_id UK,FK "NOT NULL"
        VARCHAR headline "NULL"
        TEXT summary "NULL"
        NUMERIC total_experience_years "NULL"
        VARCHAR linkedin_url "NULL"
        VARCHAR portfolio_url "NULL"
        SMALLINT profile_completion_pct "NOT NULL DEFAULT 0"
    }
    skills {
        UUID id PK
        VARCHAR name UK "NOT NULL"
        VARCHAR category "NULL"
    }
    candidate_skills {
        UUID candidate_id PK,FK
        UUID skill_id PK,FK
        VARCHAR proficiency "NULL"
        NUMERIC years_used "NULL"
    }
    candidate_education {
        UUID id PK
        UUID candidate_id FK "NOT NULL"
        VARCHAR institution "NOT NULL"
        VARCHAR degree "NOT NULL"
        VARCHAR field_of_study "NULL"
        SMALLINT start_year "NULL"
        SMALLINT end_year "NULL"
    }
    candidate_experience {
        UUID id PK
        UUID candidate_id FK "NOT NULL"
        VARCHAR company_name "NOT NULL"
        VARCHAR job_title "NOT NULL"
        DATE start_date "NOT NULL"
        DATE end_date "NULL"
        BOOLEAN is_current "NOT NULL DEFAULT FALSE"
        TEXT description "NULL"
    }
    candidate_certifications {
        UUID id PK
        UUID candidate_id FK "NOT NULL"
        VARCHAR name "NOT NULL"
        VARCHAR issuer "NOT NULL"
        DATE issued_date "NULL"
        DATE expiry_date "NULL"
        VARCHAR credential_url "NULL"
    }

    users ||--o{ user_roles : "assigned"
    roles ||--o{ user_roles : "granted_to"
    roles ||--o{ role_permissions : "includes"
    permissions ||--o{ role_permissions : "bound_to"
    users ||--o{ refresh_tokens : "issues"
    users ||--o{ password_reset_tokens : "requests"
    companies ||--o{ departments : "contains"
    companies ||--o{ recruiters : "employs"
    departments ||--o{ recruiters : "organizes"
    users ||--o| recruiters : "is"
    recruiters ||--o| recruiter_profiles : "details"
    users ||--o| candidates : "is"
    candidates ||--o| candidate_profiles : "details"
    candidates ||--o{ candidate_skills : "lists"
    skills ||--o{ candidate_skills : "referenced_by"
    candidates ||--o{ candidate_education : "completed"
    candidates ||--o{ candidate_experience : "worked"
    candidates ||--o{ candidate_certifications : "earned"
```

---

## 2. Domain D–I: Jobs, Resumes, Applications, Interviews, Notes, Audit & AI

```mermaid
erDiagram
    job_categories {
        UUID id PK
        VARCHAR name UK "NOT NULL"
        BOOLEAN is_active "NOT NULL"
    }
    job_locations {
        UUID id PK
        VARCHAR city "NOT NULL"
        VARCHAR state "NULL"
        VARCHAR country "NOT NULL"
        VARCHAR work_mode "NOT NULL"
    }
    jobs {
        UUID id PK
        VARCHAR job_code UK "NOT NULL"
        UUID company_id FK "NOT NULL"
        UUID department_id FK "NOT NULL"
        UUID category_id FK "NOT NULL"
        UUID location_id FK "NOT NULL"
        UUID recruiter_id FK "NOT NULL"
        UUID hiring_manager_user_id FK "NULL"
        VARCHAR title "NOT NULL"
        TEXT description "NOT NULL"
        TEXT eligibility_criteria "NOT NULL"
        VARCHAR employment_type "NOT NULL"
        NUMERIC experience_min_years "NULL"
        NUMERIC experience_max_years "NULL"
        NUMERIC salary_min "NULL"
        NUMERIC salary_max "NULL"
        CHAR salary_currency "DEFAULT INR"
        VARCHAR status "NOT NULL DEFAULT DRAFT"
        DATE application_deadline "NULL"
        TIMESTAMPTZ published_at "NULL"
        TIMESTAMPTZ closed_at "NULL"
    }
    job_skills {
        UUID job_id PK,FK
        UUID skill_id PK,FK
        BOOLEAN is_required "NOT NULL DEFAULT TRUE"
    }
    resumes {
        UUID id PK
        UUID candidate_id FK "NOT NULL"
        UUID current_version_id FK "NULL"
        VARCHAR title "NOT NULL"
        BOOLEAN is_primary "NOT NULL DEFAULT FALSE"
        TIMESTAMPTZ deleted_at "NULL"
    }
    resume_versions {
        UUID id PK
        UUID resume_id FK "NOT NULL"
        INTEGER version_number "NOT NULL"
        VARCHAR original_filename "NOT NULL"
        VARCHAR storage_key UK "NOT NULL"
        VARCHAR mime_type "NOT NULL"
        INTEGER file_size_bytes "NOT NULL"
        CHAR checksum_sha256 "NOT NULL"
        TIMESTAMPTZ uploaded_at "NOT NULL"
    }
    applications {
        UUID id PK
        UUID job_id FK "NOT NULL"
        UUID candidate_id FK "NOT NULL"
        UUID resume_version_id FK "NOT NULL"
        UUID reviewed_by_recruiter_id FK "NULL"
        VARCHAR status "NOT NULL DEFAULT APPLIED"
        TEXT cover_note "NULL"
        VARCHAR rejection_reason_code "NULL"
        TIMESTAMPTZ submitted_at "NOT NULL"
        TIMESTAMPTZ updated_at "NOT NULL"
    }
    application_status_history {
        UUID id PK
        UUID application_id FK "NOT NULL"
        VARCHAR from_status "NULL"
        VARCHAR to_status "NOT NULL"
        UUID changed_by_user_id FK "NOT NULL"
        TEXT internal_note "NULL"
        TIMESTAMPTZ changed_at "NOT NULL"
    }
    application_documents {
        UUID id PK
        UUID application_id FK "NOT NULL"
        VARCHAR document_type "NOT NULL"
        VARCHAR original_filename "NOT NULL"
        VARCHAR storage_key UK "NOT NULL"
        VARCHAR mime_type "NOT NULL"
        INTEGER file_size_bytes "NOT NULL"
    }
    interview_rounds {
        UUID id PK
        UUID job_id FK "NOT NULL"
        INTEGER sequence_number "NOT NULL"
        VARCHAR name "NOT NULL"
        INTEGER default_duration_min "NOT NULL DEFAULT 45"
    }
    interviews {
        UUID id PK
        UUID application_id FK "NOT NULL"
        UUID round_id FK "NULL"
        UUID scheduled_by_recruiter_id FK "NOT NULL"
        VARCHAR interview_type "NOT NULL"
        TIMESTAMPTZ scheduled_start "NOT NULL"
        TIMESTAMPTZ scheduled_end "NOT NULL"
        VARCHAR timezone "NOT NULL"
        VARCHAR meeting_link_or_location "NOT NULL"
        VARCHAR status "NOT NULL DEFAULT SCHEDULED"
        TEXT cancellation_reason "NULL"
    }
    interview_participants {
        UUID interview_id PK,FK
        UUID user_id PK,FK
        VARCHAR participant_role "NOT NULL"
        VARCHAR response_status "NOT NULL DEFAULT PENDING"
    }
    interview_feedback {
        UUID id PK
        UUID interview_id FK "NOT NULL"
        UUID author_user_id FK "NOT NULL"
        SMALLINT rating "NOT NULL"
        VARCHAR recommendation "NOT NULL"
        TEXT strengths "NULL"
        TEXT concerns "NULL"
        TEXT comments "NULL"
    }
    recruiter_notes {
        UUID id PK
        UUID candidate_id FK "NOT NULL"
        UUID application_id FK "NULL"
        UUID author_recruiter_id FK "NOT NULL"
        TEXT content "NOT NULL"
        BOOLEAN is_private "NOT NULL DEFAULT TRUE"
        DATE follow_up_date "NULL"
        TIMESTAMPTZ deleted_at "NULL"
    }
    candidate_tags {
        UUID id PK
        UUID company_id FK "NOT NULL"
        VARCHAR name "NOT NULL"
        VARCHAR color_hex "NULL"
    }
    candidate_tag_assignments {
        UUID candidate_id PK,FK
        UUID tag_id PK,FK
        UUID assigned_by_recruiter_id FK "NOT NULL"
    }
    notifications {
        UUID id PK
        UUID recipient_user_id FK "NOT NULL"
        VARCHAR type "NOT NULL"
        VARCHAR title "NOT NULL"
        TEXT message "NOT NULL"
        BOOLEAN is_read "NOT NULL DEFAULT FALSE"
        TIMESTAMPTZ created_at "NOT NULL"
    }
    audit_logs {
        UUID id PK
        UUID actor_user_id FK "NULL"
        VARCHAR action "NOT NULL"
        VARCHAR entity_type "NOT NULL"
        UUID entity_id "NULL"
        JSONB metadata "NOT NULL"
        TIMESTAMPTZ created_at "NOT NULL"
    }
    ai_analysis_logs {
        UUID id PK
        UUID requested_by_user_id FK "NOT NULL"
        VARCHAR feature_type "NOT NULL"
        VARCHAR provider "NOT NULL DEFAULT xai"
        VARCHAR model_id "NOT NULL"
        UUID job_id FK "NULL"
        UUID resume_version_id FK "NULL"
        VARCHAR status "NOT NULL"
        INTEGER input_tokens "NULL"
        INTEGER output_tokens "NULL"
        INTEGER latency_ms "NULL"
        JSONB structured_result "NULL"
        TIMESTAMPTZ created_at "NOT NULL"
    }

    job_categories ||--o{ jobs : "classifies"
    job_locations ||--o{ jobs : "locates"
    jobs ||--o{ job_skills : "requires"
    resumes ||--o{ resume_versions : "versions"
    jobs ||--o{ applications : "receives"
    resume_versions ||--o{ applications : "snapshot"
    applications ||--o{ application_status_history : "logs"
    applications ||--o{ application_documents : "attaches"
    jobs ||--o{ interview_rounds : "defines"
    interview_rounds ||--o{ interviews : "instantiates"
    applications ||--o{ interviews : "schedules"
    interviews ||--o{ interview_participants : "includes"
    interviews ||--o{ interview_feedback : "evaluates"
    candidate_tags ||--o{ candidate_tag_assignments : "tags"
    jobs ||--o{ ai_analysis_logs : "analyzed_for"
    resume_versions ||--o{ ai_analysis_logs : "analyzed_in"
```

*Cross-domain links omitted for diagram clarity (detailed in [DATABASE_RELATIONSHIPS.md](./DATABASE_RELATIONSHIPS.md)):* `jobs.company_id → companies.id`, `jobs.department_id → departments.id`, `jobs.recruiter_id → recruiters.id`, `jobs.hiring_manager_user_id → users.id`, `job_skills.skill_id → skills.id`, `resumes.candidate_id → candidates.id`, `applications.candidate_id → candidates.id`, `recruiter_notes.candidate_id → candidates.id`, `candidate_tag_assignments.candidate_id → candidates.id`, `notifications/audit_logs/ai_analysis_logs → users.id`.
