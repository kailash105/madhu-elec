import type { Metadata } from "next";
import Image from "next/image";
import { Strengths } from "@/components/strengths";
import { ButtonLink, PageHeader, WhatsAppLink } from "@/components/ui";
import { site } from "@/lib/content";

const { business: b } = site;

export const metadata: Metadata = {
  title: `About Our Electronics Showroom in ${b.address.town}`,
  description: `${b.name} is a local electronics and home appliances shop in ${b.address.town}, ${b.address.state}. See how to enquire and visit.`,
  alternates: { canonical: "/about" },
};

const STEPS = [
  { title: "Browse here", text: "Compare types and sizes, and note the model you like." },
  { title: "Message us", text: "Send an enquiry on WhatsApp. The product and model number are filled in for you." },
  { title: "Visit the showroom", text: `See it in person in ${b.address.town} and decide without hurry.` },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        title={`Your local appliance shop in ${b.address.town}`}
        text={`${b.name} helps families in and around ${b.address.town} choose televisions, refrigerators, washing machines, fans and kitchen appliances.`}
        crumbs={[{ name: "About us", href: "/about" }]}
      />
      <section className="wrap section grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="relative aspect-[1200/780] overflow-hidden rounded-3xl bg-navy-900">
          <Image
            src="/images/site/hero-tall.webp"
            alt="Illustration of a refrigerator, washing machine, television and fan against a navy wall"
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
        <div>
          <h2 className="text-3xl leading-tight md:text-4xl">See it, ask about it, then decide</h2>
          <p className="mt-4 text-lg text-muted">
            An appliance stays in your home for years. We think it is worth looking at properly before you pay for it, and worth
            buying from someone nearby.
          </p>
          <p className="mt-4 text-lg text-muted">
            This website lets you start from home: look through the categories, then ask us for the current price and availability.
          </p>
        </div>
      </section>
      <section className="on-dark bg-navy-900 text-white">
        <div className="wrap section">
          <h2 className="text-3xl text-white md:text-4xl">How to buy from us</h2>
          <ol className="mt-8 grid gap-8 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title} className="border-t-2 border-amber-500 pt-5">
                <h3 className="text-xl text-white">
                  {i + 1}. {s.title}
                </h3>
                <p className="mt-2 text-white/80">{s.text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-10 flex flex-wrap gap-3">
            <WhatsAppLink>WhatsApp Us</WhatsAppLink>
            <ButtonLink href="/contact" look="outline-light">
              Find the store
            </ButtonLink>
          </div>
        </div>
      </section>
      <section className="wrap section">
        <Strengths />
      </section>
    </>
  );
}
