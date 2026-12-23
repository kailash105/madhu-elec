import type { Metadata } from "next";
import { Offers } from "@/components/offers";
import { ButtonLink, PageHeader } from "@/components/ui";
import { site } from "@/lib/content";

export const revalidate = 3600;

const { business: b } = site;

export const metadata: Metadata = {
  title: `Electronics & Appliance Offers in ${b.address.town}`,
  description: `Ask ${b.name} about festival offers, weekend deals, exchange, bundles and EMI on home appliances in ${b.address.town}.`,
  alternates: { canonical: "/offers" },
};

export default function OffersPage() {
  return (
    <>
      <PageHeader
        title="Offers"
        text="Confirmed offers appear here with their dates. For anything else, ask us directly."
        crumbs={[{ name: "Offers", href: "/offers" }]}
      />
      <div className="wrap py-10 md:py-14">
        <Offers />
        <div className="mt-8">
          <ButtonLink href="/shop" look="outline">
            Browse all products
          </ButtonLink>
        </div>
      </div>
    </>
  );
}
