import { Router } from "express";
import multer from "multer";
import { prisma } from "../db/prisma.js";
import { requireAuth } from "../middleware/auth.js";
import { requireCsrf } from "../middleware/csrf.js";
import { HttpError } from "../middleware/errorHandler.js";
import { validateBody, validateParams, validateQuery } from "../middleware/validate.js";
import { idParamSchema } from "../schemas/common.js";
import {
  analyticsRangeSchema,
  messageQuerySchema,
  messageStatusUpdateSchema,
  productBodySchema,
  projectBodySchema,
  siteSettingsSchema,
} from "../schemas/portfolio.js";
import { deleteProjectImageFromS3, uploadProjectImageToS3, uploadResumeToS3 } from "../utils/s3.js";
import { serializeProduct, serializeProject } from "../utils/serializers.js";

const ALLOWED_IMAGE_MIMES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_IMAGE_MIMES.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new HttpError(400, "Unsupported image format. Use PNG, JPEG, WebP, or AVIF."));
    }
  },
});

const uploadResume = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === "application/pdf") {
      cb(null, true);
    } else {
      cb(new HttpError(400, "Resume must be a PDF file."));
    }
  },
});

export const adminRouter = Router();

adminRouter.use(requireAuth, requireCsrf);

adminRouter.get("/overview", async (_req, res) => {
  const [publishedProjects, draftProjects, totalProducts, unreadMessages, totalMessages] = await Promise.all([
    prisma.project.count({ where: { isPublished: true } }),
    prisma.project.count({ where: { isPublished: false } }),
    prisma.product.count(),
    prisma.contactMessage.count({ where: { status: "unread" } }),
    prisma.contactMessage.count(),
  ]);

  res.json({
    publishedProjects,
    draftProjects,
    totalProducts,
    unreadMessages,
    totalMessages,
  });
});

// Projects CRUD
adminRouter.post("/uploads/project-image", upload.single("image"), async (req, res) => {
  if (!req.file) {
    throw new HttpError(400, "Image file is required.");
  }
  const url = await uploadProjectImageToS3(req.file.buffer, req.file.mimetype);
  res.status(201).json({ url });
});

adminRouter.get("/projects", async (_req, res) => {
  const projects = await prisma.project.findMany({
    orderBy: [{ displayOrder: "asc" }, { isFeatured: "desc" }, { createdAt: "desc" }],
  });
  res.json(projects.map(serializeProject));
});

adminRouter.post("/projects", validateBody(projectBodySchema), async (_req, res) => {
  const body = res.locals.body as typeof projectBodySchema._output;
  const created = await prisma.project.create({
    data: {
      ...body,
      techStack: JSON.stringify(body.techStack),
    },
  });
  res.status(201).json(serializeProject(created));
});

adminRouter.put("/projects/:id", validateParams(idParamSchema), validateBody(projectBodySchema), async (_req, res) => {
  const { id } = res.locals.params as { id: string };
  const body = res.locals.body as typeof projectBodySchema._output;
  const existing = await prisma.project.findUnique({
    where: { id },
    select: { thumbnailUrl: true },
  });
  const updated = await prisma.project.update({
    where: { id },
    data: {
      ...body,
      techStack: JSON.stringify(body.techStack),
    },
  });
  if (existing?.thumbnailUrl && existing.thumbnailUrl !== body.thumbnailUrl) {
    await deleteProjectImageFromS3(existing.thumbnailUrl).catch(() => {});
  }
  res.json(serializeProject(updated));
});

adminRouter.delete("/projects/:id", validateParams(idParamSchema), async (_req, res) => {
  const { id } = res.locals.params as { id: string };
  const existing = await prisma.project.findUnique({
    where: { id },
    select: { thumbnailUrl: true },
  });
  await prisma.project.delete({ where: { id } });
  await deleteProjectImageFromS3(existing?.thumbnailUrl).catch(() => {});
  res.status(204).send();
});

// Products CRUD
adminRouter.get("/products", async (_req, res) => {
  const products = await prisma.product.findMany({
    orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
  });
  res.json(products.map(serializeProduct));
});

adminRouter.post("/products", validateBody(productBodySchema), async (_req, res) => {
  const body = res.locals.body as typeof productBodySchema._output;
  const created = await prisma.product.create({
    data: {
      ...body,
      techBadges: JSON.stringify(body.techBadges),
    },
  });
  res.status(201).json(serializeProduct(created));
});

adminRouter.put("/products/:id", validateParams(idParamSchema), validateBody(productBodySchema), async (_req, res) => {
  const { id } = res.locals.params as { id: string };
  const body = res.locals.body as typeof productBodySchema._output;
  const existing = await prisma.product.findUnique({
    where: { id },
    select: { thumbnailUrl: true },
  });
  const updated = await prisma.product.update({
    where: { id },
    data: {
      ...body,
      techBadges: JSON.stringify(body.techBadges),
    },
  });
  if (existing?.thumbnailUrl && existing.thumbnailUrl !== body.thumbnailUrl) {
    await deleteProjectImageFromS3(existing.thumbnailUrl).catch(() => {});
  }
  res.json(serializeProduct(updated));
});

adminRouter.delete("/products/:id", validateParams(idParamSchema), async (_req, res) => {
  const { id } = res.locals.params as { id: string };
  const existing = await prisma.product.findUnique({
    where: { id },
    select: { thumbnailUrl: true },
  });
  await prisma.product.delete({ where: { id } });
  await deleteProjectImageFromS3(existing?.thumbnailUrl).catch(() => {});
  res.status(204).send();
});

