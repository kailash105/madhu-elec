/** Catalogue helper. Run `npm run catalogue` to see the commands. */
import { existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import sharp from "sharp";
import { AVAILABILITY, type Product } from "../src/lib/schema";
import { todayInIndia } from "../src/lib/promotions";
import { check, readJson, root, writeJson } from "./files";

const HELP = `
Usage: npm run catalogue -- <command>

  list
  add    --name "..." --brand "..." --model "..." --category <slug> [--slug <slug>] --image <file> [--image <file>]
  price  <product-slug> <amount> [--mrp <amount>]     Sets a verified price, dated today
  price  <product-slug> hide                          Removes the price
  stock  <product-slug> <${AVAILABILITY.join(" | ")}>
  images <product-slug> <file> [<file> ...]           Replaces the product's images
  remove <product-slug>
`;

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    name: { type: "string" },
    brand: { type: "string" },
    model: { type: "string" },
    category: { type: "string" },
    slug: { type: "string" },
    mrp: { type: "string" },
    image: { type: "string", multiple: true },
  },
});
const [command, slug, ...rest] = positionals;
const file = readJson("products") as { products: Product[] };

function find() {
  return file.products.find((p) => p.slug === slug) ?? fail(`No product has the slug "${slug}". Run: npm run catalogue -- list`);
}

function save(message: string) {
  const { errors } = check({ products: file });
  if (errors.length) fail(`Nothing was saved:\n  - ${errors.join("\n  - ")}`);
  writeJson("products", file);
  console.log(message);
}

/** Square, web-sized copies. Padding matches the photo's own top-left corner colour. */
async function importImages(productSlug: string, name: string, sources: string[]) {
  const missing = sources.find((s) => !existsSync(s));
  if (missing) fail(`Photo not found: ${missing}`);
  mkdirSync(path.join(root, "public/images/products"), { recursive: true });
  const images: Product["images"] = [];
  for (const [i, source] of sources.entries()) {
    const src = `/images/products/${productSlug}-${i + 1}.webp`;
    const upright = await sharp(source).rotate().ensureAlpha().toBuffer();
    const [r, g, b, alpha] = await sharp(upright).extract({ left: 0, top: 0, width: 1, height: 1 }).raw().toBuffer();
    const output = await sharp(upright)
      .resize(1200, 1200, { fit: "contain", background: { r, g, b, alpha: alpha / 255 } })
      .webp({ quality: 86 })
      .toBuffer();
    await sharp(output).toFile(path.join(root, "public", src));
    images.push({ src, alt: i === 0 ? name : `${name}, photo ${i + 1}` });
  }
  return images;
}

function rupees(value: string | undefined, label: string) {
  const amount = Number(String(value).replace(/[₹,\s]/g, ""));
  return Number.isInteger(amount) && amount > 0 ? amount : fail(`${label} must be a whole number of rupees, for example 24990`);
}

switch (command) {
  case "list":
    for (const p of file.products)
      console.log(`${p.slug}\n    ${p.name} | ${p.price.verified ? `Rs ${p.price.amount}` : "no price"} | ${p.availability}${p.isSample ? " | SAMPLE" : ""}`);
    break;

  case "add": {
    const { name, brand, model, category, image } = values;
    if (!name || !brand || !model || !category || !image?.length) fail(`Some details are missing.\n${HELP}`);
    const newSlug = values.slug ?? `${brand} ${name} ${model}`.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    if (file.products.some((p) => p.slug === newSlug)) fail(`A product with the slug "${newSlug}" already exists.`);
    if (!readJson("categories").categories.some((c: { slug: string }) => c.slug === category)) fail(`Unknown category "${category}".`);
    file.products.push({
      slug: newSlug,
      name,
      category,
      brand,
      model,
      isSample: false,
      price: { amount: null, mrp: null, verified: false, verifiedOn: "" },
      availability: "check-with-store",
      popularity: 50,
      featured: false,
      shortDescription: `${brand} ${name}`,
      description: `${brand} ${name}, model ${model}. Ask us for full details.`,
      highlights: [],
      specifications: [],
      images: await importImages(newSlug, `${brand} ${name}`, image),
    });
    save(`Added ${newSlug}. Now fill in its description and specifications in content/products.json`);
    break;
  }

  case "price": {
    const p = find();
    if (p.isSample) fail("This is a sample product. Add the real product first; samples cannot carry a price.");
    if (rest[0] === "hide") p.price = { amount: null, mrp: null, verified: false, verifiedOn: "" };
    else
      p.price = {
        amount: rupees(rest[0], "The price"),
        mrp: values.mrp ? rupees(values.mrp, "The MRP") : null,
        verified: true,
        verifiedOn: todayInIndia(),
      };
    save(`Updated the price of ${p.name}`);
    break;
  }

  case "stock": {
    const p = find();
    p.availability = AVAILABILITY.find((a) => a === rest[0]) ?? fail(`Choose one of: ${AVAILABILITY.join(", ")}`);
    save(`${p.name} is now: ${p.availability}`);
    break;
  }

  case "images": {
    const p = find();
    if (!rest.length) fail("Give at least one photo.");
    p.images = await importImages(p.slug, p.name, rest);
    save(`Updated ${rest.length} photo(s) for ${p.name}`);
    break;
  }

  case "remove":
    file.products.splice(file.products.indexOf(find()), 1);
    save(`Removed ${slug}. Its photos are still in public/images/products.`);
    break;

  default:
    console.log(HELP);
}
