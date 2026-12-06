import { z } from "zod";

export const safeHttpUrlSchema = z
  .string()
  .trim()
  .url("Must be a valid URL")
  .refine(
    (val) => {
      try {
        const parsed = new URL(val);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "URL must use http or https protocol" },
  );

export const optionalSafeUrlSchema = z
  .union([safeHttpUrlSchema, z.literal(""), z.null()])
  .optional()
  .transform((val) => (val === "" || val === undefined ? null : val));

export const idParamSchema = z
  .object({
    id: z.string().trim().min(1, "ID is required").max(64),
  })
  .strict();

export const slugSchema = z
  .string()
  .trim()
  .min(2)
  .max(100)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase alphanumeric with hyphens");
