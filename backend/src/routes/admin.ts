import { Router } from "express";
import { prisma } from "../db/prisma.js";
import { requireAuth } from "../middleware/auth.js";
import { requireCsrf } from "../middleware/csrf.js";
import { validateBody, validateParams, validateQuery } from "../middleware/validate.js";
import { idParamSchema } from "../schemas/common.js";
import {
  messageQuerySchema,
  messageStatusUpdateSchema,
  productBodySchema,
  projectBodySchema,
  siteSettingsSchema,
} from "../schemas/portfolio.js";
import { serializeProduct, serializeProject } from "../utils/serializers.js";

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
adminRouter.get("/projects", async (_req, res) => {
  const projects = await prisma.project.findMany({
    orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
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
  const updated = await prisma.project.update({
    where: { id },
    data: {
      ...body,
      techStack: JSON.stringify(body.techStack),
    },
  });
  res.json(serializeProject(updated));
});

adminRouter.delete("/projects/:id", validateParams(idParamSchema), async (_req, res) => {
  const { id } = res.locals.params as { id: string };
  await prisma.project.delete({ where: { id } });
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
  const updated = await prisma.product.update({
    where: { id },
    data: {
      ...body,
      techBadges: JSON.stringify(body.techBadges),
    },
  });
  res.json(serializeProduct(updated));
});

adminRouter.delete("/products/:id", validateParams(idParamSchema), async (_req, res) => {
  const { id } = res.locals.params as { id: string };
  await prisma.product.delete({ where: { id } });
  res.status(204).send();
});

// Contact Messages Inbox
adminRouter.get("/messages", validateQuery(messageQuerySchema), async (_req, res) => {
  const query = res.locals.query as { status?: string };
  const messages = await prisma.contactMessage.findMany({
    where: query.status ? { status: query.status } : undefined,
    orderBy: { createdAt: "desc" },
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
      stickyNoteText: "Building fast web\n& desktop apps",
      toastTitle: "Taking new projects",
      toastSubtitle: "Web apps, desktop software and AI systems. I reply within 24 hours.",
      resumeUrl: null,
    },
  );
});

adminRouter.put("/settings", validateBody(siteSettingsSchema), async (_req, res) => {
  const body = res.locals.body as typeof siteSettingsSchema._output;
  const updated = await prisma.siteSettings.upsert({
    where: { id: 1 },
    update: body,
    create: { id: 1, ...body },
  });
  res.json(updated);
});
