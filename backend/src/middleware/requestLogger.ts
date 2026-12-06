import { randomUUID } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";
import { pinoHttp } from "pino-http";
import { logger } from "../config/logger.js";

export const requestLogger = pinoHttp({
  logger,
  genReqId: (req: IncomingMessage, res: ServerResponse) => {
    const existing = req.headers["x-request-id"];
    const id = typeof existing === "string" && existing.trim() ? existing.trim() : randomUUID();
    res.setHeader("x-request-id", id);
    return id;
  },
  customLogLevel: (req: IncomingMessage, res: ServerResponse, err?: Error) => {
    if (err || res.statusCode >= 500) return "error";
    if (res.statusCode >= 400) return "warn";
    if (req.url === "/api/v1/health") return "debug";
    return "info";
  },
  customSuccessMessage: (req: IncomingMessage, res: ServerResponse) =>
    `${req.method ?? "REQ"} ${req.url ?? "/"} -> ${res.statusCode}`,
  customErrorMessage: (req: IncomingMessage, res: ServerResponse, err: Error) =>
    `${req.method ?? "REQ"} ${req.url ?? "/"} -> ${res.statusCode} (${err.message})`,
  serializers: {
    req: (req: { id?: string; method?: string; url?: string; remoteAddress?: string; headers?: Record<string, unknown> }) => ({
      id: req.id,
      method: req.method,
      url: req.url,
      ip: req.remoteAddress,
      userAgent: req.headers?.["user-agent"],
    }),
    res: (res: { statusCode?: number }) => ({
      statusCode: res.statusCode,
    }),
  },
});
