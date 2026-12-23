import type { Product } from "./schema";

export const PRICE_RANGES = [
  { id: "under-5000", label: "Under ₹5,000", min: 0, max: 4999 },
  { id: "5000-15000", label: "₹5,000 to ₹15,000", min: 5000, max: 15000 },
  { id: "15001-30000", label: "₹15,001 to ₹30,000", min: 15001, max: 30000 },
  { id: "30001-60000", label: "₹30,001 to ₹60,000", min: 30001, max: 60000 },
  { id: "over-60000", label: "Over ₹60,000", min: 60001, max: Infinity },
] as const;

export const SORTS = [
  { id: "popular", label: "Most popular" },
  { id: "price-low", label: "Price: low to high" },
  { id: "price-high", label: "Price: high to low" },
] as const;

export type SortId = (typeof SORTS)[number]["id"];

export interface Filters {
  q: string;
  categories: string[];
  brands: string[];
  prices: string[];
  sort: SortId;
}

export const NO_FILTERS: Filters = { q: "", categories: [], brands: [], prices: [], sort: "popular" };

/** The price customers may see, or null when it has not been verified. */
export function shownPrice(p: Pick<Product, "price">) {
  return p.price.verified ? p.price.amount : null;
}

export function filtersFromParams(params: Pick<URLSearchParams, "get" | "getAll">): Filters {
  const sort = SORTS.find((s) => s.id === params.get("sort"));
  return {
    q: params.get("q") ?? "",
    categories: params.getAll("category"),
    brands: params.getAll("brand"),
    prices: params.getAll("price").filter((id) => PRICE_RANGES.some((r) => r.id === id)),
    sort: sort?.id ?? "popular",
  };
}

export function filtersToQuery(f: Filters) {
  const params = new URLSearchParams();
  if (f.q) params.set("q", f.q);
  f.categories.forEach((c) => params.append("category", c));
  f.brands.forEach((b) => params.append("brand", b));
  f.prices.forEach((p) => params.append("price", p));
  if (f.sort !== "popular") params.set("sort", f.sort);
  return params.toString();
}

const normalise = (s: string) => s.toLowerCase().replace(/[^a-z0-9.]+/g, " ").trim();

function matchesSearch(p: Product, query: string, categoryName: string) {
  const words = normalise(query).split(" ").filter(Boolean);
  if (!words.length) return true;
  const text = normalise([p.name, p.model, p.brand, categoryName, p.shortDescription].join(" "));
  // "tvs" should find "tv", and "SAMPLETV43" should find "SAMPLE-TV-43".
  const joined = text.replace(/ /g, "");
  return words.every((w) => {
    const singular = w.length > 2 && w.endsWith("s") ? w.slice(0, -1) : w;
    return ` ${text}`.includes(` ${singular}`) || (w.length > 4 && joined.includes(w));
  });
}

export function filterProducts(products: Product[], f: Filters, categoryNames: Record<string, string> = {}) {
  const ranges = PRICE_RANGES.filter((r) => f.prices.includes(r.id));
  const result = products.filter((p) => {
    if (f.categories.length && !f.categories.includes(p.category)) return false;
    if (f.brands.length && !f.brands.includes(p.brand)) return false;
    if (ranges.length) {
      const price = shownPrice(p);
      if (price === null || !ranges.some((r) => price >= r.min && price <= r.max)) return false;
    }
    return matchesSearch(p, f.q, categoryNames[p.category] ?? p.category);
  });

  const popular = (a: Product, b: Product) => b.popularity - a.popularity || a.name.localeCompare(b.name);
  if (f.sort === "popular") return result.sort(popular);
  const direction = f.sort === "price-low" ? 1 : -1;
  return result.sort((a, b) => {
    const x = shownPrice(a);
    const y = shownPrice(b);
    if (x === null || y === null) return x === y ? popular(a, b) : x === null ? 1 : -1; // unpriced last
    return (x - y) * direction || popular(a, b);
  });
}

export function formatRupees(amount: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);
}

export function formatDate(iso: string) {
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${iso}T00:00:00Z`),
  );
}

export const AVAILABILITY_LABELS: Record<Product["availability"], string> = {
  "in-stock": "In stock",
  "limited-stock": "Limited stock",
  "on-order": "Available on order",
  "out-of-stock": "Out of stock",
  "check-with-store": "Ask for availability",
};