// Contact Messages Inbox
adminRouter.get("/messages", validateQuery(messageQuerySchema), async (_req, res) => {
  const query = res.locals.query as { status?: string };
  const messages = await prisma.contactMessage.findMany({
    where: query.status ? { status: query.status } : undefined,
    orderBy: { createdAt: "desc" },
    take: 200,
    select: {
      id: true,
      name: true,
      email: true,
      message: true,
      status: true,
      createdAt: true,
    },
  });
  res.json(messages);
});

adminRouter.patch(
  "/messages/:id",
  validateParams(idParamSchema),
  validateBody(messageStatusUpdateSchema),
  async (_req, res) => {
    const { id } = res.locals.params as { id: string };
    const { status } = res.locals.body as { status: string };
    const updated = await prisma.contactMessage.update({
      where: { id },
      data: { status },
      select: {
        id: true,
        name: true,
        email: true,
        message: true,
        status: true,
        createdAt: true,
      },
    });
    res.json(updated);
  },
);

adminRouter.delete("/messages/:id", validateParams(idParamSchema), async (_req, res) => {
  const { id } = res.locals.params as { id: string };
  await prisma.contactMessage.delete({ where: { id } });
  res.status(204).send();
});

// Site Settings
adminRouter.get("/settings", async (_req, res) => {
  const settings = await prisma.siteSettings.findUnique({ where: { id: 1 } });
  res.json(
    settings ?? {
      id: 1,
      openToWork: true,
      stickyNoteText: "Building useful software.\nLearning something new every day.",
      toastTitle: "Open to Opportunities",
      toastSubtitle: "Remote internships, developer roles & meaningful collaborations.",
      resumeUrl: null,
    },
  );
});

adminRouter.post("/uploads/resume", uploadResume.single("resume"), async (req, res) => {
  if (!req.file) {
    throw new HttpError(400, "Resume PDF file is required.");
  }

  const existing = await prisma.siteSettings.findUnique({ where: { id: 1 } });
  const url = await uploadResumeToS3(req.file.buffer, req.file.mimetype);

  const settings = await prisma.siteSettings.upsert({
    where: { id: 1 },
    update: { resumeUrl: url },
    create: {
      id: 1,
      openToWork: true,
      stickyNoteText: "Building useful software.\nLearning something new every day.",
      toastTitle: "Open to Opportunities",
      toastSubtitle: "Remote internships, developer roles & meaningful collaborations.",
      resumeUrl: url,
    },
  });

  if (existing?.resumeUrl && existing.resumeUrl !== url) {
    await deleteProjectImageFromS3(existing.resumeUrl).catch(() => {});
  }

  res.status(201).json({ url, settings });
});

adminRouter.put("/settings", validateBody(siteSettingsSchema), async (_req, res) => {
  const body = res.locals.body as typeof siteSettingsSchema._output;
  const existing = await prisma.siteSettings.findUnique({
    where: { id: 1 },
    select: { resumeUrl: true },
  });

  const updated = await prisma.siteSettings.upsert({
    where: { id: 1 },
    update: body,
    create: { id: 1, ...body },
  });

  if (existing?.resumeUrl && existing.resumeUrl !== body.resumeUrl) {
    await deleteProjectImageFromS3(existing.resumeUrl).catch(() => {});
  }

  res.json(updated);
});

// Analytics Dashboard (lean summary, single bounded DB query)
adminRouter.get("/analytics", validateQuery(analyticsRangeSchema.partial()), async (_req, res) => {
  const query = res.locals.query as { range?: "7d" | "8d" | "30d" | "90d" };
  const days = query.range === "90d" ? 90 : query.range === "30d" ? 30 : query.range === "8d" ? 8 : 7;
  const now = new Date();
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - (days - 1)));

  const events = await prisma.analyticsEvent
    .findMany({
      where: { createdAt: { gte: start } },
      select: { eventType: true, deviceType: true, visitorHash: true, createdAt: true },
      orderBy: { createdAt: "asc" },
      take: 50000,
    })
    .catch((err: unknown) => {
      if (err && typeof err === "object" && "code" in err && err.code === "P2021") {
        return [];
      }
      throw err;
    });

  const dayMap = new Map<string, { views: number; visitors: Set<string> }>();
  for (let i = 0; i < days; i++) {
    const d = new Date(start.getTime() + i * 24 * 60 * 60 * 1000);
    dayMap.set(d.toISOString().slice(0, 10), { views: 0, visitors: new Set() });
  }

  let totalViews = 0;
  const allVisitors = new Set<string>();
  const devices = { desktop: 0, mobile: 0, tablet: 0 };

  for (const ev of events) {
    allVisitors.add(ev.visitorHash);
    if (ev.eventType === "page_view") {
      totalViews += 1;
      const bucket = dayMap.get(ev.createdAt.toISOString().slice(0, 10));
      if (bucket) {
        bucket.views += 1;
        bucket.visitors.add(ev.visitorHash);
      }
      if (ev.deviceType === "mobile") devices.mobile += 1;
      else if (ev.deviceType === "tablet") devices.tablet += 1;
      else devices.desktop += 1;
    }
  }

  const dailySeries = Array.from(dayMap.entries()).map(([date, bucket]) => {
    const dt = new Date(`${date}T00:00:00Z`);
    return {
      date,
      day: dt.toLocaleDateString("en-US", { weekday: "narrow", timeZone: "UTC" }),
      label: dt.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }),
      views: bucket.views,
      visitors: bucket.visitors.size,
    };
  });

  res.json({
    totalViews,
    uniqueVisitors: allVisitors.size,
    dailySeries,
    devices,
  });
});
