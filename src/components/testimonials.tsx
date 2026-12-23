import { Quote } from "lucide-react";
import { site } from "@/lib/content";
import { generalEnquiry } from "@/lib/links";
import { SampleTag } from "./product-card";
import { SectionHeading, WhatsAppLink } from "./ui";

export function Testimonials() {
  const { business: b, testimonials } = site;
  const hasReal = testimonials.some((t) => !t.isSample);
  return (
    <>
      <SectionHeading
        title="What our customers say"
        text={
          hasReal ? undefined : "Bought something from us? Tell us how it went and, with your permission, we will share it here."
        }
        action={
          <WhatsAppLink look="outline" message={generalEnquiry(b.name, "I would like to share a review of my purchase.")}>
            Share your experience
          </WhatsAppLink>
        }
      />
      <ul className="grid gap-5 md:grid-cols-3">
        {testimonials.length
          ? testimonials.map((t) => (
              <li key={t.name + t.quote}>
                <figure className="flex h-full flex-col rounded-2xl border border-line bg-white p-6">
                  <div className="flex items-center justify-between gap-3">
                    <Quote aria-hidden className="size-7 text-amber-500" />
                    {t.isSample && <SampleTag>Sample review</SampleTag>}
                  </div>
                  <blockquote className="mt-3 text-lg">{t.quote}</blockquote>
                  <figcaption className="mt-auto pt-5 text-muted">
                    <span className="block font-semibold text-navy-900">{t.name}</span>
                    {[t.purchase, t.place].filter(Boolean).join(", ")}
                  </figcaption>
                </figure>
              </li>
            ))
          : [1, 2, 3].map((n) => (
              <li
                key={n}
                className={`rounded-2xl border-2 border-dashed border-line p-6 text-muted ${n > 1 ? "max-md:hidden" : ""}`}
              >
                <Quote aria-hidden className="size-7 text-line" />
                <p className="mt-3">This space is kept for a genuine customer review.</p>
              </li>
            ))}
      </ul>
    </>
  );
}
