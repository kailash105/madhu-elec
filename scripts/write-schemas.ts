/** Writes JSON Schemas so editors such as VS Code can autocomplete and check the content files. */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { z } from "zod";
import * as s from "../src/lib/schema";
import { root } from "./files";

const dir = path.join(root, "content", "schemas");
mkdirSync(dir, { recursive: true });
const all = {
  business: s.businessSchema,
  categories: s.categoriesSchema,
  products: s.productsSchema,
  promotions: s.promotionsSchema,
  testimonials: s.testimonialsSchema,
};
for (const [name, schema] of Object.entries(all))
  writeFileSync(path.join(dir, `${name}.schema.json`), `${JSON.stringify(z.toJSONSchema(schema, { io: "input" }), null, 2)}\n`);
console.log(`Wrote ${Object.keys(all).length} schemas to content/schemas`);
