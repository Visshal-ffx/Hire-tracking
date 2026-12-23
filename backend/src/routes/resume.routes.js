"use strict";

const express = require("express");
const multer = require("multer");
const rateLimit = require("express-rate-limit");
const { z } = require("zod");
const { env } = require("../config/env");
const { prisma } = require("../config/database");
const {
  validateResumeFile,
  uploadPrivateResume,
  createSignedResumeDownloadUrl,
  deletePrivateObject,
} = require("../config/storage");
const { authenticate, requireRole } = require("../middleware/auth");
const { ApiError } = require("../middleware/errorHandler");

const router = express.Router();

const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { code: "RATE_LIMITED", message: "Too many resume uploads. Try again later." } },
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: env.MAX_RESUME_SIZE_BYTES },
});

// POST /api/v1/resumes/upload — authenticated CANDIDATE only
router.post("/upload", authenticate, requireRole("CANDIDATE"), uploadLimiter, upload.single("file"), async (req, res, next) => {
  let uploadedKey = null;
  try {
    const check = validateResumeFile(req.file);
    if (!check.ok) throw new ApiError(check.status, check.code, check.message);

    const candidate = await prisma.candidate.findUnique({ where: { userId: req.auth.id }, select: { id: true } });
    if (!candidate) throw new ApiError(404, "CANDIDATE_NOT_FOUND", "Candidate profile not found.");

    await uploadPrivateResume(check.storageKey, req.file.buffer, check.mimeType);
    uploadedKey = check.storageKey;

    const resume = await prisma.resume.create({
      data: {
        candidateId: candidate.id,
        fileName: check.displayName,
        fileUrl: check.storageKey, // Private object key — never public URL
        fileType: check.mimeType,
        fileSize: req.file.size,
      },
      select: { id: true, fileName: true, fileType: true, fileSize: true, uploadedAt: true },
    });

    return res.status(201).json({ data: resume });
  } catch (err) {
    if (uploadedKey) {
      await deletePrivateObject(uploadedKey).catch(() => {});
    }
    return next(err);
  }
});

// GET /api/v1/resumes/me — list own resumes (never returns raw storage key)
router.get("/me", authenticate, requireRole("CANDIDATE"), async (req, res, next) => {
  try {
    const candidate = await prisma.candidate.findUnique({ where: { userId: req.auth.id }, select: { id: true } });
    if (!candidate) return res.status(200).json({ data: [] });
    const resumes = await prisma.resume.findMany({
      where: { candidateId: candidate.id },
      orderBy: { uploadedAt: "desc" },
      select: { id: true, fileName: true, fileType: true, fileSize: true, uploadedAt: true, applicationId: true },
    });
    return res.status(200).json({ data: resumes });
  } catch (err) {
    return next(err);
  }
});

// GET /api/v1/resumes/:id/download — short-lived pre-signed URL after ownership check
router.get("/:id/download", authenticate, async (req, res, next) => {
  try {
    const idCheck = z.string().uuid().safeParse(req.params.id);
    if (!idCheck.success) throw new ApiError(400, "INVALID_UUID", "Invalid resume identifier.");

    const resume = await prisma.resume.findUnique({
      where: { id: req.params.id },
      include: { candidate: { select: { userId: true } } },
    });
    if (!resume) throw new ApiError(404, "RESUME_NOT_FOUND", "Resume not found.");

    const isOwner = req.auth.role === "CANDIDATE" && resume.candidate.userId === req.auth.id;
    const isInternal = ["ADMIN", "RECRUITER", "HIRING_MANAGER"].includes(req.auth.role);
    if (!isOwner && !isInternal) {
      throw new ApiError(403, "FORBIDDEN", "You are not authorized to access this resume.");
    }

    const signed = await createSignedResumeDownloadUrl(resume.fileUrl, resume.fileName);
    return res.status(200).json({ data: { fileName: resume.fileName, downloadUrl: signed.url, expiresIn: signed.expiresIn } });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
