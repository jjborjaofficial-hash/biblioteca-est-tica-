import { createHash } from "node:crypto";
import { readFile, realpath } from "node:fs/promises";
import path from "node:path";
import { HeadObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import catalogue from "../livros/catalogo.json";

async function main() {
  
  const required = ["S3_ENDPOINT", "S3_BUCKET", "S3_ACCESS_KEY_ID", "S3_SECRET_ACCESS_KEY"] as const;
  for (const key of required) if (!process.env[key]) throw new Error(`Missing required environment variable: ${key}`);
  const sourceDir = process.env.SOURCE_PDFS_DIR;
  const sourceBase = (process.env.SOURCE_PDFS_BASE_URL || "https://raw.githubusercontent.com/jjborjaofficial-hash/biblioteca-est-tica-/main/").replace(/\/$/, "") + "/";
  const root = sourceDir ? await realpath(sourceDir) : null;
  const client = new S3Client({
    region: process.env.S3_REGION || "auto",
    endpoint: process.env.S3_ENDPOINT,
    forcePathStyle: true,
    credentials: { accessKeyId: process.env.S3_ACCESS_KEY_ID!, secretAccessKey: process.env.S3_SECRET_ACCESS_KEY! },
  });
  const bucket = process.env.S3_BUCKET!;
  const dryRun = process.argv.includes("--dry-run");
  
  if (catalogue.paid.length !== 30) throw new Error(`Expected exactly 30 paid PDFs, found ${catalogue.paid.length}.`);
  const keys = catalogue.paid.map(book => book.fileKey);
  if (keys.some(key => !key) || new Set(keys).size !== keys.length) {
    throw new Error("Paid catalogue contains a missing or duplicate fileKey.");
  }
  
  async function loadPdf(key: string): Promise<Buffer> {
    if (root) {
      const filePath = await realpath(path.resolve(root, key));
      if (!filePath.startsWith(root + path.sep)) throw new Error(`File escapes source directory: ${key}`);
      return readFile(filePath);
    }
    const response = await fetch(sourceBase + encodeURIComponent(key), { signal: AbortSignal.timeout(60_000) });
    if (!response.ok) throw new Error(`Source PDF fetch failed for ${key}: HTTP ${response.status}`);
    return Buffer.from(await response.arrayBuffer());
  }
  
  // Preflight the complete lot before writing anything to R2. This prevents a
  // missing or malformed later file from leaving a silently partial migration.
  const validated = [];
  for (const book of catalogue.paid) {
    const key = book.fileKey!;
    if (key.startsWith("/") || key.includes("\\") || key.split("/").some(part => !part || part === "." || part === "..")) {
      throw new Error(`Unsafe fileKey for book: ${book.slug}`);
    }
    const data = await loadPdf(key);
    if (data.length < 8 || data.subarray(0, 5).toString("ascii") !== "%PDF-") {
      throw new Error(`Invalid PDF signature: ${book.slug}`);
    }
    validated.push({ book, key, data, digest: createHash("sha256").update(data).digest("hex") });
  }
  console.log(`Preflight passed: ${validated.length}/30 unique paid PDFs have valid PDF signatures.`);
  if (dryRun) {
    for (const item of validated) console.log(`DRY-RUN ${item.book.slug}: ${item.data.length} bytes sha256=${item.digest}`);
    console.log("Dry-run passed: no objects uploaded.");
  } else {
    let uploaded = 0;
    for (const item of validated) {
      await client.send(new PutObjectCommand({
        Bucket: bucket,
        Key: item.key,
        Body: item.data,
        ContentLength: item.data.length,
        ContentType: "application/pdf",
        Metadata: { sha256: item.digest, bookslug: item.book.slug },
      }));
      const head = await client.send(new HeadObjectCommand({ Bucket: bucket, Key: item.key }));
      if (head.ContentLength !== item.data.length || head.ContentType !== "application/pdf" || head.Metadata?.sha256 !== item.digest) {
        throw new Error(`R2 verification failed: ${item.book.slug}`);
      }
      uploaded++;
      console.log(`VERIFIED ${uploaded}/30: ${item.book.slug}`);
    }
    if (uploaded !== 30) throw new Error(`Incomplete migration: ${uploaded}/30 verified.`);
    console.log("Migration complete: 30/30 paid PDFs uploaded and verified in private R2.");
  }
}

main().catch(error => {
  console.error("R2 book migration failed:", error);
  process.exitCode = 1;
});
