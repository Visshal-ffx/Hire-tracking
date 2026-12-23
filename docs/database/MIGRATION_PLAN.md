# HireTrack – Database Migration & Rollback Plan

| Control | Details |
| :--- | :--- |
| **Document ID** | `HT-DB-MIG-001` |
| **Status** | Planning Blueprint Only — **No migrations created or executed yet** |
| **Tool Recommendation** | **Prisma Migrate** (or `node-pg-migrate` raw SQL — confirm at Day 5 scaffold) |

## Ordered Migration Sequence (Day 5)

| Order | Migration Name | Creates / Configures |
| :---: | :--- | :--- |
| `001` | `init_extensions_and_users_rbac` | `pgcrypto`, `users`, `roles`, `permissions`, `user_roles`, `role_permissions`, `refresh_tokens`, `password_reset_tokens` |
| `002` | `companies_departments_recruiters` | `companies`, `departments`, `recruiters`, `recruiter_profiles` |
| `003` | `candidates_and_skills` | `skills`, `candidates`, `candidate_profiles`, `candidate_skills`, `candidate_education`, `candidate_experience`, `candidate_certifications` |
| `004` | `jobs_catalog` | `job_categories`, `job_locations`, `jobs`, `job_skills` |
| `005` | `resumes_and_versions` | `resumes`, `resume_versions` + deferred FK `resumes.current_version_id` |
| `006` | `applications_and_history` | `applications`, `application_status_history`, `application_documents` |
| `007` | `interviews_and_feedback` | `interview_rounds`, `interviews`, `interview_participants`, `interview_feedback` |
| `008` | `notes_tags_notifications_audit_ai` | `recruiter_notes`, `candidate_tags`, `candidate_tag_assignments`, `notifications`, `audit_logs`, `ai_analysis_logs` |
| `009` | `constraints_and_indexes` | Partial unique/check constraints & performance indexes per `DATABASE_CONSTRAINTS.md` / `DATABASE_INDEXING.md` |

## Reconciliation vs. Earlier 13-Table Draft (`DATABASE_SCHEMA.md`)
- Earlier root `DATABASE_SCHEMA.md` represented a streamlined 13-table MVP baseline for a single team.
- This `docs/database/` 36-table architecture is the **normalized 3NF target**. If the 15-day sprint timeline requires phasing, **Core Phase 1A** prioritizes `001–008` essential columns while deferring optional tables (`candidate_certifications`, `interview_rounds`, `application_documents`, `ai_analysis_logs`) to Phase 1B/2 without breaking foreign keys!

## Migration Safety Rules
1. Never edit a committed migration after it runs in staging/production — write a new forward migration.
2. Take a `pg_dump` snapshot before running migrations on shared environments.
3. Test migrations + rollback + synthetic seed script against an ephemeral PostgreSQL 16 Docker container in CI before merging.
4. Keep `database/seeds/` strictly idempotent (`ON CONFLICT DO NOTHING`) and **100% synthetic data**.
