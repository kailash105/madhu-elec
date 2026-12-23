import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogueView, ShopCatalogue } from "@/components/shop-catalogue";
import { PageHeader } from "@/components/ui";
import { NO_FILTERS } from "@/lib/catalogue";
import { site } from "@/lib/content";

const { business: b } = site;

export const metadata: Metadata = {
  title: `Shop Electronics & Home Appliances in ${b.address.town}`,
  description: `Browse TVs, fridges, washing machines, fans and kitchen appliances from ${b.name}. Filter by category and brand, then ask for the price on WhatsApp.`,
  alternates: { canonical: "/shop" },
};

export default function ShopPage() {
  const props = {
    products: site.products,
    categories: site.categories.map(({ slug, name }) => ({ slug, name })),
    shop: { name: b.name, whatsappNumber: b.whatsappNumber },
  };
  return (
    <>
      <PageHeader title="Shop all products" text="Find a model, then ask us for its price and availability." crumbs={[{ name: "Shop", href: "/shop" }]} />
      <div className="wrap py-8 md:py-12">
        {/* The fallback is the full unfiltered list, so search engines and slow phones see products at once. */}
        <Suspense fallback={<CatalogueView {...props} filters={NO_FILTERS} />}>
          <ShopCatalogue {...props} />
        </Suspense>
      </div>
    </>
  );
}
