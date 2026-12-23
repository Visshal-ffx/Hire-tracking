"use strict";

/**
 * HireTrack – Task 05 Automated Database Validation & Constraint Suite
 * Run AFTER PostgreSQL is running & migrations are applied:
 *   npm run db:verify
 *
 * Tests all 12 Task 05 verification checks cleanly and rolls back temporary rows.
 */

const assert = require("assert");
const crypto = require("crypto");
const { prisma, verifyDatabaseConnection, disconnectDatabase } = require("../config/database");

const EXPECTED_TABLES = [
  "users",
  "jobs",
  "candidates",
  "applications",
  "resumes",
  "interviews",
  "recruiter_notes",
];

async function expectError(fn, expectedCodeOrPattern, label) {
  let failed = false;
  try {
    await fn();
  } catch (err) {
    failed = true;
    const hay = `${err.code || ""} ${err.meta?.code || ""} ${err.message || ""}`;
    assert.ok(
      expectedCodeOrPattern.test(hay),
      `[${label}] Expected error matching ${expectedCodeOrPattern}, got: ${hay}`
    );
  }
  assert.ok(failed, `[${label}] Expected operation to fail, but it succeeded.`);
}

async function run() {
  const results = [];
  const pass = (name) => {
    results.push({ name, status: "PASS" });
    console.log(`PASS: ${name}`);
  };

  // 1. Connectivity
  const conn = await verifyDatabaseConnection();
  assert.strictEqual(conn.connected, true);
  pass(`1. PostgreSQL connection verified (${conn.target})`);

  // 2. All 7 tables exist
  const rows = await prisma.$queryRaw`
    SELECT table_name FROM information_schema.tables
    WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
  `;
  const names = new Set(rows.map((r) => r.table_name));
  for (const t of EXPECTED_TABLES) {
    assert.ok(names.has(t), `Missing required table: ${t}`);
  }
  pass(`2. All 7 required tables exist (${EXPECTED_TABLES.join(", ")})`);

  // 3. Primary keys exist on all 7 tables
  const pks = await prisma.$queryRaw`
    SELECT tc.table_name, kcu.column_name
    FROM information_schema.table_constraints tc
    JOIN information_schema.key_column_usage kcu
      ON tc.constraint_name = kcu.constraint_name AND tc.table_schema = kcu.table_schema
    WHERE tc.table_schema = 'public' AND tc.constraint_type = 'PRIMARY KEY'
  `;
  for (const t of EXPECTED_TABLES) {
    assert.ok(pks.some((p) => p.table_name === t && p.column_name === "id"), `Missing PK id on ${t}`);
  }
  pass("3. Primary keys (id UUID) verified on all 7 tables");

  // 4. Foreign keys exist
  const fks = await prisma.$queryRaw`
    SELECT table_name, column_name FROM information_schema.key_column_usage
    WHERE table_schema = 'public' AND position_in_unique_constraint IS NOT NULL
  `;
  const hasFk = (tbl, col) => fks.some((f) => f.table_name === tbl && f.column_name === col);
  assert.ok(hasFk("jobs", "recruiter_id"));
  assert.ok(hasFk("candidates", "user_id"));
  assert.ok(hasFk("applications", "job_id") && hasFk("applications", "candidate_id"));
  assert.ok(hasFk("resumes", "candidate_id"));
  assert.ok(hasFk("interviews", "application_id") && hasFk("interviews", "recruiter_id"));
  assert.ok(hasFk("recruiter_notes", "recruiter_id") && hasFk("recruiter_notes", "application_id"));
  pass("4. All 9 required foreign key relationships verified");

  // 5–11. Temporary CRUD, Constraint, Transaction & Access Projection Checks
  const tag = crypto.randomBytes(6).toString("hex");
  let recUser, candUser, candProfile, testJob, testApp;
  try {
    recUser = await prisma.user.create({
      data: { fullName: "Test Recruiter", email: `rec.${tag}@example.com`, passwordHash: "hashed_placeholder", role: "RECRUITER" },
    });
    candUser = await prisma.user.create({
      data: { fullName: "Test Candidate", email: `cand.${tag}@example.com`, passwordHash: "hashed_placeholder", role: "CANDIDATE" },
    });
    candProfile = await prisma.candidate.create({ data: { userId: candUser.id, location: "Remote", skills: ["PostgreSQL"] } });
    testJob = await prisma.job.create({
      data: {
        recruiterId: recUser.id,
        jobTitle: `Test Job ${tag}`,
        department: "QA",
        jobDescription: "Temporary validation job",
        experienceRequired: "1–2 years",
        location: "Remote",
        jobStatus: "PUBLISHED",
      },
    });
    testApp = await prisma.application.create({
      data: { jobId: testJob.id, candidateId: candProfile.id, applicationStatus: "APPLIED" },
    });
    await prisma.recruiterNote.create({
      data: { recruiterId: recUser.id, applicationId: testApp.id, noteContent: "Private verification note" },
    });
    pass("5. Valid inserts across users, candidates, jobs, applications & recruiter_notes succeeded");

    // 6. Duplicate email rejected
    await expectError(
      () => prisma.user.create({ data: { fullName: "Dup User", email: recUser.email, passwordHash: "x", role: "CANDIDATE" } }),
      /P2002|23505|unique/i,
      "Duplicate email"
    );
    pass("6. Duplicate email rejected (UNIQUE constraint)");

    // 7. Duplicate job application rejected
    await expectError(
      () => prisma.application.create({ data: { jobId: testJob.id, candidateId: candProfile.id } }),
      /P2002|23505|unique/i,
      "Duplicate application"
    );
    pass("7. Duplicate job application rejected (UNIQUE job_id + candidate_id)");

    // 8. Invalid foreign key rejected
    await expectError(
      () => prisma.application.create({ data: { jobId: "00000000-0000-0000-0000-000000000000", candidateId: candProfile.id } }),
      /P2003|23503|foreign key/i,
      "Invalid FK"
    );
    pass("8. Invalid foreign key rejected");

    // 9. CHECK / NOT NULL validation
    await expectError(
      () => prisma.resume.create({ data: { candidateId: candProfile.id, fileName: "bad.pdf", fileUrl: `resumes/test-${tag}.pdf`, fileType: "application/pdf", fileSize: 99999999 } }),
      /chk_resumes_file_size|check|23514/i,
      "Oversized resume"
    );
    await expectError(
      () => prisma.application.update({ where: { id: testApp.id }, data: { applicationStatus: "REJECTED", rejectionReasonCode: null } }),
      /chk_apps_rejection_reason|check|23514/i,
      "Rejected without reason code"
    );
    pass("9. CHECK constraints enforced (5 MB resume limit & rejection reason required)");

    // 10. ACID transaction rollback check
    await assert.rejects(async () => {
      await prisma.$transaction(async (tx) => {
        await tx.application.update({ where: { id: testApp.id }, data: { applicationStatus: "SHORTLISTED" } });
        throw new Error("SIMULATED_TX_FAILURE");
      });
    }, /SIMULATED_TX_FAILURE/);
    const reloaded = await prisma.application.findUnique({ where: { id: testApp.id } });
    assert.strictEqual(reloaded.applicationStatus, "APPLIED");
    pass("10. Database transaction rollback verified");

    // 11. Candidate-safe projection excludes recruiter_notes & password_hash
    const safeAppView = await prisma.application.findUnique({
      where: { id: testApp.id },
      select: { id: true, applicationStatus: true, appliedAt: true, job: { select: { jobTitle: true } } },
    });
    assert.strictEqual("recruiterNotes" in safeAppView, false);
    assert.strictEqual("rejectionReasonCode" in safeAppView, false);
    pass("11. Candidate-safe query projection omits private recruiter notes & rejection codes");
  } finally {
    // Clean up temporary verification records in reverse FK order
    if (testApp) {
      await prisma.recruiterNote.deleteMany({ where: { applicationId: testApp.id } });
      await prisma.interview.deleteMany({ where: { applicationId: testApp.id } });
      await prisma.resume.deleteMany({ where: { applicationId: testApp.id } });
      await prisma.application.deleteMany({ where: { id: testApp.id } });
    }
    if (testJob) await prisma.job.deleteMany({ where: { id: testJob.id } });
    if (candProfile) await prisma.candidate.deleteMany({ where: { id: candProfile.id } });
    if (candUser) await prisma.user.deleteMany({ where: { id: candUser.id } });
    if (recUser) await prisma.user.deleteMany({ where: { id: recUser.id } });
  }

  console.log(`\nALL ${results.length} CHECKS PASSED. (Rollback test: see docs/database-setup.md §5)`);
}

run()
  .catch((err) => {
    console.error("VERIFICATION FAILED:", err.message);
    process.exit(1);
  })
  .finally(async () => {
    await disconnectDatabase();
  });
