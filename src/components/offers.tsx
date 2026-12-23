import { ArrowUpRight } from "lucide-react";
import { formatDate } from "@/lib/catalogue";
import { site } from "@/lib/content";
import { generalEnquiry } from "@/lib/links";
import { activePromotions } from "@/lib/promotions";
import { WhatsAppLink } from "./ui";

/** Advertises confirmed offers only. Everything else is a question the customer can ask. */
export function Offers({ headingLevel: H = "h2" }: { headingLevel?: "h2" | "h3" }) {
  const { business: b, promotions } = site;
  const active = activePromotions(promotions);
  const toAsk = promotions.filter((p) => !active.includes(p));
  return (
    <div className="grid gap-5">
      {active.length > 0 && (
        <ul className={`grid gap-5 ${active.length > 1 ? "md:grid-cols-2" : ""}`}>
          {active.map((p) => (
            <li key={p.id} className="on-dark flex flex-col items-start rounded-3xl bg-navy-900 p-6 text-white md:p-9">
              <p className="rounded-md bg-amber-500 px-2.5 py-1 text-sm font-semibold text-navy-950">{p.type}</p>
              <H className="mt-4 text-2xl text-white md:text-3xl">{p.title}</H>
              <p className="mt-3 max-w-xl text-white/85">{p.description}</p>
              {p.validUntil && <p className="mt-3 font-medium text-amber-500">Until {formatDate(p.validUntil)}</p>}
              {p.terms && <p className="mt-3 text-sm text-white/70">{p.terms}</p>}
              <WhatsAppLink className="mt-6" message={generalEnquiry(b.name, `please tell me more about the offer: ${p.title}.`)}>
                Ask about this offer
              </WhatsAppLink>
            </li>
          ))}
        </ul>
      )}
      {toAsk.length > 0 && (
        <div className="grid gap-8 rounded-3xl bg-amber-500 p-6 md:p-10 lg:grid-cols-[1fr_1.25fr] lg:gap-14">
          <div>
            <H className="text-3xl leading-tight md:text-4xl">{active.length ? "Looking for something else?" : "Ask what’s on offer today"}</H>
            <p className="mt-4 max-w-md text-lg text-navy-900">
              {active.length
                ? "Ask us directly and we will tell you what applies to the model you want."
                : "Offers change through the year, so we list one here only when it is confirmed. Pick a question and we’ll answer on WhatsApp."}
            </p>
          </div>
          <ul className="divide-y divide-navy-900/20 border-y border-navy-900/20">
            {toAsk.map((p) => (
              <li key={p.id}>
                <WhatsAppLink
                  plain
                  message={generalEnquiry(b.name, `${p.question.charAt(0).toLowerCase()}${p.question.slice(1)}`)}
                  className="group flex items-center justify-between gap-4 py-4 text-navy-900"
                >
                  <span>
                    <span className="block text-sm">{p.type}</span>
                    <span className="block font-display text-lg font-semibold group-hover:underline">{p.question}</span>
                  </span>
                  <ArrowUpRight aria-hidden className="size-6 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </WhatsAppLink>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
