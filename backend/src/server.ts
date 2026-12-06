import { env } from "./config/env.js";
import { logger } from "./config/logger.js";
import { prisma } from "./db/prisma.js";
import { createApp } from "./app.js";

const app = createApp();

const server = app.listen(env.PORT, () => {
  logger.info(
    { port: env.PORT, env: env.NODE_ENV, trustProxy: env.TRUST_PROXY },
    `Ayush OS API listening on http://localhost:${env.PORT}`,
  );
});

async function shutdown(signal: string) {
  logger.info({ signal }, "Shutting down gracefully...");
  server.close(async () => {
    try {
      await prisma.$disconnect();
      logger.info("Database disconnected; exiting.");
      process.exit(0);
    } catch (err) {
      logger.error({ err }, "Error during database disconnect on shutdown");
      process.exit(1);
    }
  });
}

process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));

process.on("unhandledRejection", (reason) => {
  logger.error({ err: reason }, "Unhandled promise rejection");
});

process.on("uncaughtException", (err) => {
  logger.fatal({ err }, "Uncaught exception; shutting down");
  server.close(() => {
    void prisma.$disconnect().finally(() => process.exit(1));
  });
});
