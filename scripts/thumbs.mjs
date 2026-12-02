// Captures public/thumbs/<slug>.webp (960x600) for every registry item from /preview/<slug>,
// plus a 480x300 copy in public/thumbs/sm/ that small grid cards load instead.
// usage: node scripts/thumbs.mjs [baseUrl=http://localhost:3000] [slug...]
//        node scripts/thumbs.mjs --resize-only [slug...]   (only rebuild the small copies)
// Capturing needs a running server (next dev or next start).
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(import.meta.dirname, "..");
const args = process.argv.slice(2);
const resizeOnly = args[0] === "--resize-only";
const [base = "http://localhost:3000", ...only] = resizeOnly ? ["", ...args.slice(1)] : args;
const slugs = only.length ? only : readdirSync(path.join(root, "src/registry/items"));
const outDir = path.join(root, "public/thumbs");
const smallDir = path.join(outDir, "sm");
mkdirSync(smallDir, { recursive: true });

const small = (slug) =>
  sharp(path.join(outDir, `${slug}.webp`))
    .resize(480, 300)
    .webp({ quality: 72, effort: 6 })
    .toFile(path.join(smallDir, `${slug}.webp`));

let failed = 0;
for (const slug of slugs) {
  try {
    if (!resizeOnly)
      execFileSync(
        "node",
        [path.join(root, "scripts/shot.mjs"), `${base}/preview/${slug}`, path.join(outDir, `${slug}.webp`), "960", "600", "3000", "480,300"],
        { stdio: "pipe" },
      );
    await small(slug);
    console.log(`ok   ${slug}`);
  } catch (e) {
    failed++;
    console.log(`FAIL ${slug}: ${String(e.stdout ?? e.message).trim().split("\n")[0]}`);
  }
}
console.log(`${slugs.length - failed}/${slugs.length} thumbnails`);
