import { GetObjectCommand, HeadBucketCommand, S3Client } from "@aws-sdk/client-s3";
import { readFile } from "node:fs/promises";
import path from "node:path";

type S3Config = { endpoint: string; bucket: string; accessKeyId: string; secretAccessKey: string };

export function isSafeBookKey(key: string) {
  return typeof key === "string" && key.length > 0 && key.length <= 512 &&
    !key.startsWith("/") && !key.includes("\\") &&
    key.split("/").every(part => part.length > 0 && part !== "." && part !== "..");
}

export function isBookStorageConfigured() {
  const values = [process.env.S3_ENDPOINT, process.env.S3_BUCKET, process.env.S3_ACCESS_KEY_ID, process.env.S3_SECRET_ACCESS_KEY];
  if (values.some(Boolean)) return values.every(Boolean);
  return Boolean(process.env.BOOK_FILES_DIR);
}

function s3Config(): S3Config | null {
  const endpoint = process.env.S3_ENDPOINT;
  const bucket = process.env.S3_BUCKET;
  const accessKeyId = process.env.S3_ACCESS_KEY_ID;
  const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY;
  const configured = [endpoint, bucket, accessKeyId, secretAccessKey].some(Boolean);
  if (!configured) return null;
  if (!endpoint || !bucket || !accessKeyId || !secretAccessKey) {
    throw new Error("BOOK_STORAGE_NOT_CONFIGURED");
  }
  return { endpoint, bucket, accessKeyId, secretAccessKey };
}

export async function checkS3BookStorage(): Promise<{ configured: boolean; reachable: boolean }> {
  let config: S3Config | null;
  try {
    config = s3Config();
  } catch {
    return { configured: false, reachable: false };
  }
  if (!config) return { configured: false, reachable: false };

  try {
    const client = new S3Client({
      region: process.env.S3_REGION || "auto",
      endpoint: config.endpoint,
      forcePathStyle: true,
      credentials: { accessKeyId: config.accessKeyId, secretAccessKey: config.secretAccessKey },
    });
    await client.send(new HeadBucketCommand({ Bucket: config.bucket }), {
      abortSignal: AbortSignal.timeout(5000),
    });
    return { configured: true, reachable: true };
  } catch {
    return { configured: true, reachable: false };
  }
}

export async function readBookFile(key: string): Promise<Buffer> {
  if (!isSafeBookKey(key)) throw new Error("BOOK_FILE_KEY_INVALID");

  const config = s3Config();
  if (config) {
    try {
      const client = new S3Client({
        region: process.env.S3_REGION || "auto",
        endpoint: config.endpoint,
        forcePathStyle: true,
        credentials: { accessKeyId: config.accessKeyId, secretAccessKey: config.secretAccessKey },
      });
      const result = await client.send(new GetObjectCommand({ Bucket: config.bucket, Key: key }));
      if (!result.Body) throw new Error("BOOK_FILE_NOT_FOUND");
      return Buffer.from(await result.Body.transformToByteArray());
    } catch (error) {
      if (error instanceof Error && error.message === "BOOK_FILE_NOT_FOUND") throw error;
      const status = (error as { $metadata?: { httpStatusCode?: number } })?.$metadata?.httpStatusCode;
      const name = (error as { name?: string })?.name;
      if (status === 404 || name === "NoSuchKey" || name === "NotFound") throw new Error("BOOK_FILE_NOT_FOUND");
      throw new Error("BOOK_STORAGE_UNAVAILABLE");
    }
  }

  if (process.env.NODE_ENV === "production" && !process.env.BOOK_FILES_DIR) {
    throw new Error("BOOK_STORAGE_NOT_CONFIGURED");
  }

  const root = path.resolve(process.env.BOOK_FILES_DIR || "private-books");
  const filePath = path.resolve(root, key);
  if (!filePath.startsWith(root + path.sep)) throw new Error("BOOK_FILE_KEY_INVALID");
  try {
    return await readFile(filePath);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") throw new Error("BOOK_FILE_NOT_FOUND");
    throw new Error("BOOK_STORAGE_UNAVAILABLE");
  }
}
