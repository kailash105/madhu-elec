import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";
import { StoreLocation } from "@/components/store-location";
import { PageHeader } from "@/components/ui";
import { site } from "@/lib/content";

const { business: b, categories } = site;

export const metadata: Metadata = {
  title: `Contact & Directions, ${b.address.town}`,
  description: `Contact ${b.name} in ${b.address.town}, ${b.address.state}: directions, store timings and WhatsApp enquiries for TVs, fridges and home appliances.`,
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <>
      <PageHeader title="Contact us" text="Message us before you travel, or come straight to the showroom." crumbs={[{ name: "Contact", href: "/contact" }]} />
      <div className="wrap grid gap-14 py-10 md:py-14">
        <StoreLocation title="Find the showroom" />
        <section className="grid gap-8 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
          <div>
            <h2 className="text-3xl leading-tight md:text-4xl">Send us a message</h2>
            <p className="mt-4 text-lg text-muted">
              Tell us the product, size or budget you have in mind and we will reply with what suits you.
            </p>
            {b.email && (
              <p className="mt-4">
                Or email{" "}
                <a href={`mailto:${b.email}`} className="font-medium text-electric-700 underline underline-offset-4">
                  {b.email}
                </a>
              </p>
            )}
          </div>
          <ContactForm
            shop={{ name: b.name, whatsappNumber: b.whatsappNumber }}
            email={b.email}
            interests={categories.map((c) => c.name)}
          />
        </section>
      </div>
    </>
  );
}
