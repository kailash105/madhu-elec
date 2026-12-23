import { z } from "zod";

const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "use lowercase letters, numbers and single hyphens");
const text = z.string().trim().min(1, "cannot be empty");
const isoDate = z.union([z.literal(""), z.iso.date("use the format YYYY-MM-DD")]);
const url = z.union([z.literal(""), z.url("use a full link starting with https://")]);
const imagePath = z.string().regex(/^\/images\/.+\.(webp|jpe?g|png|avif)$/, "use a path such as /images/products/my-photo.webp");
const phone = z.union([
  z.literal(""),
  z
    .string()
    .regex(/^[1-9]\d{10,14}$/, "use digits only with country code, for example 91 then the 10-digit number, no + or spaces"),
]);
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "use 24-hour time such as 09:30");

export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;

export const businessSchema = z.strictObject({
  $schema: z.string().optional(),
  name: text,
  nameTelugu: z.string(),
  siteUrl: url.describe("Public web address, for example https://example.com"),
  whatsappNumber: phone.describe("WhatsApp Business number: country code + number, digits only"),
  phoneNumber: phone.describe("Phone number for calls: country code + number, digits only"),
  email: z.union([z.literal(""), z.email()]),
  address: z.strictObject({
    street: z.string(),
    town: text,
    state: text,
    postalCode: z.string(),
    country: text,
  }),
  map: z.strictObject({
    query: z.string().describe("What to search on Google Maps. Leave empty to show the town."),
    placeUrl: url.describe("Share link from the shop's Google Maps listing"),
    latitude: z.number().min(-90).max(90).nullable(),
    longitude: z.number().min(-180).max(180).nullable(),
  }),
  hours: z.array(z.strictObject({ days: z.array(z.enum(DAYS)).min(1), opens: time, closes: time })),
  hoursNote: z.string(),
  serviceAreas: z.array(text).describe("Nearby places the shop confirms it serves"),
  socialLinks: z.array(z.strictObject({ label: text, url: z.url() })),
  strengths: z.array(
    z.strictObject({
      id: slug,
      title: text,
      text,
      confirmed: z.boolean().describe("Only confirmed services appear on the website"),
    }),
  ),
});

export const categoriesSchema = z.strictObject({
  $schema: z.string().optional(),
  categories: z
    .array(
      z.strictObject({
        slug,
        name: text,
        singular: text,
        summary: text,
        image: imagePath,
        imageAlt: text,
        seoTitle: text,
        seoDescription: text.max(170),
        buyingTip: z.string(),
      }),
    )
    .min(1),
});

export const AVAILABILITY = ["in-stock", "limited-stock", "on-order", "out-of-stock", "check-with-store"] as const;

export const productSchema = z
  .strictObject({
    slug,
    name: text,
    category: slug,
    brand: text,
    model: text,
    isSample: z.boolean().describe("true = placeholder. Set to false only for a product the shop really sells."),
    price: z.strictObject({
      amount: z.number().int().positive().nullable().describe("Selling price in rupees"),
      mrp: z.number().int().positive().nullable().describe("Printed MRP in rupees, optional"),
      verified: z.boolean().describe("The price is shown only when this is true"),
      verifiedOn: isoDate,
    }),
    availability: z.enum(AVAILABILITY),
    popularity: z.number().min(0).max(100).describe("Higher appears first"),
    featured: z.boolean().describe("Show on the homepage"),
    shortDescription: text,
    description: text,
    highlights: z.array(text),
    specifications: z.array(z.strictObject({ label: text, value: text })),
    images: z.array(z.strictObject({ src: imagePath, alt: text })).min(1),
  })
  .superRefine((p, ctx) => {
    const issue = (path: (string | number)[], message: string) => ctx.addIssue({ code: "custom", path, message });
    if (p.price.verified && p.price.amount === null) issue(["price", "amount"], "a verified price needs an amount");
    if (p.price.verified && !p.price.verifiedOn) issue(["price", "verifiedOn"], "add the date the price was checked");
    if (p.price.verified && p.isSample) issue(["price", "verified"], "a sample product cannot have a verified price");
    if (p.price.mrp !== null && p.price.amount !== null && p.price.mrp < p.price.amount)
      issue(["price", "mrp"], "MRP cannot be lower than the selling price");
  });

export const productsSchema = z.strictObject({
  $schema: z.string().optional(),
  products: z.array(productSchema),
});

export const promotionSchema = z
  .strictObject({
    id: slug,
    type: text,
    confirmed: z.boolean().describe("Only confirmed offers are advertised"),
    question: text.describe("What a customer can ask while there is no confirmed offer"),
    title: z.string(),
    description: z.string(),
    terms: z.string(),
    validFrom: isoDate,
    validUntil: isoDate,
  })
  .superRefine((p, ctx) => {
    if (p.confirmed && !p.title.trim())
      ctx.addIssue({ code: "custom", path: ["title"], message: "a confirmed offer needs a title" });
    if (p.confirmed && !p.description.trim())
      ctx.addIssue({ code: "custom", path: ["description"], message: "a confirmed offer needs a description" });
    if (p.validFrom && p.validUntil && p.validUntil < p.validFrom)
      ctx.addIssue({ code: "custom", path: ["validUntil"], message: "the end date is before the start date" });
  });

