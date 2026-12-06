import type { NextFunction, Request, Response } from "express";
import { env } from "../config/env.js";

const STATE_CHANGING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);
const EXPECTED_CSRF_HEADER = "AyushOS-Admin";

export function requireCsrf(req: Request, res: Response, next: NextFunction): void {
  if (!STATE_CHANGING_METHODS.has(req.method.toUpperCase())) {
    next();
    return;
  }

  const requestedWith = req.get("x-requested-with");
  if (requestedWith !== EXPECTED_CSRF_HEADER) {
    res.status(403).json({ error: "CSRF protection: missing or invalid X-Requested-With header" });
    return;
  }

  const origin = req.get("origin");
  if (origin && origin !== env.FRONTEND_ORIGIN) {
    res.status(403).json({ error: "CSRF protection: origin not allowed" });
    return;
  }

  next();
}
