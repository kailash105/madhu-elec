import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, Store } from "lucide-react";
import { Gallery } from "@/components/gallery";
import { Availability, ProductGrid, SampleTag } from "@/components/product-card";
import { Breadcrumbs, ButtonLink, JsonLd, WhatsAppLink } from "@/components/ui";
import { formatDate, formatRupees, shownPrice } from "@/lib/catalogue";
import { byPopularity, categoryBySlug, productBySlug, site, siteUrl } from "@/lib/content";
import { productEnquiry } from "@/lib/links";
import { productJsonLd } from "@/lib/structured-data";

export const dynamicParams = false;
export const generateStaticParams = () => site.products.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const p = productBySlug((await params).slug);
  if (!p) return {};
  const { business: b } = site;
  return {
    title: `${p.brand} ${p.name} (${p.model})`,
    description: `${p.shortDescription} Ask ${b.name}, ${b.address.town} for the price and availability of model ${p.model}.`,
    alternates: { canonical: `/products/${p.slug}` },
    openGraph: { images: [{ url: p.images[0].src, alt: p.images[0].alt }] },
    // Samples must not reach search results as if they were real stock.
    ...(p.isSample && { robots: { index: false, follow: true } }),
  };
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const p = productBySlug((await params).slug);
  const category = p && categoryBySlug(p.category);
  if (!p || !category) notFound();
  const { business: b } = site;
  const price = shownPrice(p);
  const related = byPopularity.filter((x) => x.category === p.category && x.slug !== p.slug).slice(0, 4);
  return (
    <>
      <div className="wrap pt-6 pb-14 md:pb-20">
        <Breadcrumbs
          items={[
            { name: "Shop", href: "/shop" },
            { name: category.name, href: `/categories/${category.slug}` },
            { name: p.name, href: `/products/${p.slug}` },
          ]}
        />
        <div className="mt-5 grid gap-8 lg:grid-cols-2 lg:gap-14">
          <Gallery images={p.images}>{p.isSample && <SampleTag />}</Gallery>
          <div>
            <p className="font-medium text-muted">{p.brand}</p>
            <h1 className="mt-1 text-3xl leading-tight md:text-[2.5rem]">{p.name}</h1>
            <p className="mt-2 text-muted">Model {p.model}</p>
            <p className="mt-5 text-lg">{p.description}</p>
            {p.highlights.length > 0 && (
              <ul className="mt-5 grid gap-2">
                {p.highlights.map((h) => (
                  <li key={h} className="flex gap-2.5">
                    <Check aria-hidden className="mt-0.5 size-5 shrink-0 text-electric-600" />
                    {h}
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-7 rounded-2xl border border-line p-5 shadow-card md:p-6">
              {price === null ? (
                <p className="font-display text-2xl font-semibold text-navy-900">Ask for today’s price</p>
              ) : (
                <>
                  <p className="font-display text-3xl font-semibold text-navy-900">
                    {formatRupees(price)}
                    {p.price.mrp !== null && p.price.mrp > price && (
                      <span className="ml-3 font-sans text-base font-normal text-muted">MRP {formatRupees(p.price.mrp)}</span>
                    )}
                  </p>
                  <p className="mt-1 text-sm text-muted">Price checked on {formatDate(p.price.verifiedOn)}</p>
                </>
              )}
              <p className="mt-2">
                <Availability value={p.availability} />
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <WhatsAppLink message={productEnquiry(b.name, p)} className="grow">
                  Enquire Now
                </WhatsAppLink>
                <ButtonLink href="/contact" look="outline" className="grow">
                  <Store aria-hidden className="size-5" />
                  See it in store
                </ButtonLink>
              </div>
              {p.isSample && (
                <p className="mt-4 text-sm text-muted">
                  This is a sample listing with an illustrative image. It does not describe a product the shop has in stock.
                </p>
              )}
            </div>
          </div>
        </div>
        {p.specifications.length > 0 && (
          <section className="mt-14">
            <h2 className="text-2xl md:text-3xl">Specifications</h2>
            <dl className="mt-5 grid gap-x-14 lg:grid-cols-2">
              {[{ label: "Brand", value: p.brand }, { label: "Model", value: p.model }, ...p.specifications].map((s) => (
                <div key={s.label} className="grid grid-cols-[2fr_3fr] gap-4 border-t border-line py-3.5">
                  <dt className="text-muted">{s.label}</dt>
                  <dd className="font-medium break-words">{s.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}
      </div>
      {related.length > 0 && (
        <section className="bg-mist">
          <div className="wrap section">
            <div className="mb-8 flex flex-wrap items-baseline justify-between gap-4">
              <h2 className="text-2xl md:text-3xl">More {category.name.toLowerCase()}</h2>
              <Link href={`/categories/${category.slug}`} className="py-1 font-semibold text-electric-700 hover:underline">
                See all {category.name.toLowerCase()}
              </Link>
            </div>
            <ProductGrid products={related} shop={b} />
          </div>
        </section>
      )}
      <JsonLd data={productJsonLd(p, siteUrl)} />
    </>
  );
}
