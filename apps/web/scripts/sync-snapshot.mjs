/**
 * Deterministically copies the Stage 1 validated snapshot from apps/api into apps/web/src/data
 * when the monorepo api data file is present (and verifies SHA-256 structure).
 * In standalone frontend builds (e.g. Vercel rootDirectory=apps/web), preserves the bundled snapshot.
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const webRoot = path.resolve(__dirname, "..");
const sourceSnapshot = path.resolve(webRoot, "../api/app/data/snapshot.v1.json");
const targetSnapshot = path.resolve(webRoot, "src/data/snapshot.v1.json");

fs.mkdirSync(path.dirname(targetSnapshot), { recursive: true });

if (fs.existsSync(sourceSnapshot)) {
  const sourceBytes = fs.readFileSync(sourceSnapshot);
  const parsed = JSON.parse(sourceBytes.toString("utf-8"));
  if (!parsed || typeof parsed.content_hash !== "string" || parsed.content_hash.length !== 64) {
    throw new Error("Source snapshot.v1.json failed structural hash check.");
  }
  const sourceDigest = crypto.createHash("sha256").update(sourceBytes).digest("hex");
  const targetExists = fs.existsSync(targetSnapshot);
  const targetDigest = targetExists
    ? crypto.createHash("sha256").update(fs.readFileSync(targetSnapshot)).digest("hex")
    : null;

  if (sourceDigest !== targetDigest) {
    fs.writeFileSync(targetSnapshot, sourceBytes);
    console.log(`[sync-snapshot] Synchronized snapshot.v1.json (content_hash=${parsed.content_hash.slice(0, 12)})`);
  } else {
    console.log(`[sync-snapshot] Snapshot up-to-date (content_hash=${parsed.content_hash.slice(0, 12)})`);
  }
} else if (fs.existsSync(targetSnapshot)) {
  const parsed = JSON.parse(fs.readFileSync(targetSnapshot, "utf-8"));
  console.log(`[sync-snapshot] Using bundled snapshot.v1.json (content_hash=${parsed.content_hash.slice(0, 12)})`);
} else {
  throw new Error("Neither source nor bundled snapshot.v1.json exists.");
}
