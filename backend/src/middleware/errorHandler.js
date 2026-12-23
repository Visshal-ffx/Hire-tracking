"use strict";

class ApiError extends Error {
  constructor(statusCode, code, message, details = undefined) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

function validate(schema, source = "body") {
  return (req, _res, next) => {
    const parsed = schema.safeParse(req[source]);
    if (!parsed.success) {
      const details = parsed.error.issues.map((issue) => ({
        field: issue.path.join(".") || source,
        issue: issue.message,
      }));
      return next(new ApiError(400, "VALIDATION_ERROR", "Please correct the highlighted fields.", details));
    }
    req[source] = parsed.data;
    return next();
  };
}

function notFoundHandler(_req, _res, next) {
  next(new ApiError(404, "RESOURCE_NOT_FOUND", "Endpoint not found."));
}

function errorHandler(err, req, res, _next) {
  const requestId = req.headers["x-request-id"] || `req_${Date.now()}`;

  if (err && err.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({
      error: { code: "FILE_TOO_LARGE", message: "Uploaded file exceeds the maximum allowed size." },
      meta: { requestId },
    });
  }
  if (err && err.code === "P2002") {
    return res.status(409).json({
      error: { code: "CONFLICT", message: "A record with this unique value already exists." },
      meta: { requestId },
    });
  }
  if (err && err.code === "P2003") {
    return res.status(400).json({
      error: { code: "INVALID_REFERENCE", message: "Referenced record does not exist." },
      meta: { requestId },
    });
  }
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      error: { code: err.code, message: err.message, ...(err.details ? { details: err.details } : {}) },
      meta: { requestId },
    });
  }

  // Never expose stack traces or raw DB/credential strings to clients
  console.error(`[${requestId}] Unhandled API error:`, err?.message || "unknown");
  return res.status(500).json({
    error: { code: "INTERNAL_ERROR", message: "An unexpected error occurred. Please try again." },
    meta: { requestId },
  });
}

module.exports = { ApiError, validate, notFoundHandler, errorHandler };
