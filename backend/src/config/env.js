"use strict";

require("dotenv").config();
const { z } = require("zod");

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  FRONTEND_ORIGIN: z.string().url().default("http://localhost:5173"),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  JWT_ACCESS_SECRET: z.string().min(32, "JWT_ACCESS_SECRET must be at least 32 characters"),
  JWT_ACCESS_EXPIRES_IN: z.string().default("15m"),
  COOKIE_SECURE: z
    .string()
    .optional()
    .transform((v) => v === "true"),
  BCRYPT_ROUNDS: z.coerce.number().int().min(10).max(14).default(12),
  STORAGE_BUCKET: z.string().default("hiretrack-resumes-dev"),
  STORAGE_REGION: z.string().default("us-east-1"),
  STORAGE_ENDPOINT: z.string().optional(),
  STORAGE_FORCE_PATH_STYLE: z
    .string()
    .optional()
    .transform((v) => v === "true"),
  STORAGE_ACCESS_KEY: z.string().optional(),
  STORAGE_SECRET_KEY: z.string().optional(),
  SIGNED_URL_TTL_SECONDS: z.coerce.number().int().min(60).max(300).default(300),
  MAX_RESUME_SIZE_BYTES: z.coerce.number().int().positive().max(5242880).default(5242880),
  RATE_LIMIT_AUTH_MAX: z.coerce.number().int().positive().default(15),
  RATE_LIMIT_GENERAL_MAX: z.coerce.number().int().positive().default(120),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  const details = parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ");
  throw new Error(`Invalid backend environment configuration: ${details}`);
}

module.exports = { env: parsed.data };
