-- =============================================================================
-- HireTrack Rollback Script for 20261223000001_init_hiretrack_core
-- WARNING: DESTRUCTIVE! Development / CI rollback testing ONLY.
-- NEVER run against production data without explicit backup & approval.
-- =============================================================================

DROP TABLE IF EXISTS "recruiter_notes";
DROP TABLE IF EXISTS "interviews";
DROP TABLE IF EXISTS "resumes";
DROP TABLE IF EXISTS "applications";
DROP TABLE IF EXISTS "candidates";
DROP TABLE IF EXISTS "jobs";
DROP TABLE IF EXISTS "users";

DROP FUNCTION IF EXISTS set_updated_at();

DROP TYPE IF EXISTS "interview_status";
DROP TYPE IF EXISTS "interview_type";
DROP TYPE IF EXISTS "application_status";
DROP TYPE IF EXISTS "job_status";
DROP TYPE IF EXISTS "employment_type";
DROP TYPE IF EXISTS "account_status";
DROP TYPE IF EXISTS "user_role";
