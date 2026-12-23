import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parseContent, type RawContent } from "../src/lib/schema";

export const root = path.join(import.meta.dirname, "..");
const files = ["business", "categories", "products", "promotions", "testimonials"] as const;

export const contentFile = (name: string) => path.join(root, "content", `${name}.json`);

export function readJson(name: string) {
  try {
    return JSON.parse(readFileSync(contentFile(name), "utf8"));
  } catch (error) {
    console.error(`content/${name}.json is not valid JSON. Look for a missing comma or quote.\n${(error as Error).message}`);
    process.exit(1);
  }
}

export function writeJson(name: string, data: unknown) {
  writeFileSync(contentFile(name), `${JSON.stringify(data, null, 2)}\n`);
}

export function check(overrides: Partial<RawContent> = {}) {
  const raw = { ...Object.fromEntries(files.map((f) => [f, readJson(f)])), ...overrides } as unknown as RawContent;
  const result = parseContent(raw);
  if (result.content) {
    const { products, categories } = result.content;
    const images = [
      ...products.flatMap((p) => p.images.map((i) => [`products.json: "${p.slug}"`, i.src])),
      ...categories.map((c) => [`categories.json: "${c.slug}"`, c.image]),
    ];
    for (const [where, src] of images)
      if (!existsSync(path.join(root, "public", src))) result.errors.push(`${where}: image not found: public${src}`);
  }
  return result;
}
