import { DeleteObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import crypto from "node:crypto";
import { env } from "../config/env.js";
import { HttpError } from "../middleware/errorHandler.js";

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

let cachedClient: S3Client | null = null;

function getS3Config() {
  const { AWS_REGION, AWS_S3_ENDPOINT, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_S3_BUCKET, AWS_S3_PUBLIC_URL } = env;
  if (!AWS_REGION || !AWS_ACCESS_KEY_ID || !AWS_SECRET_ACCESS_KEY || !AWS_S3_BUCKET) {
    throw new HttpError(503, "S3 storage is not configured on the server.");
  }
  return {
    region: AWS_REGION,
    endpoint: AWS_S3_ENDPOINT?.replace(/\/$/, ""),
    accessKeyId: AWS_ACCESS_KEY_ID,
    secretAccessKey: AWS_SECRET_ACCESS_KEY,
    bucket: AWS_S3_BUCKET,
    publicUrl: AWS_S3_PUBLIC_URL?.replace(/\/$/, ""),
  };
}

function getS3Client(cfg: ReturnType<typeof getS3Config>): S3Client {
  if (!cachedClient) {
    cachedClient = new S3Client({
      region: cfg.region,
      ...(cfg.endpoint ? { endpoint: cfg.endpoint, forcePathStyle: true } : {}),
      credentials: {
        accessKeyId: cfg.accessKeyId,
        secretAccessKey: cfg.secretAccessKey,
      },
    });
  }
  return cachedClient;
}

function getPublicBaseUrl(cfg: ReturnType<typeof getS3Config>): string {
  return (
    cfg.publicUrl ??
    (cfg.endpoint
      ? `${cfg.endpoint.replace(/\/storage\/v1\/s3$/, "/storage/v1/object/public")}/${cfg.bucket}`
      : `https://${cfg.bucket}.s3.${cfg.region}.amazonaws.com`)
  );
}

export async function uploadProjectImageToS3(buffer: Buffer, mimeType: string): Promise<string> {
  const ext = MIME_TO_EXT[mimeType];
  if (!ext) {
    throw new HttpError(400, "Unsupported image format. Use PNG, JPEG, WebP, or AVIF.");
  }

  const cfg = getS3Config();
  const client = getS3Client(cfg);

  const key = `projects/${Date.now()}-${crypto.randomUUID()}.${ext}`;
  await client.send(
    new PutObjectCommand({
      Bucket: cfg.bucket,
      Key: key,
      Body: buffer,
      ContentType: mimeType,
      CacheControl: "public, max-age=31536000, immutable",
    }),
  );

  return `${getPublicBaseUrl(cfg)}/${key}`;
}

export async function deleteProjectImageFromS3(imageUrl: string | null | undefined): Promise<void> {
  if (!imageUrl) return;
  const { AWS_REGION, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_S3_BUCKET } = env;
  if (!AWS_REGION || !AWS_ACCESS_KEY_ID || !AWS_SECRET_ACCESS_KEY || !AWS_S3_BUCKET) {
    return;
  }

  const cfg = getS3Config();
  const baseUrl = `${getPublicBaseUrl(cfg)}/`;
  if (!imageUrl.startsWith(baseUrl)) return;

  const key = imageUrl.slice(baseUrl.length).split("?")[0];
  if (!key) return;

  const client = getS3Client(cfg);
  await client.send(
    new DeleteObjectCommand({
      Bucket: cfg.bucket,
      Key: key,
    }),
  );
}
