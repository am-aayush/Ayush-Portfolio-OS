import type { NextFunction, Request, Response } from "express";
import { env, getAllowedOrigins } from "../config/env.js";
import { logger } from "../config/logger.js";

const STATE_CHANGING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);
const EXPECTED_CSRF_HEADER = "AyushOS-Admin";
const allowedOrigins = new Set(getAllowedOrigins(env.FRONTEND_ORIGIN));

export function requireCsrf(req: Request, res: Response, next: NextFunction): void {
  if (!STATE_CHANGING_METHODS.has(req.method.toUpperCase())) {
    next();
    return;
  }

  const requestedWith = req.get("x-requested-with");
  if (requestedWith !== EXPECTED_CSRF_HEADER) {
    logger.warn(
      { reqId: req.id, ip: req.ip, method: req.method, path: req.originalUrl },
      "CSRF protection: missing or invalid X-Requested-With header",
    );
    res.status(403).json({ error: "CSRF protection: missing or invalid X-Requested-With header" });
    return;
  }

  const origin = req.get("origin");
  if (origin && !allowedOrigins.has(origin)) {
    logger.warn(
      { reqId: req.id, ip: req.ip, origin, method: req.method, path: req.originalUrl },
      "CSRF protection: origin not allowed",
    );
    res.status(403).json({ error: "CSRF protection: origin not allowed" });
    return;
  }

  next();
}
