"use strict";

require("dotenv").config();
const { PrismaClient } = require("@prisma/client");
const { z } = require("zod");

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  DATABASE_URL: z
    .string()
    .min(1, "DATABASE_URL is required")
    .refine(
      (val) => val.startsWith("postgresql://") || val.startsWith("postgres://"),
      "DATABASE_URL must be a PostgreSQL connection string"
    ),
});

const parsedEnv = envSchema.safeParse(process.env);
if (!parsedEnv.success) {
  const issues = parsedEnv.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ");
  throw new Error(`Invalid database environment configuration: ${issues}`);
}

const isDev = parsedEnv.data.NODE_ENV === "development";

const globalForPrisma = globalThis;

/**
 * Reusable PrismaClient singleton (prevents exhausting PostgreSQL connections
 * during hot reloads in local development).
 */
const prisma =
  globalForPrisma.__hiretrackPrisma ||
  new PrismaClient({
    log: isDev ? ["warn", "error"] : ["error"],
  });

if (parsedEnv.data.NODE_ENV !== "production") {
  globalForPrisma.__hiretrackPrisma = prisma;
}

/** Mask credentials before logging database host metadata. */
function getSafeDatabaseTarget() {
  try {
    const url = new URL(parsedEnv.data.DATABASE_URL);
    return `${url.hostname}:${url.port || "5432"}${url.pathname}`;
  } catch {
    return "unknown-target";
  }
}

/** Verify live PostgreSQL connectivity (SELECT 1). */
async function verifyDatabaseConnection() {
  try {
    await prisma.$queryRaw`SELECT 1 AS ok`;
    return { connected: true, target: getSafeDatabaseTarget() };
  } catch (err) {
    // Never log raw DATABASE_URL or credential strings
    const message = err && err.code ? `Prisma error ${err.code}` : "Database connection failed";
    throw new Error(`${message} while connecting to ${getSafeDatabaseTarget()}`);
  }
}

async function disconnectDatabase() {
  await prisma.$disconnect();
}

module.exports = {
  prisma,
  verifyDatabaseConnection,
  disconnectDatabase,
  getSafeDatabaseTarget,
};
