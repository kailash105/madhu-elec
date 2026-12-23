import { describe, expect, it } from "vitest";
import business from "../content/business.json";
import categories from "../content/categories.json";
import products from "../content/products.json";
import promotions from "../content/promotions.json";
import testimonials from "../content/testimonials.json";
import { filterProducts, filtersFromParams, filtersToQuery, formatRupees, NO_FILTERS, shownPrice } from "../src/lib/catalogue";
import { contactEnquiry, directionsUrl, mapEmbedUrl, productEnquiry, whatsappLink } from "../src/lib/links";
import { activePromotions, todayInIndia } from "../src/lib/promotions";
import { launchChecklist, parseContent, type Business, type Product, type Promotion } from "../src/lib/schema";
import { productJsonLd, storeJsonLd } from "../src/lib/structured-data";

const raw = { business, categories, products, promotions, testimonials };
const { content, errors } = parseContent(raw);
const site = content!;

const product = (over: Partial<Product> & { amount?: number; verified?: boolean }): Product => {
  const { amount, verified = true, ...rest } = over;
  return {
    ...site.products[0],
    isSample: false,
    price: { amount: amount ?? null, mrp: null, verified: verified && amount !== undefined, verifiedOn: "2026-01-01" },
    ...rest,
  };
};

describe("shipped content", () => {
  it("is valid", () => expect(errors).toEqual([]));

  it("does not present samples as verified", () => {
    for (const p of site.products.filter((p) => p.isSample)) {
      expect(shownPrice(p)).toBeNull();
      expect(productJsonLd(p, "https://x.test")).toBeNull();
      expect(p.brand).toMatch(/^Sample/);
    }
  });
});

describe("content checks", () => {
  const withProduct = (patch: object) =>
    parseContent({ ...raw, products: { products: [{ ...products.products[0], ...patch }] } }).errors.join("\n");

  it("rejects a verified price without an amount or date", () => {
    const e = withProduct({ isSample: false, price: { amount: null, mrp: null, verified: true, verifiedOn: "" } });
    expect(e).toContain("needs an amount");
    expect(e).toContain("date the price was checked");
  });
  it("rejects a verified price on a sample", () => {
    expect(withProduct({ price: { amount: 10, mrp: null, verified: true, verifiedOn: "2026-01-01" } })).toContain("sample product cannot");
  });
  it("rejects unknown categories, typos and duplicate slugs", () => {
    expect(withProduct({ category: "phones" })).toContain('"phones" is not in categories.json');
    expect(withProduct({ availabilty: "in-stock" })).toContain("availabilty");
    const twice = [products.products[0], products.products[0]];
    expect(parseContent({ ...raw, products: { products: twice } }).errors.join()).toContain("used twice");
  });
  it("rejects a real review without the customer's permission", () => {
    const review = { name: "A", place: "", quote: "Good", purchase: "", permission: false };
    const errorsFor = (isSample: boolean) => parseContent({ ...raw, testimonials: { testimonials: [{ ...review, isSample }] } }).errors;
    expect(errorsFor(false).join()).toContain("needs the customer's permission");
    expect(errorsFor(true)).toEqual([]);
  });
  it("rejects a badly formatted WhatsApp number", () => {
    expect(parseContent({ ...raw, business: { ...business, whatsappNumber: "+91 98765" } }).errors.join()).toContain("digits only");
  });
  it("lists the missing WhatsApp number before launch", () => {
    expect(launchChecklist({ ...site, business: { ...site.business, whatsappNumber: "" } }).join()).toContain("whatsappNumber");
    expect(launchChecklist({ ...site, business: { ...site.business, whatsappNumber: "910000000000" } }).join()).not.toContain("whatsappNumber");
  });
});

describe("WhatsApp", () => {
  it("prepares the exact enquiry message", () => {
    const message = productEnquiry(site.business.name, { name: "43-inch TV", model: "AB-1" });
    expect(message).toBe(
      "Hello Madhu Electronics & Home Needs, I am interested in 43-inch TV, Model AB-1. Please share the price and availability.",
    );
    const url = new URL(whatsappLink("910000000000", message));
    expect(url.origin + url.pathname).toBe("https://wa.me/910000000000");
    expect(url.searchParams.get("text")).toBe(message);
  });
  it("still opens WhatsApp when no number is configured", () => {
    expect(whatsappLink("", "Hi & bye")).toBe("https://wa.me/?text=Hi%20%26%20bye");
  });
  it("leaves empty contact fields out", () => {
    expect(contactEnquiry("Shop", { name: " Ravi ", message: "Hi", phone: " ", interest: "" })).toBe("Hello Shop, my name is Ravi.\n\nHi");
  });
});

