import { Star } from "lucide-react";
import { site } from "@/lib/content";
import { generalEnquiry } from "@/lib/links";
import { SectionHeading, WhatsAppLink } from "./ui";

/** Shows genuine reviews, or an invitation to send one while there are none. */
export function Testimonials() {
  const { business: b, testimonials } = site;
  const message = generalEnquiry(b.name, "I would like to share a review of my purchase.");

  if (!testimonials.length)
    return (
      <div className="flex flex-col items-start gap-6 rounded-3xl bg-electric-100 p-6 md:flex-row md:items-center md:justify-between md:p-10">
        <div className="max-w-2xl">
          <h2 className="text-3xl leading-tight md:text-4xl">10+ years of serving local homes</h2>
          <p className="mt-3 text-lg">
            Are you one of our customers? Tell us how your appliance is working. Your feedback helps other families in{" "}
            {b.address.town} choose.
          </p>
        </div>
        <WhatsAppLink message={message} className="shrink-0">
          Share your experience
        </WhatsAppLink>
      </div>
    );

  return (
    <>
      <SectionHeading
        title="What our customers say"
        text="10+ years of serving local homes."
        action={
          <WhatsAppLink look="outline" message={message}>
            Share your experience
          </WhatsAppLink>
        }
      />
      <ul className="grid gap-5 md:grid-cols-3">
        {testimonials.map((t) => (
          <li key={t.name + t.quote}>
            <figure className="flex h-full flex-col rounded-2xl border border-line bg-white p-6">
              {t.rating !== null && (
                <div role="img" aria-label={`Rated ${t.rating} out of 5 stars`} className="mb-4 flex gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      aria-hidden
                      className={`size-5 ${n <= t.rating! ? "fill-amber-500 text-amber-500" : "text-line"}`}
                    />
                  ))}
                </div>
              )}
              <blockquote className="text-lg">“{t.quote}”</blockquote>
              <figcaption className="mt-auto pt-5 text-muted">
                <span className="block font-semibold text-navy-900">{t.name}</span>
                {[t.purchase, t.place].filter(Boolean).join(", ")}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </>
  );
}
