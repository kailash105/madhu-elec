import type { Metadata } from "next";
import { ButtonLink, WhatsAppLink } from "@/components/ui";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="wrap section">
      <h1 className="text-4xl md:text-5xl">We can’t find that page</h1>
      <p className="mt-4 max-w-xl text-lg text-muted">The product may have been removed or the link may be old. Try the shop, or ask us directly.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <ButtonLink href="/shop">Explore Products</ButtonLink>
        <WhatsAppLink>WhatsApp Us</WhatsAppLink>
      </div>
    </div>
  );
}
