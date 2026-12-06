import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import { Router } from "express";
import { logger } from "../config/logger.js";
import { prisma } from "../db/prisma.js";
import {
  clearAuthCookies,
  REFRESH_COOKIE_NAME,
  requireAuth,
  setAuthCookies,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "../middleware/auth.js";
import { requireCsrf } from "../middleware/csrf.js";
import { loginLimiter } from "../middleware/rateLimit.js";
import { validateBody } from "../middleware/validate.js";
import { loginSchema } from "../schemas/auth.js";
import { sha256 } from "../utils/crypto.js";

const DUMMY_HASH = "$2b$12$C6UzMDM.H6dfI/f/IKcEe.1Y8m4l7Q4fK8z7wX6vJ8x5u9fK1p6eW";
const REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export const authRouter = Router();

authRouter.post("/login", loginLimiter, validateBody(loginSchema), async (req, res) => {
  const { email, password } = res.locals.body as { email: string; password: string };

  const admin = await prisma.admin.findUnique({ where: { email } });
  const passwordValid = await bcrypt.compare(password, admin?.passwordHash ?? DUMMY_HASH);

  if (!admin || !passwordValid) {
    logger.warn({ reqId: req.id, ip: req.ip, email }, "Failed admin login attempt");
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  const jti = randomUUID();
  const [accessToken, refreshToken] = await Promise.all([
    signAccessToken({ sub: admin.id, email: admin.email }),
    signRefreshToken({ sub: admin.id, email: admin.email, jti }),
  ]);

  await prisma.$transaction([
    prisma.refreshToken.deleteMany({
      where: { adminId: admin.id, expiresAt: { lt: new Date() } },
    }),
    prisma.refreshToken.create({
      data: {
        adminId: admin.id,
        tokenHash: sha256(refreshToken),
        expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
      },
    }),
  ]);

  setAuthCookies(res, accessToken, refreshToken);
  logger.info({ reqId: req.id, adminId: admin.id, email: admin.email }, "Admin logged in");
  res.json({ email: admin.email });
});

authRouter.post("/refresh", requireCsrf, async (req, res) => {
  const token = req.cookies?.[REFRESH_COOKIE_NAME] as string | undefined;
  if (!token) {
    res.status(401).json({ error: "Refresh token missing" });
    return;
  }

  try {
    const payload = await verifyRefreshToken(token);
    const tokenHash = sha256(token);

    const stored = await prisma.refreshToken.findUnique({ where: { tokenHash } });
    if (!stored) {
      clearAuthCookies(res);
      res.status(401).json({ error: "Refresh token invalid or expired" });
      return;
    }

    if (stored.revokedAt !== null) {
      // Reuse of a rotated/revoked refresh token: revoke all active sessions for this admin
      await prisma.refreshToken.updateMany({
        where: { adminId: stored.adminId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      logger.warn(
        { reqId: req.id, ip: req.ip, adminId: stored.adminId },
        "Refresh token reuse detected; revoked all active sessions",
      );
      clearAuthCookies(res);
      res.status(401).json({ error: "Refresh token reuse detected" });
      return;
    }

    if (stored.expiresAt <= new Date()) {
      clearAuthCookies(res);
      res.status(401).json({ error: "Refresh token invalid or expired" });
      return;
    }

    const newJti = randomUUID();
    const [newAccessToken, newRefreshToken] = await Promise.all([
      signAccessToken({ sub: payload.sub, email: payload.email }),
      signRefreshToken({ sub: payload.sub, email: payload.email, jti: newJti }),
    ]);

    const rotated = await prisma.$transaction(async (tx) => {
      const updated = await tx.refreshToken.updateMany({
        where: { id: stored.id, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      if (updated.count === 0) {
        return false;
      }
      await tx.refreshToken.deleteMany({
        where: { adminId: payload.sub, expiresAt: { lt: new Date() } },
      });
      await tx.refreshToken.create({
        data: {
          adminId: payload.sub,
          tokenHash: sha256(newRefreshToken),
          expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
        },
      });
      return true;
    });

    if (!rotated) {
      clearAuthCookies(res);
      res.status(401).json({ error: "Refresh token already rotated" });
      return;
    }

    setAuthCookies(res, newAccessToken, newRefreshToken);
    res.json({ email: payload.email });
  } catch {
    clearAuthCookies(res);
    res.status(401).json({ error: "Invalid refresh token" });
  }
});

authRouter.post("/logout", requireCsrf, async (req, res) => {
  const token = req.cookies?.[REFRESH_COOKIE_NAME] as string | undefined;
  if (token) {
    await prisma.refreshToken.updateMany({
      where: { tokenHash: sha256(token), revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }
  clearAuthCookies(res);
  res.json({ ok: true });
});

authRouter.get("/me", requireAuth, (_req, res) => {
  const admin = res.locals.admin as { sub: string; email: string };
  res.json({ email: admin.email });
});
