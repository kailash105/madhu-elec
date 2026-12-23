import type { Metadata } from "next";
import { CategoryCards } from "@/components/category-cards";
import { PageHeader } from "@/components/ui";
import { site } from "@/lib/content";

const { business: b, categories } = site;

export const metadata: Metadata = {
  title: `Home Appliances in ${b.address.town}: All Categories`,
  description: `Home appliances in ${b.address.town} by category: ${categories.map((c) => c.name.toLowerCase()).join(", ")}. Browse and enquire with ${b.name}.`,
  alternates: { canonical: "/categories" },
};

export default function CategoriesPage() {
  return (
    <>
      <PageHeader
        title={`Home appliances in ${b.address.town}`}
        text="Choose a category to compare the types and get a price from the shop."
        crumbs={[{ name: "Categories", href: "/categories" }]}
      />
      <div className="wrap py-10 md:py-14">
        <CategoryCards headingLevel="h2" />
      </div>
    </>
  );
}
