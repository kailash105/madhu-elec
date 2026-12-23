import { site } from "@/lib/content";

/** Disappears by itself once there are no samples and the WhatsApp number is set. */
export function PreviewNotice() {
  const samples = site.products.some((p) => p.isSample);
  const sampleReviews = site.testimonials.some((t) => t.isSample);
  const noNumber = !site.business.whatsappNumber;
  if (!samples && !sampleReviews && !noNumber) return null;
  return (
    <aside aria-label="Preview notice" className="bg-amber-100 px-4 py-2 text-center text-sm text-navy-900">
      <strong className="font-semibold">Preview website.</strong>{" "}
      {samples && "Products shown are samples, not the shop’s stock. "}
      {sampleReviews && "Reviews shown are samples, not real customers. "}
      {noNumber && "The shop’s WhatsApp number is not added yet, so WhatsApp will ask you to pick a contact."}
    </aside>
  );
}
