import { z } from "zod";

const frontendOriginSchema = z
  .string()
  .default("http://localhost:5173")
  .refine(
    (val) =>
      val
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .every((origin) => z.string().url().safeParse(origin).success),
    "FRONTEND_ORIGIN must be a valid URL or comma-separated list of URLs",
  );

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  FRONTEND_ORIGIN: frontendOriginSchema,
  TRUST_PROXY: z.coerce.number().int().min(0).max(10).default(0),
  COOKIE_SAME_SITE: z.enum(["strict", "lax", "none"]).default("strict"),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"]).optional(),
  LOG_TO_FILE: z
    .enum(["true", "false"])
    .transform((v) => v === "true")
    .optional(),
  LOG_DIR: z.string().min(1).default("logs"),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  JWT_ACCESS_SECRET: z.string().min(32, "JWT_ACCESS_SECRET must be at least 32 characters"),
  JWT_REFRESH_SECRET: z.string().min(32, "JWT_REFRESH_SECRET must be at least 32 characters"),
  IP_HASH_SALT: z.string().min(8, "IP_HASH_SALT must be at least 8 characters"),
  ADMIN_EMAIL: z.string().email().optional(),
  ADMIN_PASSWORD: z.string().min(8).optional(),
  AWS_REGION: z.string().min(1).optional(),
  AWS_S3_ENDPOINT: z.string().url().optional(),
  AWS_ACCESS_KEY_ID: z.string().min(1).optional(),
  AWS_SECRET_ACCESS_KEY: z.string().min(1).optional(),
  AWS_S3_BUCKET: z.string().min(1).optional(),
  AWS_S3_PUBLIC_URL: z.string().url().optional(),
});

export type Env = z.infer<typeof envSchema>;

export function getAllowedOrigins(originConfig: string): string[] {
  return originConfig
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const parsed = envSchema.safeParse(source);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ");
    throw new Error(`Invalid environment configuration: ${issues}`);
  }
  return parsed.data;
}

export const env = loadEnv();