export const promotionsSchema = z.strictObject({
  $schema: z.string().optional(),
  promotions: z.array(promotionSchema),
});

export const testimonialsSchema = z.strictObject({
  $schema: z.string().optional(),
  testimonials: z.array(
    z
      .strictObject({
        name: text,
        place: z.string(),
        quote: text,
        purchase: z.string().describe("What they bought, optional"),
        isSample: z
          .boolean()
          .describe("true = placeholder, labelled as a sample on the website. Set to false only for a real review."),
        permission: z.boolean().describe("Confirms the customer agreed to be quoted"),
      })
      .refine((t) => t.isSample || t.permission, {
        path: ["permission"],
        message: "a real review needs the customer's permission (set permission to true)",
      }),
  ),
});

export type Business = z.infer<typeof businessSchema>;
export type Category = z.infer<typeof categoriesSchema>["categories"][number];
export type Product = z.infer<typeof productSchema>;
export type Promotion = z.infer<typeof promotionSchema>;
export type Testimonial = z.infer<typeof testimonialsSchema>["testimonials"][number];

export interface RawContent {
  business: unknown;
  categories: unknown;
  products: unknown;
  promotions: unknown;
  testimonials: unknown;
}

export interface Content {
  business: Business;
  categories: Category[];
  products: Product[];
  promotions: Promotion[];
  testimonials: Testimonial[];
}

function duplicates(values: string[]) {
  return [...new Set(values.filter((v, i) => values.indexOf(v) !== i))];
}

/** Checks every content file and the links between them. Errors are written for a non-developer. */
export function parseContent(raw: RawContent): { content: Content | null; errors: string[] } {
  const errors: string[] = [];
  const read = <T>(file: string, schema: z.ZodType<T>, value: unknown): T | null => {
    const result = schema.safeParse(value);
    if (result.success) return result.data;
    for (const issue of result.error.issues) {
      const list = (value as Record<string, unknown> | null)?.[String(issue.path[0])];
      const item = Array.isArray(list) ? list[Number(issue.path[1])] : null;
      const id = item?.slug ?? item?.id ?? item?.name;
      const where = id ? `"${id}" > ${issue.path.slice(2).join(" > ")}` : issue.path.join(" > ");
      errors.push(`${file}: ${where || "file"}: ${issue.message}`);
    }
    return null;
  };

  const business = read("business.json", businessSchema, raw.business);
  const categories = read("categories.json", categoriesSchema, raw.categories);
  const products = read("products.json", productsSchema, raw.products);
  const promotions = read("promotions.json", promotionsSchema, raw.promotions);
  const testimonials = read("testimonials.json", testimonialsSchema, raw.testimonials);
  if (!business || !categories || !products || !promotions || !testimonials) return { content: null, errors };

  const known = new Set(categories.categories.map((c) => c.slug));
  for (const p of products.products)
    if (!known.has(p.category)) errors.push(`products.json: "${p.slug}" > category: "${p.category}" is not in categories.json`);
  for (const s of duplicates(products.products.map((p) => p.slug))) errors.push(`products.json: the slug "${s}" is used twice`);
  for (const s of duplicates(categories.categories.map((c) => c.slug)))
    errors.push(`categories.json: the slug "${s}" is used twice`);

  if (errors.length) return { content: null, errors };
  return {
    errors,
    content: {
      business,
      categories: categories.categories,
      products: products.products,
      promotions: promotions.promotions,
      testimonials: testimonials.testimonials,
    },
  };
}

/** What still has to be supplied by the shop before the site goes live. */
export function launchChecklist({ business: b, products, testimonials, promotions }: Content): string[] {
  const todo: string[] = [];
  if (!b.whatsappNumber) todo.push("business.json: whatsappNumber is empty, so enquiries are not addressed to the shop");
  if (!b.phoneNumber) todo.push("business.json: phoneNumber is empty");
  if (!b.address.street) todo.push("business.json: address.street is empty");
  if (!b.map.query && b.map.latitude === null)
    todo.push("business.json: the map shows the town, not the showroom (set map.query or map.latitude/longitude)");
  if (!b.hours.length) todo.push("business.json: hours are empty");
  if (!b.siteUrl) todo.push("business.json: siteUrl is empty (needed for search engines and link previews)");
  const samples = products.filter((p) => p.isSample).length;
  if (samples) todo.push(`products.json: ${samples} of ${products.length} products are samples`);
  if (!promotions.some((p) => p.confirmed)) todo.push("promotions.json: no confirmed offers (optional)");
  const sampleReviews = testimonials.filter((t) => t.isSample).length;
  if (sampleReviews) todo.push(`testimonials.json: ${sampleReviews} of ${testimonials.length} reviews are samples`);
  if (!testimonials.length) todo.push("testimonials.json: no customer reviews yet (optional)");
  return todo;
}
