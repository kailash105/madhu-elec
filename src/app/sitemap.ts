import type { MetadataRoute } from "next";
import { site, siteUrl } from "@/lib/content";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "",
    "/shop",
    "/categories",
    ...site.categories.map((c) => `/categories/${c.slug}`),
    "/offers",
    "/about",
    "/contact",
    ...site.products.filter((p) => !p.isSample).map((p) => `/products/${p.slug}`),
  ].map((path) => ({ url: `${siteUrl}${path}` }));
}
