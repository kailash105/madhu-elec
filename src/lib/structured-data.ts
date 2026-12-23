import type { Business, Product } from "./schema";
import { shownPrice } from "./catalogue";
import { directionsUrl } from "./links";

/** Only facts the shop has supplied are included; empty fields are left out. */
export function storeJsonLd(b: Business, siteUrl: string) {
  const a = b.address;
  return {
    "@context": "https://schema.org",
    "@type": "ElectronicsStore",
    "@id": `${siteUrl}/#store`,
    name: b.name,
    ...(b.nameTelugu && { alternateName: b.nameTelugu }),
    url: siteUrl,
    image: `${siteUrl}/images/site/og.jpg`,
    address: {
      "@type": "PostalAddress",
      ...(a.street && { streetAddress: a.street }),
      addressLocality: a.town,
      addressRegion: a.state,
      ...(a.postalCode && { postalCode: a.postalCode }),
      addressCountry: "IN",
    },
    areaServed: [a.town, ...b.serviceAreas].map((name) => ({ "@type": "Place", name })),
    hasMap: b.map.placeUrl || directionsUrl(b),
    ...(b.phoneNumber && { telephone: `+${b.phoneNumber}` }),
    ...(b.email && { email: b.email }),
    ...(b.map.latitude !== null &&
      b.map.longitude !== null && {
        geo: { "@type": "GeoCoordinates", latitude: b.map.latitude, longitude: b.map.longitude },
      }),
    ...(b.hours.length && {
      openingHoursSpecification: b.hours.map((h) => ({
        "@type": "OpeningHoursSpecification",
        dayOfWeek: h.days,
        opens: h.opens,
        closes: h.closes,
      })),
    }),
    ...(b.socialLinks.length && { sameAs: b.socialLinks.map((s) => s.url) }),
  };
}

const AVAILABILITY_URL: Partial<Record<Product["availability"], string>> = {
  "in-stock": "InStock",
  "limited-stock": "LimitedAvailability",
  "on-order": "BackOrder",
  "out-of-stock": "OutOfStock",
};

/** Sample products return null: placeholders must never be published as real listings. */
export function productJsonLd(p: Product, siteUrl: string) {
  if (p.isSample) return null;
  const price = shownPrice(p);
  const availability = AVAILABILITY_URL[p.availability];
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.description,
    model: p.model,
    brand: { "@type": "Brand", name: p.brand },
    image: p.images.map((i) => `${siteUrl}${i.src}`),
    url: `${siteUrl}/products/${p.slug}`,
    ...(price !== null && {
      offers: {
        "@type": "Offer",
        price,
        priceCurrency: "INR",
        url: `${siteUrl}/products/${p.slug}`,
        seller: { "@id": `${siteUrl}/#store` },
        ...(availability && { availability: `https://schema.org/${availability}` }),
      },
    }),
  };
}

export function breadcrumbJsonLd(items: { name: string; href: string }[], siteUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: `${siteUrl}${item.href}`,
    })),
  };
}
