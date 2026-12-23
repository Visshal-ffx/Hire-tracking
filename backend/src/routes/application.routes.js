"use strict";

const express = require("express");
const { z } = require("zod");
const { prisma } = require("../config/database");
const { authenticate, requireRole } = require("../middleware/auth");
const { ApiError, validate } = require("../middleware/errorHandler");

const router = express.Router();

const applySchema = z.object({
  jobId: z.string().uuid("Valid job ID is required"),
  resumeId: z.string().uuid("Please upload or select a valid resume"),
});

const PIPELINE_STAGES = [
  "APPLIED",
  "UNDER_REVIEW",
  "SHORTLISTED",
  "INTERVIEW_SCHEDULED",
  "INTERVIEW_COMPLETED",
  "SELECTED",
  "REJECTED",
];

// POST /api/v1/applications — CANDIDATE applies using owned resume & open PUBLISHED job
router.post("/", authenticate, requireRole("CANDIDATE"), validate(applySchema), async (req, res, next) => {
  try {
    const { jobId, resumeId } = req.body;

    const result = await prisma.$transaction(async (tx) => {
      const candidate = await tx.candidate.findUnique({ where: { userId: req.auth.id }, select: { id: true } });
      if (!candidate) throw new ApiError(404, "CANDIDATE_NOT_FOUND", "Candidate profile not found.");

      const job = await tx.job.findUnique({ where: { id: jobId } });
      if (!job || job.jobStatus !== "PUBLISHED") {
        throw new ApiError(400, "JOB_CLOSED_OR_EXPIRED", "This job opening is no longer accepting applications.");
      }
      if (job.applicationDeadline) {
        const end = new Date(job.applicationDeadline);
        end.setUTCHours(23, 59, 59, 999);
        if (end.getTime() < Date.now()) {
          throw new ApiError(400, "JOB_CLOSED_OR_EXPIRED", "The application deadline for this role has passed.");
        }
      }

      const resume = await tx.resume.findUnique({ where: { id: resumeId } });
      if (!resume || resume.candidateId !== candidate.id) {
        throw new ApiError(403, "FORBIDDEN", "Selected resume does not belong to your account.");
      }

      const dup = await tx.application.findUnique({
        where: { jobId_candidateId: { jobId, candidateId: candidate.id } },
        select: { id: true },
      });
      if (dup) {
        throw new ApiError(409, "DUPLICATE_APPLICATION", "You have already applied to this job opening.");
      }

      const app = await tx.application.create({
        data: { jobId, candidateId: candidate.id, applicationStatus: "APPLIED" },
        select: {
          id: true,
          applicationStatus: true,
          appliedAt: true,
          updatedAt: true,
          job: { select: { id: true, jobTitle: true, department: true, location: true } },
        },
      });

      await tx.resume.update({ where: { id: resume.id }, data: { applicationId: app.id } });
      return app;
    });

    return res.status(201).json({ data: result });
  } catch (err) {
    return next(err);
  }
});

// GET /api/v1/applications/me — strictly candidate-safe projection (NO recruiterNotes / rejectionReasonCode / interviewerFeedback!)
router.get("/me", authenticate, requireRole("CANDIDATE"), async (req, res, next) => {
  try {
    const candidate = await prisma.candidate.findUnique({ where: { userId: req.auth.id }, select: { id: true } });
    if (!candidate) {
      return res.status(200).json({ data: [], summary: { total: 0, byStage: Object.fromEntries(PIPELINE_STAGES.map((s) => [s, 0])) } });
    }

    const apps = await prisma.application.findMany({
      where: { candidateId: candidate.id },
      orderBy: { appliedAt: "desc" },
      select: {
        id: true,
        applicationStatus: true,
        appliedAt: true,
        updatedAt: true,
        job: { select: { id: true, jobTitle: true, department: true, location: true, employmentType: true } },
        resumes: { select: { id: true, fileName: true, uploadedAt: true }, take: 1, orderBy: { uploadedAt: "desc" } },
        interviews: {
          orderBy: { interviewDate: "asc" },
          select: {
            id: true,
            interviewDate: true,
            interviewTime: true,
            timezone: true,
            interviewType: true,
            meetingLink: true,
            interviewStatus: true,
            // interviewerFeedback intentionally EXCLUDED (BR-07)
          },
        },
        // recruiterNotes & rejectionReasonCode intentionally EXCLUDED (BR-07)
      },
    });

    const byStage = Object.fromEntries(PIPELINE_STAGES.map((s) => [s, 0]));
    for (const a of apps) {
      byStage[a.applicationStatus] = (byStage[a.applicationStatus] || 0) + 1;
    }

    return res.status(200).json({
      data: apps.map((a) => ({
        id: a.id,
        companyName: "Big Bucks Innovation",
        applicationStatus: a.applicationStatus,
        appliedAt: a.appliedAt,
        updatedAt: a.updatedAt,
        job: a.job,
        resume: a.resumes[0] || null,
        interviews: a.interviews.map((i) => ({
          ...i,
          interviewDate: i.interviewDate.toISOString().slice(0, 10),
        })),
      })),
      summary: { total: apps.length, byStage },
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
