"use strict";

/**
 * HireTrack – Idempotent Synthetic Development Seed Script
 *
 * SECURITY RULES:
 * - Zero real personal data (fictional @example.com accounts only).
 * - Zero hardcoded passwords: reads SEED_DEMO_PASSWORD from backend/.env
 *   (min 12 chars) and hashes with bcrypt (cost 12).
 * - Never runs in production unless explicitly blocked below.
 */

require("dotenv").config();
const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const { PrismaClient } = require("@prisma/client");

if (process.env.NODE_ENV === "production") {
  console.error("REFUSED: seed.js must not run in production environment.");
  process.exit(1);
}

const prisma = new PrismaClient();
const BCRYPT_ROUNDS = Math.max(10, Number(process.env.BCRYPT_ROUNDS || 12));

async function resolveSeedPasswordHash() {
  let rawPassword = process.env.SEED_DEMO_PASSWORD;
  if (!rawPassword || rawPassword.startsWith("CHANGE_ME")) {
    // Generate non-hardcoded ephemeral password for local safety
    rawPassword = crypto.randomBytes(18).toString("base64url");
    console.warn(
      "[seed] SEED_DEMO_PASSWORD not set (or placeholder). Using an ephemeral random password for synthetic accounts."
    );
  } else if (rawPassword.length < 12) {
    throw new Error("SEED_DEMO_PASSWORD must be at least 12 characters.");
  }
  return bcrypt.hash(rawPassword, BCRYPT_ROUNDS);
}

