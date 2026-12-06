import path from "node:path";
import pino, { type Logger, type TransportTargetOptions } from "pino";
import { env } from "./env.js";

function resolveLogLevel(): pino.LevelWithSilent {
  if (env.LOG_LEVEL) return env.LOG_LEVEL;
  if (env.NODE_ENV === "test") return "silent";
  if (env.NODE_ENV === "production") return "info";
  return "debug";
}

function buildTransportTargets(level: pino.LevelWithSilent): TransportTargetOptions[] {
  const targets: TransportTargetOptions[] = [];

  if (env.NODE_ENV === "development") {
    targets.push({
      target: "pino-pretty",
      level,
      options: {
        colorize: true,
        translateTime: "SYS:yyyy-mm-dd HH:MM:ss.l",
        ignore: "pid,hostname",
      },
    });
  } else {
    targets.push({
      target: "pino/file",
      level,
      options: { destination: 1 }, // stdout
    });
  }

  const shouldLogToFile = env.LOG_TO_FILE ?? env.NODE_ENV === "production";
  if (shouldLogToFile) {
    const logDir = path.resolve(env.LOG_DIR);

    targets.push({
      target: "pino-roll",
      level: "info",
      options: {
        file: path.join(logDir, "app"),
        extension: ".log",
        frequency: "daily",
        size: "10m",
        mkdir: true,
        dateFormat: "yyyy-MM-dd",
        limit: { count: 14 },
      },
    });

    targets.push({
      target: "pino-roll",
      level: "warn",
      options: {
        file: path.join(logDir, "error"),
        extension: ".log",
        frequency: "daily",
        size: "10m",
        mkdir: true,
        dateFormat: "yyyy-MM-dd",
        limit: { count: 30 },
      },
    });
  }

  return targets;
}

function createLogger(): Logger {
  const level = resolveLogLevel();

  const baseOptions: pino.LoggerOptions = {
    level,
    base: {
      service: "ayush-os-api",
      env: env.NODE_ENV,
    },
    timestamp: pino.stdTimeFunctions.isoTime,
    redact: {
      paths: [
        "req.headers.authorization",
        "req.headers.cookie",
        "res.headers['set-cookie']",
        "*.password",
        "*.passwordHash",
        "*.token",
        "*.accessToken",
        "*.refreshToken",
      ],
      censor: "[REDACTED]",
    },
    serializers: {
      err: pino.stdSerializers.err,
    },
  };

  if (env.NODE_ENV === "test") {
    return pino(baseOptions);
  }

  const targets = buildTransportTargets(level);
  return pino(baseOptions, pino.transport({ targets }));
}

export const logger = createLogger();
