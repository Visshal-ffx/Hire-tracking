-- =============================================================================
-- HireTrack Migration 20261223000001_init_hiretrack_core
-- PostgreSQL 16+ | 7 Core Tables + Enums + PK/FK/UNIQUE/CHECK Constraints
-- Includes indexes, case-insensitive email guard & updated_at trigger.
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- --- Enums ---
CREATE TYPE "user_role" AS ENUM ('ADMIN', 'RECRUITER', 'HIRING_MANAGER', 'CANDIDATE');
CREATE TYPE "account_status" AS ENUM ('ACTIVE', 'INACTIVE', 'SUSPENDED');
CREATE TYPE "employment_type" AS ENUM ('FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP');
CREATE TYPE "job_status" AS ENUM ('DRAFT', 'PUBLISHED', 'CLOSED');
CREATE TYPE "application_status" AS ENUM (
  'APPLIED',
  'UNDER_REVIEW',
  'SHORTLISTED',
  'INTERVIEW_SCHEDULED',
  'INTERVIEW_COMPLETED',
  'SELECTED',
  'REJECTED'
);
CREATE TYPE "interview_type" AS ENUM ('VIDEO', 'IN_PERSON', 'PHONE');
CREATE TYPE "interview_status" AS ENUM ('SCHEDULED', 'RESCHEDULED', 'COMPLETED', 'CANCELLED', 'NO_SHOW');

-- --- Trigger helper for updated_at ---
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- --- 1. users ---
CREATE TABLE "users" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "full_name" VARCHAR(120) NOT NULL,
  "email" VARCHAR(255) NOT NULL,
  "password_hash" VARCHAR(255) NOT NULL,
  "role" "user_role" NOT NULL DEFAULT 'CANDIDATE',
  "account_status" "account_status" NOT NULL DEFAULT 'ACTIVE',
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "users_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "users_email_key" UNIQUE ("email"),
  CONSTRAINT "chk_users_name_nonempty" CHECK (char_length(trim("full_name")) >= 2)
);
CREATE UNIQUE INDEX "uq_users_email_lower" ON "users" (LOWER("email"));
CREATE INDEX "idx_users_role_status" ON "users" ("role", "account_status");
CREATE TRIGGER trg_users_updated_at BEFORE UPDATE ON "users"
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- --- 2. jobs ---
CREATE TABLE "jobs" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "recruiter_id" UUID NOT NULL,
  "job_title" VARCHAR(150) NOT NULL,
  "department" VARCHAR(100) NOT NULL,
  "job_description" TEXT NOT NULL,
  "required_skills" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "employment_type" "employment_type" NOT NULL DEFAULT 'FULL_TIME',
  "location" VARCHAR(120) NOT NULL,
  "salary_min" DECIMAL(12,2),
  "salary_max" DECIMAL(12,2),
  "experience_required" VARCHAR(80) NOT NULL,
  "job_status" "job_status" NOT NULL DEFAULT 'DRAFT',
  "application_deadline" DATE,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "jobs_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "jobs_recruiter_id_fkey"
    FOREIGN KEY ("recruiter_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "chk_jobs_salary_range"
    CHECK ("salary_min" IS NULL OR "salary_max" IS NULL OR "salary_min" <= "salary_max"),
  CONSTRAINT "chk_jobs_salary_nonneg"
    CHECK (("salary_min" IS NULL OR "salary_min" >= 0) AND ("salary_max" IS NULL OR "salary_max" >= 0))
);
CREATE INDEX "idx_jobs_recruiter_id" ON "jobs" ("recruiter_id");
CREATE INDEX "idx_jobs_status_deadline" ON "jobs" ("job_status", "application_deadline");
CREATE INDEX "idx_jobs_dept_location" ON "jobs" ("department", "location");
CREATE INDEX "idx_jobs_skills_gin" ON "jobs" USING GIN ("required_skills");
CREATE TRIGGER trg_jobs_updated_at BEFORE UPDATE ON "jobs"
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- --- 3. candidates ---
CREATE TABLE "candidates" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "user_id" UUID NOT NULL,
  "phone" VARCHAR(30),
  "date_of_birth" DATE,
  "location" VARCHAR(120),
  "education" TEXT,
  "experience" TEXT,
  "skills" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "portfolio_url" VARCHAR(500),
  "linkedin_url" VARCHAR(500),
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "candidates_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "candidates_user_id_key" UNIQUE ("user_id"),
  CONSTRAINT "candidates_user_id_fkey"
    FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE INDEX "idx_candidates_location" ON "candidates" ("location");
