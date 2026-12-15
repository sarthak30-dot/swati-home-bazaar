// Standardises a product photo to 800x800 webp: white background, ~8% uniform
// padding, aspect ratio preserved.
//   node scripts/process-images.mjs <in-dir> <out-dir>   (batch)
import { readdirSync, readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { join, basename } from "node:path";
import sharp from "sharp";

export const SIZE = 800;
export const PAD = Math.round(SIZE * 0.08); // 8% on every side
export const QUALITY = 82;

export async function processImage(input) {
  const inner = SIZE - PAD * 2;
  return sharp(input)
    .flatten({ background: "#FFFFFF" })
    .resize(inner, inner, { fit: "contain", background: "#FFFFFF" })
    .extend({ top: PAD, bottom: PAD, left: PAD, right: PAD, background: "#FFFFFF" })
    .webp({ quality: QUALITY })
    .toBuffer();
}

if (process.argv[1]?.endsWith("process-images.mjs")) {
  const [inDir, outDir] = process.argv.slice(2);
  if (!inDir || !outDir) {
    console.error("usage: node scripts/process-images.mjs <in-dir> <out-dir>");
    process.exit(1);
  }
  mkdirSync(outDir, { recursive: true });
  let n = 0;
  for (const f of readdirSync(inDir)) {
    if (!/\.(jpe?g|png|webp)$/i.test(f)) continue;
    const out = await processImage(readFileSync(join(inDir, f)));
    writeFileSync(join(outDir, basename(f).replace(/\.[^.]+$/, ".webp")), out);
    n++;
  }
  console.log(`processed ${n} images -> ${outDir}`);
}
