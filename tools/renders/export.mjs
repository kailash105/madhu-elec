/** Converts rendered PNGs to the WebP files the site uses: node tools/renders/export.mjs RENDER_DIR */
import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const dir = process.argv[2];
const out = path.join(import.meta.dirname, "../../public/images");
const CATEGORY = {
  televisions: "tv-43-1",
  refrigerators: "fridge-single-1",
  "washing-machines": "washer-front-1",
  fans: "fan-table-1",
  "kitchen-appliances": "mixer-1",
};

/** Fades the soft floor shadow out before the image edge so it never ends in a hard line. */
async function softened(file) {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const reach = w * 0.2;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const isShadow = data[i + 3] < 150 && Math.max(data[i], data[i + 1], data[i + 2]) < 40;
      if (!isShadow) continue;
      const t = Math.min(1, Math.min(x, y, w - 1 - x, h - 1 - y) / reach);
      data[i + 3] *= t * t * (3 - 2 * t);
    }
  return sharp(data, { raw: { width: w, height: h, channels: 4 } });
}

const files = readdirSync(dir).filter((f) => f.endsWith(".png"));
await Promise.all(
  files.map(async (f) => {
    const hero = f.startsWith("hero");
    const target = path.join(out, hero ? "site" : "products", f.replace(".png", ".webp"));
    const image = hero ? sharp(path.join(dir, f)) : await softened(path.join(dir, f));
    return image.webp({ quality: hero ? 88 : 86, alphaQuality: 90 }).toFile(target);
  }),
);
for (const [name, source] of Object.entries(CATEGORY)) {
  const file = path.join(dir, `${source}.png`);
  if (existsSync(file)) await (await softened(file)).webp({ quality: 86, alphaQuality: 90 }).toFile(path.join(out, "categories", `${name}.webp`));
}
console.log(`Exported ${files.length} images`);
