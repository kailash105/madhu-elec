import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductGrid } from "@/components/product-card";
import { ButtonLink, PageHeader, WhatsAppLink } from "@/components/ui";
import { byPopularity, categoryBySlug, site } from "@/lib/content";
import { generalEnquiry } from "@/lib/links";

export const dynamicParams = false;
export const generateStaticParams = () => site.categories.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/categories/[slug]">): Promise<Metadata> {
  const c = categoryBySlug((await params).slug);
  if (!c) return {};
  return { title: c.seoTitle, description: c.seoDescription, alternates: { canonical: `/categories/${c.slug}` } };
}

export default async function CategoryPage({ params }: PageProps<"/categories/[slug]">) {
  const c = categoryBySlug((await params).slug);
  if (!c) notFound();
  const { business: b } = site;
  const products = byPopularity.filter((p) => p.category === c.slug);
  const ask = generalEnquiry(b.name, `I need help choosing a ${c.singular}.`);
  return (
    <>
      <PageHeader
        title={`${c.name} in ${b.address.town}`}
        text={c.summary}
        crumbs={[
          { name: "Categories", href: "/categories" },
          { name: c.name, href: `/categories/${c.slug}` },
        ]}
      />
      <div className="wrap py-8 md:py-12">
        {products.length ? (
          <ProductGrid products={products} shop={b} headingLevel="h2" />
        ) : (
          <div className="rounded-3xl bg-mist p-8">
            <p className="text-lg">No {c.name.toLowerCase()} are listed online yet. Ask us what is in the showroom.</p>
            <WhatsAppLink className="mt-5" message={ask}>
              Ask on WhatsApp
            </WhatsAppLink>
          </div>
        )}
        <div className="mt-6">
          <ButtonLink href={`/shop?category=${c.slug}`} look="outline">
            Filter and sort {c.name.toLowerCase()}
          </ButtonLink>
        </div>
        {c.buyingTip && (
          <section className="mt-14 grid gap-6 rounded-3xl bg-electric-100 p-6 md:p-10 lg:grid-cols-[1.6fr_1fr] lg:items-center">
            <div>
              <h2 className="text-2xl md:text-3xl">Before you choose</h2>
              <p className="mt-3 max-w-2xl text-lg">{c.buyingTip}</p>
            </div>
            <div className="lg:justify-self-end">
              <WhatsAppLink message={ask}>Get help choosing</WhatsAppLink>
            </div>
          </section>
        )}
      </div>
    </>
  );
}
