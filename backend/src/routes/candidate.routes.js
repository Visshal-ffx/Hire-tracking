"use strict";

const express = require("express");
const { z } = require("zod");
const { prisma } = require("../config/database");
const { authenticate, requireRole } = require("../middleware/auth");
const { ApiError, validate } = require("../middleware/errorHandler");

const router = express.Router();

const safeHttpsUrl = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || /^https:\/\/.+/i.test(v), "URL must start with https://")
  .optional()
  .nullable();

const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(120).optional(),
  phone: z.string().trim().max(30).optional().nullable(),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().nullable().or(z.literal("")),
  location: z.string().trim().max(120).optional().nullable(),
  education: z.string().trim().max(4000).optional().nullable(),
  experience: z.string().trim().max(6000).optional().nullable(),
  skills: z.array(z.string().trim().min(1).max(60)).max(40).optional(),
  portfolioUrl: safeHttpsUrl,
  linkedinUrl: safeHttpsUrl,
});

function computeCompletion(user, candidate, resumeCount) {
  const checks = [
    Boolean(user?.fullName),
    Boolean(candidate?.phone),
    Boolean(candidate?.location),
    Boolean(candidate?.education),
    Boolean(candidate?.experience),
    Boolean(candidate?.skills?.length),
    Boolean(candidate?.linkedinUrl || candidate?.portfolioUrl),
    resumeCount > 0,
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

// GET /api/v1/candidates/me — strictly scoped to authenticated candidate
router.get("/me", authenticate, requireRole("CANDIDATE"), async (req, res, next) => {
  try {
    const candidate = await prisma.candidate.findUnique({
      where: { userId: req.auth.id },
      include: {
        user: { select: { id: true, fullName: true, email: true, role: true } },
        resumes: {
          orderBy: { uploadedAt: "desc" },
          select: { id: true, fileName: true, fileType: true, fileSize: true, uploadedAt: true, applicationId: true },
        },
      },
    });
    if (!candidate) {
      throw new ApiError(404, "CANDIDATE_NOT_FOUND", "Candidate profile not found.");
    }
    return res.status(200).json({
      data: {
        id: candidate.id,
        fullName: candidate.user.fullName,
        email: candidate.user.email,
        phone: candidate.phone,
        dateOfBirth: candidate.dateOfBirth ? candidate.dateOfBirth.toISOString().slice(0, 10) : null,
        location: candidate.location,
        education: candidate.education,
        experience: candidate.experience,
        skills: candidate.skills,
        portfolioUrl: candidate.portfolioUrl,
        linkedinUrl: candidate.linkedinUrl,
        profileCompletionPct: computeCompletion(candidate.user, candidate, candidate.resumes.length),
        resumes: candidate.resumes,
        updatedAt: candidate.updatedAt,
      },
    });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/v1/candidates/me — updates authenticated candidate ONLY
router.patch("/me", authenticate, requireRole("CANDIDATE"), validate(updateProfileSchema), async (req, res, next) => {
  try {
    const body = req.body;
    const updated = await prisma.$transaction(async (tx) => {
      if (body.fullName) {
        await tx.user.update({ where: { id: req.auth.id }, data: { fullName: body.fullName } });
      }
      const existing = await tx.candidate.findUnique({ where: { userId: req.auth.id } });
      if (!existing) throw new ApiError(404, "CANDIDATE_NOT_FOUND", "Candidate profile not found.");

      const data = {};
      if ("phone" in body) data.phone = body.phone || null;
      if ("dateOfBirth" in body) data.dateOfBirth = body.dateOfBirth ? new Date(body.dateOfBirth) : null;
      if ("location" in body) data.location = body.location || null;
      if ("education" in body) data.education = body.education || null;
      if ("experience" in body) data.experience = body.experience || null;
      if ("skills" in body) data.skills = body.skills;
      if ("portfolioUrl" in body) data.portfolioUrl = body.portfolioUrl || null;
      if ("linkedinUrl" in body) data.linkedinUrl = body.linkedinUrl || null;

      return tx.candidate.update({
        where: { userId: req.auth.id },
        data,
        include: {
          user: { select: { id: true, fullName: true, email: true } },
          resumes: { select: { id: true } },
        },
      });
    });

    return res.status(200).json({
      data: {
        id: updated.id,
        fullName: updated.user.fullName,
        email: updated.user.email,
        phone: updated.phone,
        dateOfBirth: updated.dateOfBirth ? updated.dateOfBirth.toISOString().slice(0, 10) : null,
        location: updated.location,
        education: updated.education,
        experience: updated.experience,
        skills: updated.skills,
        portfolioUrl: updated.portfolioUrl,
        linkedinUrl: updated.linkedinUrl,
        profileCompletionPct: computeCompletion(updated.user, updated, updated.resumes.length),
      },
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
