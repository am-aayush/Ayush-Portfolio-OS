import { Prisma } from "@prisma/client";
import type { NextFunction, Request, Response } from "express";
import multer from "multer";
import { logger } from "../config/logger.js";

export class HttpError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
  ) {
    super(message);
    this.name = "HttpError";
  }
}

export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction): void {
  const reqContext = {
    reqId: req.id,
    method: req.method,
    path: req.originalUrl,
    ip: req.ip,
  };

  if (err instanceof HttpError) {
    if (err.statusCode >= 500) {
      logger.error({ ...reqContext, err, statusCode: err.statusCode }, err.message);
    } else {
      logger.warn({ ...reqContext, statusCode: err.statusCode }, err.message);
    }
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  if (err instanceof multer.MulterError) {
    const msg = err.code === "LIMIT_FILE_SIZE" ? "Uploaded file exceeds the maximum allowed size." : err.message;
    logger.warn({ ...reqContext, code: err.code }, msg);
    res.status(400).json({ error: msg });
    return;
  }

  if (err instanceof SyntaxError && "body" in err) {
    logger.warn(reqContext, "Malformed JSON request body");
    res.status(400).json({ error: "Malformed JSON request body" });
    return;
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      logger.warn({ ...reqContext, prismaCode: err.code }, "Unique constraint conflict");
      res.status(409).json({ error: "A record with this unique value already exists" });
      return;
    }
    if (err.code === "P2025") {
      logger.warn({ ...reqContext, prismaCode: err.code }, "Record not found");
      res.status(404).json({ error: "Record not found" });
      return;
    }
    logger.error({ ...reqContext, err, prismaCode: err.code }, "Prisma known request error");
  } else {
    logger.error({ ...reqContext, err }, "Unhandled internal server error");
  }

  res.status(500).json({ error: "Internal server error" });
}
