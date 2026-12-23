"use strict";

const express = require("express");
const { z } = require("zod");
const { prisma } = require("../config/database");
const { optionalAuth } = require("../middleware/auth");
const { ApiError, validate } = require("../middleware/errorHandler");

const router = express.Router();

const listQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  location: z.string().trim().max(120).optional(),
  department: z.string().trim().max(100).optional(),
  employmentType: z.enum(["FULL_TIME", "PART_TIME", "CONTRACT", "INTERNSHIP"]).optional(),
  experience: z.string().trim().max(60).optional(),
  salaryMin: z.coerce.number().nonnegative().optional(),
  sort: z.enum(["newest", "deadline"]).default("newest"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(12),
});

function isExpired(job) {
  if (!job.applicationDeadline) return false;
  const end = new Date(job.applicationDeadline);
  end.setUTCHours(23, 59, 59, 999);
  return end.getTime() < Date.now();
}

// GET /api/v1/jobs — public PUBLISHED openings with search, filters & pagination
router.get("/", optionalAuth, validate(listQuerySchema, "query"), async (req, res, next) => {
  try {
    const { q, location, department, employmentType, experience, salaryMin, sort, page, limit } = req.query;

    const where = { jobStatus: "PUBLISHED" };
    if (q) {
      where.OR = [
        { jobTitle: { contains: q, mode: "insensitive" } },
        { jobDescription: { contains: q, mode: "insensitive" } },
        { department: { contains: q, mode: "insensitive" } },
        { requiredSkills: { hasSome: [q] } },
      ];
    }
    if (location) where.location = { contains: location, mode: "insensitive" };
    if (department) where.department = { contains: department, mode: "insensitive" };
    if (employmentType) where.employmentType = employmentType;
    if (experience) where.experienceRequired = { contains: experience, mode: "insensitive" };
    if (salaryMin !== undefined) where.salaryMax = { gte: salaryMin };

    const orderBy =
      sort === "deadline" ? [{ applicationDeadline: "asc" }, { createdAt: "desc" }] : [{ createdAt: "desc" }];

    const [total, rows] = await Promise.all([
      prisma.job.count({ where }),
      prisma.job.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          jobTitle: true,
          department: true,
          jobDescription: true,
          requiredSkills: true,
          employmentType: true,
          location: true,
          salaryMin: true,
          salaryMax: true,
          experienceRequired: true,
          jobStatus: true,
          applicationDeadline: true,
          createdAt: true,
        },
      }),
    ]);

    let appliedJobIds = new Set();
    if (req.auth?.role === "CANDIDATE") {
      const cand = await prisma.candidate.findUnique({ where: { userId: req.auth.id }, select: { id: true } });
      if (cand) {
        const apps = await prisma.application.findMany({
          where: { candidateId: cand.id, jobId: { in: rows.map((r) => r.id) } },
          select: { jobId: true },
        });
        appliedJobIds = new Set(apps.map((a) => a.jobId));
      }
    }

    return res.status(200).json({
      data: rows.map((j) => ({
        ...j,
        companyName: "Big Bucks Innovation",
        salaryMin: j.salaryMin ? Number(j.salaryMin) : null,
        salaryMax: j.salaryMax ? Number(j.salaryMax) : null,
        applicationDeadline: j.applicationDeadline ? j.applicationDeadline.toISOString().slice(0, 10) : null,
        isExpired: isExpired(j),
        hasApplied: appliedJobIds.has(j.id),
      })),
      pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/v1/jobs/:id — public details for PUBLISHED jobs only
router.get("/:id", optionalAuth, async (req, res, next) => {
  try {
    const idCheck = z.string().uuid().safeParse(req.params.id);
    if (!idCheck.success) throw new ApiError(400, "INVALID_UUID", "Invalid job identifier.");

    const job = await prisma.job.findFirst({
      where: { id: req.params.id, jobStatus: "PUBLISHED" },
      select: {
        id: true,
        jobTitle: true,
        department: true,
        jobDescription: true,
        requiredSkills: true,
        employmentType: true,
        location: true,
        salaryMin: true,
        salaryMax: true,
        experienceRequired: true,
        jobStatus: true,
        applicationDeadline: true,
        createdAt: true,
      },
    });
    if (!job) throw new ApiError(404, "JOB_NOT_FOUND", "Job opening not found or no longer available.");

    let hasApplied = false;
    if (req.auth?.role === "CANDIDATE") {
      const cand = await prisma.candidate.findUnique({ where: { userId: req.auth.id }, select: { id: true } });
      if (cand) {
        const existing = await prisma.application.findUnique({
          where: { jobId_candidateId: { jobId: job.id, candidateId: cand.id } },
          select: { id: true },
        });
        hasApplied = Boolean(existing);
      }
    }

    return res.status(200).json({
      data: {
        ...job,
        companyName: "Big Bucks Innovation",
        salaryMin: job.salaryMin ? Number(job.salaryMin) : null,
        salaryMax: job.salaryMax ? Number(job.salaryMax) : null,
        applicationDeadline: job.applicationDeadline ? job.applicationDeadline.toISOString().slice(0, 10) : null,
        isExpired: isExpired(job),
        hasApplied,
      },
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
