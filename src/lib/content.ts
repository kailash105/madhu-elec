import "server-only";
import business from "../../content/business.json";
import categories from "../../content/categories.json";
import products from "../../content/products.json";
import promotions from "../../content/promotions.json";
import testimonials from "../../content/testimonials.json";
import { parseContent } from "./schema";

const { content, errors } = parseContent({ business, categories, products, promotions, testimonials });
if (!content) throw new Error(`Content needs fixing:\n- ${errors.join("\n- ")}`);

export const site = content;

export const productBySlug = (slug: string) => site.products.find((p) => p.slug === slug);
export const categoryBySlug = (slug: string) => site.categories.find((c) => c.slug === slug);
export const byPopularity = [...site.products].sort((a, b) => b.popularity - a.popularity);

export const siteUrl = (
  site.business.siteUrl ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
  "http://localhost:3000"
).replace(/\/$/, "");
