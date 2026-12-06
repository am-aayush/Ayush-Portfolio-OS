import { createHash, randomBytes } from "node:crypto";
import { env } from "../config/env.js";

export function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export function hashIp(ip: string): string {
  return sha256(`${ip}:${env.IP_HASH_SALT}`);
}

export function generateRandomToken(bytes = 48): string {
  return randomBytes(bytes).toString("hex");
}