describe("catalogue", () => {
  const list = [
    product({ slug: "a", name: "A", amount: 20000, popularity: 1, brand: "X" }),
    product({ slug: "b", name: "B", amount: 4000, popularity: 9, brand: "Y" }),
    product({ slug: "c", name: "C", popularity: 5, brand: "X" }),
    product({ slug: "d", name: "D", amount: 90000, verified: false, popularity: 7, brand: "Y" }),
  ];
  const slugs = (f: object) => filterProducts(list, { ...NO_FILTERS, ...f }).map((p) => p.slug);

  it("sorts by popularity, and by price with unpriced products last", () => {
    expect(slugs({})).toEqual(["b", "d", "c", "a"]);
    expect(slugs({ sort: "price-low" })).toEqual(["b", "a", "d", "c"]);
    expect(slugs({ sort: "price-high" })).toEqual(["a", "b", "d", "c"]);
  });
  it("filters by price using verified prices only", () => {
    expect(slugs({ prices: ["under-5000"] })).toEqual(["b"]);
    expect(slugs({ prices: ["over-60000"] })).toEqual([]);
    expect(slugs({ prices: ["under-5000", "15001-30000"] })).toEqual(["b", "a"]);
  });
  it("combines filters", () => expect(slugs({ brands: ["X"], prices: ["15001-30000"] })).toEqual(["a"]));

  it("searches names, models and categories", () => {
    const names = Object.fromEntries(site.categories.map((c) => [c.slug, c.name]));
    const search = (q: string) => filterProducts(site.products, { ...NO_FILTERS, q }, names).map((p) => p.model);
    expect(search("SAMPLE-TV-43")).toEqual(["SAMPLE-TV-43"]);
    expect(search("sampletv43")).toEqual(["SAMPLE-TV-43"]);
    expect(search("tvs")).toHaveLength(3);
    expect(search("mixer")).toEqual(["SAMPLE-KA-M75"]);
    expect(search("washing machine")).toHaveLength(3);
    expect(search("1.5 l kettle")).toEqual(["SAMPLE-KA-K15"]);
    expect(search("zzz")).toEqual([]);
  });
  it("keeps filters in the URL", () => {
    const f = { q: "led tv", categories: ["fans", "televisions"], brands: ["Sample Brand A"], prices: ["under-5000"], sort: "price-low" as const };
    expect(filtersFromParams(new URLSearchParams(filtersToQuery(f)))).toEqual(f);
    expect(filtersFromParams(new URLSearchParams("sort=bad&price=bad"))).toEqual(NO_FILTERS);
  });
  it("formats rupees the Indian way", () => expect(formatRupees(124990)).toBe("₹1,24,990"));
});

describe("offers", () => {
  const offer = (over: Partial<Promotion>) => ({ ...site.promotions[0], confirmed: true, title: "T", description: "D", ...over });
  it("advertises nothing unconfirmed", () => expect(activePromotions(site.promotions.filter((p) => !p.confirmed))).toEqual([]));
  it("respects start and end dates, inclusive", () => {
    const o = [offer({ validFrom: "2026-01-10", validUntil: "2026-01-12" })];
    expect(["2026-01-09", "2026-01-10", "2026-01-12", "2026-01-13"].map((d) => activePromotions(o, d).length)).toEqual([0, 1, 1, 0]);
  });
  it("uses the date in India", () => expect(todayInIndia(new Date("2026-01-01T20:00:00Z"))).toBe("2026-01-02"));
});

describe("business details", () => {
  it("publishes only supplied facts in structured data", () => {
    const blank: Business = { ...site.business, phoneNumber: "", hours: [] };
    const json = storeJsonLd(blank, "https://x.test");
    expect(json).not.toHaveProperty("telephone");
    expect(json).not.toHaveProperty("openingHoursSpecification");
  });
  it("sends directions to the shop's listing when there are no coordinates", () => {
    const map = { query: "", placeUrl: "https://maps.app.goo.gl/x", latitude: null, longitude: null };
    expect(directionsUrl({ ...site.business, map })).toBe(map.placeUrl);
  });
  it("points the map at the coordinates when given", () => {
    const b: Business = { ...site.business, map: { query: "", placeUrl: "", latitude: 14.5, longitude: 78.5 } };
    expect(mapEmbedUrl(b)).toContain("q=14.5%2C78.5");
    expect(directionsUrl(b)).toContain("destination=14.5%2C78.5");
  });
});
