import {
  DeleteObjectCommand,
  DeleteObjectsCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import crypto from "node:crypto";
import { env } from "../config/env.js";
import { logger } from "../config/logger.js";
import { HttpError } from "../middleware/errorHandler.js";

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

function hasValidMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (mimeType === "image/png") {
    return (
      buffer.length >= 8 &&
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a
    );
  }
  if (mimeType === "image/jpeg") {
    return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === "image/webp") {
    return (
      buffer.length >= 12 &&
      buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  if (mimeType === "image/avif") {
    if (buffer.length < 12 || buffer.subarray(4, 8).toString("ascii") !== "ftyp") {
      return false;
    }
    const brand = buffer.subarray(8, 12).toString("ascii");
    return brand === "avif" || brand === "avis" || brand === "mif1";
  }
  if (mimeType === "application/pdf") {
    return buffer.length >= 5 && buffer.subarray(0, 5).toString("ascii") === "%PDF-";
  }
  return false;
}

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
  if (cfg.publicUrl) return cfg.publicUrl;
  if (cfg.endpoint) {
    const normalized = cfg.endpoint
      .replace(/\.storage\.supabase\.co\/storage\/v1\/s3$/, ".supabase.co/storage/v1/object/public")
      .replace(/\/storage\/v1\/s3$/, "/storage/v1/object/public");
    return `${normalized}/${cfg.bucket}`;
  }
  return `https://${cfg.bucket}.s3.${cfg.region}.amazonaws.com`;
}

export async function uploadProjectImageToS3(buffer: Buffer, mimeType: string): Promise<string> {
  const ext = MIME_TO_EXT[mimeType];
  if (!ext || !hasValidMagicBytes(buffer, mimeType)) {
    throw new HttpError(400, "Invalid or unsupported image file. Use PNG, JPEG, WebP, or AVIF.");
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

export async function uploadResumeToS3(buffer: Buffer, mimeType: string): Promise<string> {
  if (mimeType !== "application/pdf" || !hasValidMagicBytes(buffer, mimeType)) {
    throw new HttpError(400, "Resume must be a valid PDF file.");
  }

  const cfg = getS3Config();
  const client = getS3Client(cfg);

  const key = `resume/${Date.now()}-${crypto.randomUUID()}.pdf`;
  await client.send(
    new PutObjectCommand({
      Bucket: cfg.bucket,
      Key: key,
      Body: buffer,
      ContentType: "application/pdf",
      ContentDisposition: "inline",
      CacheControl: "public, max-age=31536000, immutable",
    }),
  );

  return `${getPublicBaseUrl(cfg)}/${key}`;
}

export async function clearBucketObjects(): Promise<number> {
  const { AWS_REGION, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_S3_BUCKET } = env;
  if (!AWS_REGION || !AWS_ACCESS_KEY_ID || !AWS_SECRET_ACCESS_KEY || !AWS_S3_BUCKET) {
    logger.warn("S3 storage is not configured; skipping bucket cleanup.");
    return 0;
  }

  const cfg = getS3Config();
  const client = getS3Client(cfg);
  let deletedCount = 0;
  let continuationToken: string | undefined;

  do {
    const listed = await client.send(
      new ListObjectsV2Command({
        Bucket: cfg.bucket,
        ContinuationToken: continuationToken,
      }),
    );

    const keys = (listed.Contents ?? [])
      .map((obj) => obj.Key)
      .filter((key): key is string => Boolean(key));

    if (keys.length > 0) {
      await client.send(
        new DeleteObjectsCommand({
          Bucket: cfg.bucket,
          Delete: {
            Objects: keys.map((Key) => ({ Key })),
            Quiet: true,
          },
        }),
      );
      deletedCount += keys.length;
    }

    continuationToken = listed.IsTruncated ? listed.NextContinuationToken : undefined;
  } while (continuationToken);

  return deletedCount;
}
