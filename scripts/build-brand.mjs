/**
 * Builds every logo variant from the approved emblem (brand/source/qitl-emblem.png, the green-and-gold hexagonal
 * ribbon). Run: node scripts/build-brand.mjs
 * Outputs (committed): public/brand/*, src/app/icon.png, src/app/apple-icon.png, src/app/opengraph-image.png.
 *
 * The emblem is used exactly as supplied: only its transparent margin is trimmed and it is resized. It is never
 * recoloured or redrawn. Where it sits on a ground (icons, social card) that ground is Ivory, so the green reads.
 * The wordmark beside it is live text (see src/components/shell/Logo.tsx); the raster lockups here draw the same
 * words as text. The earlier arch artwork stays in brand/source/qitl-logo.webp for reference only.
 */
import sharp from "sharp";
import { mkdirSync } from "node:fs";

const SRC = "brand/source/qitl-emblem.png";
const OUT = "public/brand";
mkdirSync(OUT, { recursive: true });

const IVORY = { r: 247, g: 243, b: 234, alpha: 1 }; // --surface
const EVERGREEN = "#0c2927"; // --brand
const BRASS = "#b8944d"; // --brass (fill only)
const INK_MUTED = "#55635f"; // --ink-muted
const NAME = "QITL";
const TAGLINE = "Quranic & Islamic TimeLine"; // keep in step with src/lib/brand.ts

const emblem = await sharp(SRC).ensureAlpha().trim({ threshold: 1 }).png().toBuffer();

// Compact mark (square). The "dark" files are the same artwork: the emblem has no light variant, so it is not
// recoloured for dark grounds.
for (const suffix of ["", "-dark"]) {
  await sharp(emblem).resize({ height: 256 }).png().toFile(`${OUT}/qitl-mark${suffix}.png`);
  await sharp(emblem).resize({ height: 128 }).webp({ quality: 92, alphaQuality: 100 }).toFile(`${OUT}/qitl-mark${suffix}.webp`);
}

/** Emblem + name + tagline as one image, `h` tall, text in `ink`/`muted`, transparent ground. */
async function lockup(h, ink, muted) {
  const mark = await sharp(emblem).resize({ height: h }).png().toBuffer();
  const mw = (await sharp(mark).metadata()).width;
  const textW = Math.round(h * 2.1);
  const svg = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${textW}" height="${h}">
      <text x="0" y="${h * 0.52}" font-family="'Source Serif 4', Georgia, serif" font-size="${h * 0.46}" font-weight="600" letter-spacing="${h * 0.06}" fill="${ink}">${NAME}</text>
      <rect x="0" y="${h * 0.63}" width="${textW * 0.96}" height="${Math.max(2, h * 0.012)}" fill="${BRASS}"/>
      <text x="2" y="${h * 0.8}" font-family="'IBM Plex Sans', Arial, sans-serif" font-size="${h * 0.105}" font-weight="600" letter-spacing="${h * 0.012}" fill="${muted}">${TAGLINE.toUpperCase().replace(/&/g, "&amp;")}</text>
    </svg>`,
  );
  const gap = Math.round(h * 0.2);
  return sharp({ create: { width: mw + gap + textW, height: h, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([
      { input: mark, left: 0, top: 0 },
      { input: svg, left: mw + gap, top: 0 },
    ])
    .png()
    .toBuffer();
}

const full = await lockup(400, EVERGREEN, INK_MUTED);
await sharp(full).resize({ width: 1200 }).png({ compressionLevel: 9 }).toFile(`${OUT}/qitl-logo.png`);
await sharp(full).resize({ width: 640 }).webp({ quality: 92, alphaQuality: 100 }).toFile(`${OUT}/qitl-logo.webp`);
const fullDark = await lockup(400, "#f7f3ea", "#dce5df");
await sharp(fullDark).resize({ width: 1200 }).png({ compressionLevel: 9 }).toFile(`${OUT}/qitl-logo-dark.png`);
await sharp(fullDark).resize({ width: 640 }).webp({ quality: 92, alphaQuality: 100 }).toFile(`${OUT}/qitl-logo-dark.webp`);

// App icons: the emblem on Ivory, padded so it reads at 16-32px.
async function icon(size, file, pad = 0.1) {
  const inner = Math.round(size * (1 - pad * 2));
  const mark = await sharp(emblem).resize({ width: inner, height: inner, fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
  await sharp({ create: { width: size, height: size, channels: 4, background: IVORY } })
    .composite([{ input: mark, gravity: "center" }])
    .png()
    .toFile(file);
}
await icon(512, "src/app/icon.png");
await icon(180, "src/app/apple-icon.png", 0.12);
await icon(512, `${OUT}/qitl-icon-512.png`);
await icon(192, `${OUT}/qitl-icon-192.png`);

// Open Graph: the lockup centred on Ivory with a brass rule along the foot.
const og = await sharp(full).resize({ width: 960 }).png().toBuffer();
const ogMeta = await sharp(og).metadata();
await sharp({ create: { width: 1200, height: 630, channels: 4, background: IVORY } })
  .composite([
    { input: og, left: Math.round((1200 - ogMeta.width) / 2), top: Math.round((630 - ogMeta.height) / 2) },
    { input: { create: { width: 1200, height: 8, channels: 4, background: BRASS } }, left: 0, top: 622 },
  ])
  .png()
  .toFile("src/app/opengraph-image.png");

console.log("brand: wrote public/brand/*, src/app/icon.png, apple-icon.png, opengraph-image.png");
