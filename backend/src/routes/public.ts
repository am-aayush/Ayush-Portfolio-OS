import { Router } from "express";
import { prisma } from "../db/prisma.js";
import { contactLimiter } from "../middleware/rateLimit.js";
import { validateBody } from "../middleware/validate.js";
import { contactSchema } from "../schemas/portfolio.js";
import { hashIp } from "../utils/crypto.js";
import { serializeProduct, serializeProject } from "../utils/serializers.js";

export const publicRouter = Router();

publicRouter.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

publicRouter.get("/portfolio", async (_req, res) => {
  const [projects, products, settings] = await Promise.all([
    prisma.project.findMany({
      where: { isPublished: true },
      orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
    }),
    prisma.product.findMany({
      where: { isPublished: true },
      orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
    }),
    prisma.siteSettings.findUnique({ where: { id: 1 } }),
  ]);

  res.json({
    projects: projects.map(serializeProject),
    products: products.map(serializeProduct),
    settings: settings ?? {
      id: 1,
      openToWork: true,
      stickyNoteText: "Building fast web\n& desktop apps",
      toastTitle: "Taking new projects",
      toastSubtitle: "Web apps, desktop software and AI systems. I reply within 24 hours.",
      resumeUrl: null,
    },
  });
});

publicRouter.post("/contact", contactLimiter, validateBody(contactSchema), async (req, res) => {
  const body = res.locals.body as { name: string; email: string; message: string; website?: string };

  // Honeypot field: bots filling `website` get a silent 201 without DB persistence
  if (body.website && body.website.trim().length > 0) {
    res.status(201).json({ ok: true });
    return;
  }

  const created = await prisma.contactMessage.create({
    data: {
      name: body.name,
      email: body.email,
      message: body.message,
      status: "unread",
      ipHash: hashIp(req.ip ?? "unknown"),
    },
    select: { id: true, createdAt: true },
  });

  res.status(201).json({ id: created.id, createdAt: created.createdAt });
});
