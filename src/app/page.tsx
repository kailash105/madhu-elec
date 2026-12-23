import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CategoryCards } from "@/components/category-cards";
import { Offers } from "@/components/offers";
import { ProductGrid } from "@/components/product-card";
import { StoreLocation } from "@/components/store-location";
import { Strengths } from "@/components/strengths";
import { Testimonials } from "@/components/testimonials";
import { ButtonLink, SectionHeading, WhatsAppLink } from "@/components/ui";
import { byPopularity, site } from "@/lib/content";

// Refreshes hourly so offers start and stop on their dates without a redeploy.
export const revalidate = 3600;

export const metadata: Metadata = { alternates: { canonical: "/" } };

function Hero() {
  const { business: b } = site;
  return (
    <section className="on-dark relative isolate overflow-hidden bg-navy-900 text-white">
      <div className="absolute inset-0 -z-10 max-xl:hidden">
        <Image
          src="/images/site/hero-wide.webp"
          alt=""
          fill
          preload
          quality={85}
          sizes="(min-width: 1280px) 100vw, 1px"
          className="object-cover object-[right_72%]"
        />
      </div>
      <div className="wrap flex flex-col justify-center pt-12 pb-6 xl:min-h-[clamp(35rem,43vw,52rem)] xl:py-16">
        <div className="rise xl:max-w-[min(34rem,40vw)]">
          <h1 className="text-[clamp(2.375rem,1.4rem+3.1vw,4rem)] leading-[1.1] tracking-tight text-white">
            Upgrade Your Home with the Best in Electronics.
          </h1>
          <p className="mt-5 max-w-md text-lg text-white/85">
            Discover quality home appliances, trusted brands and great deals at {b.name}, {b.address.town}.
          </p>
          <div className="mt-8 flex flex-wrap gap-3 *:px-4">
            <ButtonLink href="/shop">Explore Products</ButtonLink>
            <ButtonLink href="/contact" look="outline-light">
              Visit Our Store
            </ButtonLink>
            <WhatsAppLink>WhatsApp Us</WhatsAppLink>
          </div>
        </div>
      </div>
      <div className="relative aspect-[1200/780] lg:aspect-[2/1] xl:hidden">
        <Image
          src="/images/site/hero-tall.webp"
          alt="Refrigerator, washing machine, television, mixer grinder, kettle and pedestal fan"
          fill
          sizes="(min-width: 1280px) 1px, 100vw"
          loading="eager"
          className="object-cover"
        />
        <div className="absolute inset-x-0 top-0 h-1/4 bg-linear-to-b from-navy-900 to-transparent" />
      </div>
    </section>
  );
}

export default function HomePage() {
  const { business: b, categories } = site;
  const featured = byPopularity.filter((p) => p.featured).slice(0, 8);
  const inline = "font-medium text-electric-700 underline underline-offset-4 hover:text-navy-900";
  const find = (slug: string) => categories.find((c) => c.slug === slug);
  const mention = (slug: string, text: string) =>
    find(slug) ? (
      <Link href={`/categories/${slug}`} className={inline}>
        {text}
      </Link>
    ) : (
      text
    );
  return (
    <>
      <Hero />
      <section className="wrap section">
        <SectionHeading title="What does your home need?" text="Pick a category to see the types we can help you with." />
        <CategoryCards />
      </section>
      {featured.length > 0 && (
        <section className="bg-mist">
          <div className="wrap section">
            <SectionHeading
              title="Featured products"
              text="Send an enquiry on any product and get its price and availability from the shop."
              action={
                <ButtonLink href="/shop" look="outline">
                  View all products
                </ButtonLink>
              }
            />
            <ProductGrid products={featured} shop={b} />
          </div>
        </section>
      )}
      <section id="offers" className="wrap section">
        <Offers />
      </section>
      <section className="wrap pb-[clamp(3.5rem,7vw,6rem)]">
        <Strengths />
      </section>
      <section className="border-t border-line">
        <div className="wrap section">
          <Testimonials />
        </div>
      </section>
      <section id="visit" className="bg-mist">
        <div className="wrap section">
          <StoreLocation />
          <div className="mt-12 max-w-3xl">
            <h2 className="text-2xl">Your electronics shop in {b.address.town}</h2>
            <p className="mt-3 text-muted">
              {b.name} sells electronics and home appliances in {b.address.town}, {b.address.state}. Come in to compare{" "}
              {mention("televisions", "smart TVs")}, {mention("refrigerators", "refrigerators")},{" "}
              {mention("washing-machines", "washing machines")}, {mention("fans", "fans")} and{" "}
              {mention("kitchen-appliances", "kitchen appliances")}, or send a WhatsApp message first to check a model and its price.
              {b.serviceAreas.length > 0 && ` We also serve customers in ${b.serviceAreas.join(", ")}.`}
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
