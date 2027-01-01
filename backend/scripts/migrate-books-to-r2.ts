import { createHash } from "node:crypto";
import { readFile, realpath } from "node:fs/promises";
import path from "node:path";
import { HeadObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import catalogue from "../livros/catalogo.json";

const required = ["S3_ENDPOINT", "S3_BUCKET", "S3_ACCESS_KEY_ID", "S3_SECRET_ACCESS_KEY"] as const;
for (const key of required) if (!process.env[key]) throw new Error(`Missing required environment variable: ${key}`);
const sourceDir = process.env.SOURCE_PDFS_DIR;
if (!sourceDir) throw new Error("SOURCE_PDFS_DIR must point to the authorized local PDF folder.");
const root = await realpath(sourceDir);
const client = new S3Client({
  region: process.env.S3_REGION || "auto",
  endpoint: process.env.S3_ENDPOINT,
  forcePathStyle: true,
  credentials: { accessKeyId: process.env.S3_ACCESS_KEY_ID!, secretAccessKey: process.env.S3_SECRET_ACCESS_KEY! },
});
const bucket = process.env.S3_BUCKET!;
const dryRun = process.argv.includes("--dry-run");
let uploaded = 0;

for (const book of catalogue.paid) {
  if (!book.fileKey || book.fileKey.startsWith("/") || book.fileKey.includes("\\") || book.fileKey.split("/").some(part => !part || part === "." || part === "..")) {
    throw new Error(`Unsafe or missing fileKey for book: ${book.slug}`);
  }
  const filePath = await realpath(path.resolve(root, book.fileKey));
  if (!filePath.startsWith(root + path.sep)) throw new Error(`File escapes source directory: ${book.slug}`);
  const data = await readFile(filePath);
  if (data.length < 8 || data.subarray(0, 5).toString("ascii") !== "%PDF-") throw new Error(`Invalid PDF signature: ${book.slug}`);
  const digest = createHash("sha256").update(data).digest("hex");
  if (dryRun) { console.log(`DRY-RUN ${book.slug}: ${data.length} bytes sha256=${digest}`); continue; }
  await client.send(new PutObjectCommand({ Bucket: bucket, Key: book.fileKey, Body: data, ContentLength: data.length, ContentType: "application/pdf", Metadata: { sha256: digest, bookslug: book.slug } }));
  const head = await client.send(new HeadObjectCommand({ Bucket: bucket, Key: book.fileKey }));
  if (head.ContentLength !== data.length || head.Metadata?.sha256 !== digest) throw new Error(`R2 verification failed: ${book.slug}`);
  uploaded++;
  console.log(`VERIFIED ${uploaded}/${catalogue.paid.length}: ${book.slug}`);
}
console.log(dryRun ? `Dry-run passed: ${catalogue.paid.length} paid PDFs validated; nothing uploaded.` : `Migration complete: ${uploaded}/${catalogue.paid.length} paid PDFs uploaded and verified in private R2.`);
