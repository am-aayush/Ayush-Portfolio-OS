import { z } from "zod";
import { optionalSafeUrlSchema, slugSchema } from "./common.js";

export const contactSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(120),
    email: z.string().trim().email("Valid email is required").max(254),
    message: z.string().trim().min(10, "Message must be at least 10 characters").max(5000),
    website: z.string().max(200).optional(),
  })
  .strict();

export const projectBodySchema = z
  .object({
    slug: slugSchema,
    title: z.string().trim().min(2).max(120),
    category: z.string().trim().min(2).max(80),
    shortSummary: z.string().trim().min(10).max(500),
    problem: z.string().trim().min(10).max(4000),
    architecture: z.string().trim().min(10).max(4000),
    techStack: z.array(z.string().trim().min(1).max(60)).min(1).max(20),
    color: z.enum(["coral", "cyan", "violet", "amber", "rose", "blue"]).default("coral"),
    thumbnailUrl: optionalSafeUrlSchema,
    githubUrl: optionalSafeUrlSchema,
    liveUrl: optionalSafeUrlSchema,
    isFeatured: z.boolean().default(false),
    isPublished: z.boolean().default(true),
    displayOrder: z.number().int().min(0).max(10000).default(0),
  })
  .strict();

export const productBodySchema = z
  .object({
    slug: slugSchema,
    name: z.string().trim().min(2).max(120),
    tagline: z.string().trim().min(2).max(200),
    description: z.string().trim().min(10).max(2000),
    iconKey: z.string().trim().min(1).max(16),
    thumbnailUrl: optionalSafeUrlSchema,
    techBadges: z.array(z.string().trim().min(1).max(60)).min(1).max(20),
    githubUrl: optionalSafeUrlSchema,
    liveUrl: optionalSafeUrlSchema,
    ctaLabel: z.string().trim().min(1).max(40).default("Live Demo"),
    isPublished: z.boolean().default(true),
    displayOrder: z.number().int().min(0).max(10000).default(0),
  })
  .strict();

export const messageStatusEnum = z.enum(["unread", "read", "replied", "archived"]);

export const messageStatusUpdateSchema = z
  .object({
    status: messageStatusEnum,
  })
  .strict();

export const messageQuerySchema = z
  .object({
    status: messageStatusEnum.optional(),
  })
  .strict();

export const siteSettingsSchema = z
  .object({
    openToWork: z.boolean(),
    stickyNoteText: z.string().trim().min(1).max(200),
    toastTitle: z.string().trim().min(1).max(120),
    toastSubtitle: z.string().trim().min(1).max(300),
    resumeUrl: optionalSafeUrlSchema,
  })
  .strict();

export const analyticsEventTypeEnum = z.enum([
  "page_view",
  "window_open",
  "project_view",
  "product_click",
  "contact_submit",
  "resume_click",
  "view_toggle",
]);

export const analyticsEventSchema = z
  .object({
    eventType: analyticsEventTypeEnum,
    target: z.string().trim().min(1).max(120).optional(),
    deviceType: z.enum(["desktop", "tablet", "mobile"]).optional(),
    referrerHost: z.string().trim().max(120).optional(),
  })
  .strict();

export const analyticsRangeSchema = z
  .object({
    range: z.enum(["7d", "8d", "30d", "90d"]).default("30d"),
  })
  .strict();