async function main() {
  const passwordHash = await resolveSeedPasswordHash();

  // 1. Users (Admin, Recruiter, Hiring Manager, Candidates)
  const admin = await prisma.user.upsert({
    where: { email: "admin@hiretrack.example.com" },
    update: {},
    create: {
      fullName: "System Administrator (Demo)",
      email: "admin@hiretrack.example.com",
      passwordHash,
      role: "ADMIN",
      accountStatus: "ACTIVE",
    },
  });

  const recruiter = await prisma.user.upsert({
    where: { email: "aarav.recruiter@hiretrack.example.com" },
    update: {},
    create: {
      fullName: "Aarav Mehta",
      email: "aarav.recruiter@hiretrack.example.com",
      passwordHash,
      role: "RECRUITER",
      accountStatus: "ACTIVE",
    },
  });

  const hiringManager = await prisma.user.upsert({
    where: { email: "siddharth.hm@hiretrack.example.com" },
    update: {},
    create: {
      fullName: "Siddharth Rao",
      email: "siddharth.hm@hiretrack.example.com",
      passwordHash,
      role: "HIRING_MANAGER",
      accountStatus: "ACTIVE",
    },
  });

  const candUsers = [
    { fullName: "Priya Sharma", email: "priya.sharma@example.com", phone: "+91-90000-00001", location: "Bengaluru", education: "B.Tech Computer Science", experience: "4 years backend engineering (Node.js, PostgreSQL)", skills: ["Node.js", "PostgreSQL", "Express", "Docker"] },
    { fullName: "Rohan Verma", email: "rohan.verma@example.com", phone: "+91-90000-00002", location: "Hyderabad", education: "B.E. Information Technology", experience: "2 years React frontend development", skills: ["React", "TypeScript", "Tailwind CSS"] },
    { fullName: "Ananya Iyer", email: "ananya.iyer@example.com", phone: "+91-90000-00003", location: "Remote", education: "M.Des Interaction Design", experience: "3 years SaaS product design", skills: ["Figma", "Design Systems", "Accessibility"] },
    { fullName: "Karthik Nair", email: "karthik.nair@example.com", phone: "+91-90000-00004", location: "Bengaluru", education: "B.Tech Software Engineering", experience: "5 years API & database architecture", skills: ["PostgreSQL", "Express", "AWS", "Redis"] },
  ];

  const candidates = [];
  for (const cu of candUsers) {
    const user = await prisma.user.upsert({
      where: { email: cu.email },
      update: {},
      create: {
        fullName: cu.fullName,
        email: cu.email,
        passwordHash,
        role: "CANDIDATE",
        accountStatus: "ACTIVE",
      },
    });
    const candidate = await prisma.candidate.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        phone: cu.phone,
        location: cu.location,
        education: cu.education,
        experience: cu.experience,
        skills: cu.skills,
        linkedinUrl: `https://linkedin.example.com/in/${cu.email.split("@")[0]}`,
      },
    });
    candidates.push(candidate);
  }

  // 2. Jobs (idempotent lookup by recruiterId + jobTitle)
  async function ensureJob(data) {
    const existing = await prisma.job.findFirst({
      where: { recruiterId: recruiter.id, jobTitle: data.jobTitle },
    });
    if (existing) return existing;
    return prisma.job.create({ data: { recruiterId: recruiter.id, ...data } });
  }

  const jobBackend = await ensureJob({
    jobTitle: "Senior Backend Engineer",
    department: "Engineering",
    jobDescription: "Build secure, modular Node.js, Express, and PostgreSQL APIs for HireTrack.",
    requiredSkills: ["Node.js", "PostgreSQL", "Express", "TypeScript"],
    employmentType: "FULL_TIME",
    location: "Bengaluru",
    salaryMin: 1800000,
    salaryMax: 2600000,
    experienceRequired: "3–5 years",
    jobStatus: "PUBLISHED",
    applicationDeadline: new Date("2027-01-31"),
  });

  const jobFrontend = await ensureJob({
    jobTitle: "Frontend React Developer",
    department: "Engineering",
    jobDescription: "Create responsive, accessible React + TypeScript interfaces across 4 viewports.",
    requiredSkills: ["React", "TypeScript", "Tailwind CSS"],
    employmentType: "FULL_TIME",
    location: "Hyderabad",
    salaryMin: 1000000,
    salaryMax: 1500000,
    experienceRequired: "1–3 years",
    jobStatus: "PUBLISHED",
    applicationDeadline: new Date("2027-02-15"),
  });

  const jobDesign = await ensureJob({
    jobTitle: "Product Designer (UI/UX)",
    department: "Design",
    jobDescription: "Maintain HireTrack design system and Figma component library.",
    requiredSkills: ["Figma", "Design Systems", "Accessibility"],
    employmentType: "FULL_TIME",
    location: "Remote",
    salaryMin: 1200000,
    salaryMax: 1800000,
    experienceRequired: "2–4 years",
    jobStatus: "PUBLISHED",
    applicationDeadline: new Date("2027-01-25"),
  });

  // 3. Applications (covering exact SRS stages & duplicate prevention)
  const app1 = await prisma.application.upsert({
    where: { jobId_candidateId: { jobId: jobBackend.id, candidateId: candidates[0].id } },
    update: {},
    create: { jobId: jobBackend.id, candidateId: candidates[0].id, applicationStatus: "INTERVIEW_SCHEDULED" },
  });
  const app2 = await prisma.application.upsert({
    where: { jobId_candidateId: { jobId: jobFrontend.id, candidateId: candidates[1].id } },
    update: {},
    create: { jobId: jobFrontend.id, candidateId: candidates[1].id, applicationStatus: "APPLIED" },
  });
  const app3 = await prisma.application.upsert({
    where: { jobId_candidateId: { jobId: jobDesign.id, candidateId: candidates[2].id } },
    update: {},
    create: { jobId: jobDesign.id, candidateId: candidates[2].id, applicationStatus: "SHORTLISTED" },
  });
  const app4 = await prisma.application.upsert({
    where: { jobId_candidateId: { jobId: jobBackend.id, candidateId: candidates[3].id } },
    update: {},
    create: { jobId: jobBackend.id, candidateId: candidates[3].id, applicationStatus: "REJECTED", rejectionReasonCode: "EXPERIENCE_MISMATCH" },
  });

  // 4. Resumes (PRIVATE object keys only — zero public URLs, zero binary blobs in DB)
  const resumeSeeds = [
    { candidateId: candidates[0].id, applicationId: app1.id, fileName: "Priya_Sharma_Resume.pdf", fileUrl: "resumes/2026/12/synthetic-priya-0001.pdf", fileType: "application/pdf", fileSize: 184320 },
    { candidateId: candidates[1].id, applicationId: app2.id, fileName: "Rohan_Verma_CV.pdf", fileUrl: "resumes/2026/12/synthetic-rohan-0002.pdf", fileType: "application/pdf", fileSize: 142100 },
    { candidateId: candidates[2].id, applicationId: app3.id, fileName: "Ananya_Iyer_Resume.pdf", fileUrl: "resumes/2026/12/synthetic-ananya-0003.pdf", fileType: "application/pdf", fileSize: 210450 },
    { candidateId: candidates[3].id, applicationId: app4.id, fileName: "Karthik_Nair_CV.docx", fileUrl: "resumes/2026/12/synthetic-karthik-0004.docx", fileType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", fileSize: 98304 },
  ];
  for (const r of resumeSeeds) {
    await prisma.resume.upsert({ where: { fileUrl: r.fileUrl }, update: {}, create: r });
  }

  // 5. Interviews
  const existingInt = await prisma.interview.findFirst({ where: { applicationId: app1.id } });
  if (!existingInt) {
    await prisma.interview.create({
      data: {
        applicationId: app1.id,
        recruiterId: recruiter.id,
        interviewDate: new Date("2026-12-28"),
        interviewTime: "10:30",
        timezone: "Asia/Kolkata",
        interviewType: "VIDEO",
        meetingLink: "https://meet.example.com/hiretrack-demo-101",
        interviewStatus: "SCHEDULED",
        interviewerFeedback: null,
      },
    });
  }

  // 6. Private Recruiter Notes (NEVER visible to CANDIDATE role)
  const existingNote = await prisma.recruiterNote.findFirst({ where: { applicationId: app1.id } });
  if (!existingNote) {
    await prisma.recruiterNote.create({
      data: {
        recruiterId: recruiter.id,
        applicationId: app1.id,
        noteContent: "[INTERNAL] Strong PostgreSQL schema normalization and REST security background.",
      },
    });
  }

  console.log("Seed completed successfully:", {
    users: [admin.role, recruiter.role, hiringManager.role, `${candidates.length} CANDIDATE`],
    jobs: 3,
    applications: 4,
    resumes: 4,
    interviews: 1,
    recruiterNotes: 1,
  });
}

main()
  .catch((err) => {
    console.error("Seed failed:", err.message);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
