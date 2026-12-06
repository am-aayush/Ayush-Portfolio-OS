import type { Request, Response } from "express";
import rateLimit, { type Options } from "express-rate-limit";
import { logger } from "../config/logger.js";

function createLimiter(
  limiterName: string,
  windowMs: number,
  limit: number,
  errorMessage: string,
) {
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    handler: (req: Request, res: Response, _next, options: Options) => {
      logger.warn(
        { reqId: req.id, limiter: limiterName, ip: req.ip, path: req.originalUrl },
        "Rate limit exceeded",
      );
      res.status(options.statusCode).json({ error: errorMessage });
    },
  });
}

export const globalLimiter = createLimiter(
  "global",
  15 * 60 * 1000,
  120,
  "Too many requests, please try again later.",
);

export const contactLimiter = createLimiter(
  "contact",
  60 * 60 * 1000,
  5,
  "Too many contact submissions. Please try again later.",
);

export const loginLimiter = createLimiter(
  "login",
  15 * 60 * 1000,
  5,
  "Too many login attempts. Please try again in 15 minutes.",
);

export const analyticsLimiter = createLimiter(
  "analytics",
  60 * 1000,
  60,
  "Too many analytics events.",
);
