"use strict";

const express = require("express");
const bcrypt = require("bcryptjs");
const rateLimit = require("express-rate-limit");
const { z } = require("zod");
const { env } = require("../config/env");
const { prisma } = require("../config/database");
const { ApiError, validate } = require("../middleware/errorHandler");
const { issueAccessCookie, clearAuthCookies, authenticate } = require("../middleware/auth");

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: env.RATE_LIMIT_AUTH_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { code: "RATE_LIMITED", message: "Too many attempts. Please wait 15 minutes and try again." } },
});

const registerSchema = z
  .object({
    full_name: z.string().trim().min(2, "Full name must be at least 2 characters").max(120),
    email: z.string().trim().toLowerCase().email("Enter a valid email address").max(255),
    phone: z.string().trim().min(7, "Enter a valid phone number").max(30),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(128)
      .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/, "Password must include uppercase, lowercase, number, and symbol"),
    confirm_password: z.string(),
    privacy_consent: z.literal(true, { errorMap: () => ({ message: "You must accept the Privacy Notice and Terms." }) }),
  })
  .refine((d) => d.password === d.confirm_password, {
    path: ["confirm_password"],
    message: "Passwords do not match",
  });

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

const forgotSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
});

// POST /api/v1/auth/register — creates CANDIDATE account only (BR-01)
router.post("/register", authLimiter, validate(registerSchema), async (req, res, next) => {
  try {
    const { full_name, email, phone, password } = req.body;
    const existing = await prisma.user.findUnique({ where: { email }, select: { id: true } });
    if (existing) {
      throw new ApiError(409, "EMAIL_EXISTS", "An account with this email address already exists.");
    }

    const passwordHash = await bcrypt.hash(password, env.BCRYPT_ROUNDS);
    const created = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          fullName: full_name,
          email,
          passwordHash,
          role: "CANDIDATE",
          accountStatus: "ACTIVE",
        },
        select: { id: true, fullName: true, email: true, role: true, accountStatus: true, createdAt: true },
      });
      await tx.candidate.create({ data: { userId: user.id, phone } });
      return user;
    });

    issueAccessCookie(res, created);
    return res.status(201).json({ data: { user: created } });
  } catch (err) {
    return next(err);
  }
});

// POST /api/v1/auth/login
router.post("/login", authLimiter, validate(loginSchema), async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || user.accountStatus !== "ACTIVE") {
      throw new ApiError(401, "INVALID_CREDENTIALS", "Invalid email or password.");
    }
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      throw new ApiError(401, "INVALID_CREDENTIALS", "Invalid email or password.");
    }

    issueAccessCookie(res, user);
    return res.status(200).json({
      data: {
        user: {
          id: user.id,
          fullName: user.fullName,
          email: user.email,
          role: user.role,
          accountStatus: user.accountStatus,
        },
      },
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/v1/auth/logout
router.post("/logout", (_req, res) => {
  clearAuthCookies(res);
  return res.status(200).json({ data: { loggedOut: true } });
});

// POST /api/v1/auth/forgot-password (generic message; email adapter pending DEC-06)
router.post("/forgot-password", authLimiter, validate(forgotSchema), (_req, res) => {
  return res.status(200).json({
    data: {
      message:
        "If an account exists for that email, a password reset request has been noted. Until transactional email is enabled (DEC-06), contact your System Administrator for a secure reset.",
    },
  });
});

// GET /api/v1/auth/me
router.get("/me", authenticate, (req, res) => {
  return res.status(200).json({ data: { user: req.auth } });
});

module.exports = router;
