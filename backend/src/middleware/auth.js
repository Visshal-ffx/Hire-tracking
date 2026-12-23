"use strict";

const jwt = require("jsonwebtoken");
const { env } = require("../config/env");
const { prisma } = require("../config/database");
const { ApiError } = require("./errorHandler");

const ACCESS_COOKIE = "ht_access";

function issueAccessCookie(res, user) {
  const token = jwt.sign({ sub: user.id, role: user.role }, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN,
  });
  res.cookie(ACCESS_COOKIE, token, {
    httpOnly: true,
    secure: env.COOKIE_SECURE || env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api",
    maxAge: 15 * 60 * 1000,
  });
}

function clearAuthCookies(res) {
  res.clearCookie(ACCESS_COOKIE, { path: "/api" });
}

async function authenticate(req, _res, next) {
  try {
    const token = req.cookies?.[ACCESS_COOKIE];
    if (!token) throw new ApiError(401, "UNAUTHENTICATED", "Please sign in to continue.");
    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET);
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, email: true, fullName: true, role: true, accountStatus: true },
    });
    if (!user || user.accountStatus !== "ACTIVE") {
      throw new ApiError(401, "INVALID_SESSION", "Your session is no longer active.");
    }
    req.auth = user;
    return next();
  } catch (err) {
    if (err instanceof ApiError) return next(err);
    return next(new ApiError(401, "UNAUTHENTICATED", "Invalid or expired session."));
  }
}

async function optionalAuth(req, _res, next) {
  const token = req.cookies?.[ACCESS_COOKIE];
  if (!token) return next();
  try {
    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET);
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, role: true, accountStatus: true },
    });
    if (user && user.accountStatus === "ACTIVE") req.auth = user;
  } catch {
    // Public routes gracefully ignore expired optional cookies
  }
  return next();
}

function requireRole(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.auth) return next(new ApiError(401, "UNAUTHENTICATED", "Authentication required."));
    if (!allowedRoles.includes(req.auth.role)) {
      return next(new ApiError(403, "FORBIDDEN", "You are not authorized to perform this action."));
    }
    return next();
  };
}

module.exports = { ACCESS_COOKIE, issueAccessCookie, clearAuthCookies, authenticate, optionalAuth, requireRole };
