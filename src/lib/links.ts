import type { Business, Product } from "./schema";

/**
 * Click-to-chat link. Without a number, WhatsApp still opens with the message
 * ready but asks the visitor to choose a contact.
 */
export function whatsappLink(number: string, message: string) {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export function productEnquiry(shop: string, p: Pick<Product, "name" | "model">) {
  return `Hello ${shop}, I am interested in ${p.name}, Model ${p.model}. Please share the price and availability.`;
}

export function generalEnquiry(shop: string, topic?: string) {
  return topic ? `Hello ${shop}, ${topic}` : `Hello ${shop}, I would like to ask about a product.`;
}

export interface ContactDetails {
  name: string;
  phone?: string;
  interest?: string;
  message: string;
}

export function contactEnquiry(shop: string, d: ContactDetails) {
  return [
    `Hello ${shop}, my name is ${d.name.trim()}.`,
    d.interest && `I am interested in: ${d.interest}`,
    d.message.trim(),
    d.phone?.trim() && `My phone number: ${d.phone.trim()}`,
  ]
    .filter(Boolean)
    .join("\n\n");
}

export function formatPhone(digits: string) {
  return digits.length === 12 && digits.startsWith("91")
    ? `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`
    : `+${digits}`;
}

export function addressLines({ address: a }: Business) {
  return [a.street, [a.town, a.state, a.postalCode].filter(Boolean).join(", "), a.country].filter(Boolean);
}

/** True once the map points at the showroom instead of the town. */
export function hasExactLocation({ map }: Business) {
  return Boolean(map.query || (map.latitude !== null && map.longitude !== null));
}

function mapTarget(b: Business) {
  if (b.map.latitude !== null && b.map.longitude !== null) return `${b.map.latitude},${b.map.longitude}`;
  return b.map.query || `${b.address.town}, ${b.address.state}, ${b.address.country}`;
}

export function mapEmbedUrl(b: Business) {
  return `https://www.google.com/maps?q=${encodeURIComponent(mapTarget(b))}&z=${hasExactLocation(b) ? 17 : 14}&output=embed`;
}

/** Without exact coordinates, the shop's own listing is the only link that reaches the right door. */
export function directionsUrl(b: Business) {
  if (!hasExactLocation(b) && b.map.placeUrl) return b.map.placeUrl;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(mapTarget(b))}`;
}
