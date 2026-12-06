import type { CookieOptions, NextFunction, Request, Response } from "express";
import { SignJWT, jwtVerify } from "jose";
import { env } from "../config/env.js";

export const ACCESS_COOKIE_NAME = "access_token";
export const REFRESH_COOKIE_NAME = "refresh_token";

const accessKey = new TextEncoder().encode(env.JWT_ACCESS_SECRET);
const refreshKey = new TextEncoder().encode(env.JWT_REFRESH_SECRET);

export interface AdminJwtPayload {
  sub: string;
  email: string;
}

export async function signAccessToken(payload: AdminJwtPayload): Promise<string> {
  return new SignJWT({ email: payload.email })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime("15m")
    .sign(accessKey);
}

export async function signRefreshToken(payload: AdminJwtPayload & { jti: string }): Promise<string> {
  return new SignJWT({ email: payload.email })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setJti(payload.jti)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(refreshKey);
}

export async function verifyAccessToken(token: string): Promise<AdminJwtPayload> {
  const { payload } = await jwtVerify(token, accessKey);
  if (typeof payload.sub !== "string" || typeof payload.email !== "string") {
    throw new Error("Invalid access token payload");
  }
  return { sub: payload.sub, email: payload.email };
}

export async function verifyRefreshToken(token: string): Promise<AdminJwtPayload & { jti: string }> {
  const { payload } = await jwtVerify(token, refreshKey);
  if (typeof payload.sub !== "string" || typeof payload.email !== "string" || typeof payload.jti !== "string") {
    throw new Error("Invalid refresh token payload");
  }
  return { sub: payload.sub, email: payload.email, jti: payload.jti };
}

function baseCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    sameSite: env.COOKIE_SAME_SITE,
    secure: env.NODE_ENV === "production" || env.COOKIE_SAME_SITE === "none",
  };
}

export function setAuthCookies(res: Response, accessToken: string, refreshToken: string): void {
  res.cookie(ACCESS_COOKIE_NAME, accessToken, {
    ...baseCookieOptions(),
    path: "/",
    maxAge: 15 * 60 * 1000,
  });
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
    ...baseCookieOptions(),
    path: "/api/v1/auth",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

export function clearAuthCookies(res: Response): void {
  res.clearCookie(ACCESS_COOKIE_NAME, { ...baseCookieOptions(), path: "/" });
  res.clearCookie(REFRESH_COOKIE_NAME, { ...baseCookieOptions(), path: "/api/v1/auth" });
}

export async function requireAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  const token = req.cookies?.[ACCESS_COOKIE_NAME] as string | undefined;
  if (!token) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }

  try {
    const admin = await verifyAccessToken(token);
    res.locals.admin = admin;
    next();
  } catch {
    res.status(401).json({ error: "Invalid or expired session" });
  }
}
