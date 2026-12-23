"use strict";

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const rateLimit = require("express-rate-limit");
const crypto = require("crypto");

const { env } = require("./config/env");
const { verifyDatabaseConnection } = require("./config/database");
const { notFoundHandler, errorHandler } = require("./middleware/errorHandler");

const authRoutes = require("./routes/auth.routes");
const candidateRoutes = require("./routes/candidate.routes");
const jobRoutes = require("./routes/job.routes");
const resumeRoutes = require("./routes/resume.routes");
const applicationRoutes = require("./routes/application.routes");

const app = express();

app.use((req, res, next) => {
  const id = req.headers["x-request-id"] || `req_${crypto.randomBytes(6).toString("hex")}`;
  req.headers["x-request-id"] = id;
  res.setHeader("x-request-id", id);
  next();
});

app.use(helmet());
app.use(
  cors({
    origin: env.FRONTEND_ORIGIN,
    credentials: true,
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.use(
  "/api",
  rateLimit({
    windowMs: 60 * 1000,
    max: env.RATE_LIMIT_GENERAL_MAX,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

// Health probes
app.get("/api/v1/health", (_req, res) => {
  res.status(200).json({ data: { status: "ok" } });
});

app.get("/api/v1/health/ready", async (_req, res) => {
  try {
    const db = await verifyDatabaseConnection();
    return res.status(200).json({ data: { status: "ready", db: db.target } });
  } catch {
    return res.status(503).json({ error: { code: "SERVICE_UNAVAILABLE", message: "Database unavailable." } });
  }
});

// Candidate Portal API routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/candidates", candidateRoutes);
app.use("/api/v1/jobs", jobRoutes);
app.use("/api/v1/resumes", resumeRoutes);
app.use("/api/v1/applications", applicationRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = { app };