CREATE INDEX "idx_candidates_skills_gin" ON "candidates" USING GIN ("skills");
CREATE TRIGGER trg_candidates_updated_at BEFORE UPDATE ON "candidates"
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- --- 4. applications ---
CREATE TABLE "applications" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "job_id" UUID NOT NULL,
  "candidate_id" UUID NOT NULL,
  "application_status" "application_status" NOT NULL DEFAULT 'APPLIED',
  "rejection_reason_code" VARCHAR(50),
  "applied_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "applications_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "uq_applications_job_candidate" UNIQUE ("job_id", "candidate_id"),
  CONSTRAINT "applications_job_id_fkey"
    FOREIGN KEY ("job_id") REFERENCES "jobs"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "applications_candidate_id_fkey"
    FOREIGN KEY ("candidate_id") REFERENCES "candidates"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "chk_apps_rejection_reason"
    CHECK ("application_status" <> 'REJECTED' OR "rejection_reason_code" IS NOT NULL)
);
CREATE INDEX "idx_applications_job_status" ON "applications" ("job_id", "application_status");
CREATE INDEX "idx_applications_candidate_applied" ON "applications" ("candidate_id", "applied_at" DESC);
CREATE TRIGGER trg_applications_updated_at BEFORE UPDATE ON "applications"
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- --- 5. resumes (Metadata + Private Object Storage Reference ONLY) ---
CREATE TABLE "resumes" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "candidate_id" UUID NOT NULL,
  "application_id" UUID,
  "file_name" VARCHAR(150) NOT NULL,
  "file_url" VARCHAR(500) NOT NULL,
  "file_type" VARCHAR(100) NOT NULL,
  "file_size" INTEGER NOT NULL,
  "uploaded_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "resumes_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "resumes_file_url_key" UNIQUE ("file_url"),
  CONSTRAINT "resumes_candidate_id_fkey"
    FOREIGN KEY ("candidate_id") REFERENCES "candidates"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "resumes_application_id_fkey"
    FOREIGN KEY ("application_id") REFERENCES "applications"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT "chk_resumes_file_size" CHECK ("file_size" > 0 AND "file_size" <= 5242880),
  CONSTRAINT "chk_resumes_mime_allow" CHECK (
    "file_type" IN (
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    )
  )
);
CREATE INDEX "idx_resumes_candidate_id" ON "resumes" ("candidate_id", "uploaded_at" DESC);
CREATE INDEX "idx_resumes_application_id" ON "resumes" ("application_id");

-- --- 6. interviews ---
CREATE TABLE "interviews" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "application_id" UUID NOT NULL,
  "recruiter_id" UUID NOT NULL,
  "interview_date" DATE NOT NULL,
  "interview_time" VARCHAR(20) NOT NULL,
  "timezone" VARCHAR(64) NOT NULL DEFAULT 'Asia/Kolkata',
  "interview_type" "interview_type" NOT NULL DEFAULT 'VIDEO',
  "meeting_link" VARCHAR(500),
  "interview_status" "interview_status" NOT NULL DEFAULT 'SCHEDULED',
  "interviewer_feedback" TEXT,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "interviews_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "interviews_application_id_fkey"
    FOREIGN KEY ("application_id") REFERENCES "applications"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "interviews_recruiter_id_fkey"
    FOREIGN KEY ("recruiter_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE INDEX "idx_interviews_application_id" ON "interviews" ("application_id");
CREATE INDEX "idx_interviews_recruiter_date" ON "interviews" ("recruiter_id", "interview_date");
CREATE INDEX "idx_interviews_status_date" ON "interviews" ("interview_status", "interview_date");
CREATE TRIGGER trg_interviews_updated_at BEFORE UPDATE ON "interviews"
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- --- 7. recruiter_notes (PRIVATE — Never exposed to CANDIDATE role) ---
CREATE TABLE "recruiter_notes" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "recruiter_id" UUID NOT NULL,
  "application_id" UUID NOT NULL,
  "note_content" TEXT NOT NULL,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "recruiter_notes_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "recruiter_notes_recruiter_id_fkey"
    FOREIGN KEY ("recruiter_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "recruiter_notes_application_id_fkey"
    FOREIGN KEY ("application_id") REFERENCES "applications"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "chk_recruiter_notes_nonempty" CHECK (char_length(trim("note_content")) > 0)
);
CREATE INDEX "idx_recruiter_notes_application_id" ON "recruiter_notes" ("application_id", "created_at" DESC);
CREATE INDEX "idx_recruiter_notes_recruiter_id" ON "recruiter_notes" ("recruiter_id");
CREATE TRIGGER trg_recruiter_notes_updated_at BEFORE UPDATE ON "recruiter_notes"
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
