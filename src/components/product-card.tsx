import Image from "next/image";
import Link from "next/link";
import { AVAILABILITY_LABELS, formatRupees, shownPrice } from "@/lib/catalogue";
import { productEnquiry, whatsappLink } from "@/lib/links";
import type { Product } from "@/lib/schema";
import { buttonClass } from "./button";
import { WhatsAppIcon } from "./icons";

export type Shop = { name: string; whatsappNumber: string };

export function SampleTag({ children = "Sample product" }: { children?: string }) {
  return <span className="rounded-md bg-amber-200 px-2 py-1 text-xs font-semibold text-navy-900">{children}</span>;
}

export function Availability({ value }: { value: Product["availability"] }) {
  const dot = {
    "in-stock": "bg-emerald-600",
    "limited-stock": "bg-amber-500",
    "on-order": "bg-electric-600",
    "out-of-stock": "bg-red-600",
    "check-with-store": "bg-muted/60",
  }[value];
  return (
    <span className="inline-flex items-center gap-2 text-sm text-muted">
      <span aria-hidden className={`size-2 rounded-full ${dot}`} />
      {AVAILABILITY_LABELS[value]}
    </span>
  );
}

/** Works on both the server and the client, so the shop filters can reuse it. */
export function ProductCard({
  product: p,
  shop,
  headingLevel: H = "h3",
}: {
  product: Product;
  shop: Shop;
  headingLevel?: "h2" | "h3";
}) {
  const price = shownPrice(p);
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white transition-shadow duration-300 hover:shadow-lift">
      <div className="relative aspect-square bg-mist">
        <Image
          src={p.images[0].src}
          alt={p.images[0].alt}
          fill
          sizes="(min-width: 1280px) 300px, (min-width: 768px) 33vw, 50vw"
          className="object-contain transition-transform duration-500 group-hover:scale-[1.04]"
        />
        {p.isSample && (
          <div className="absolute top-3 left-3">
            <SampleTag />
          </div>
        )}
      </div>
      <div className="flex grow flex-col p-3.5 sm:p-5">
        <p className="text-sm text-muted">{p.brand}</p>
        <H className="mt-1 text-base leading-snug sm:text-lg">
          <Link href={`/products/${p.slug}`} className="after:absolute after:inset-0 hover:text-electric-700">
            {p.name}
          </Link>
        </H>
        <p className="mt-1 text-sm break-words text-muted">Model {p.model}</p>
        <div className="mt-auto pt-4">
          {price === null ? (
            <p className="font-semibold text-navy-900">Ask for today’s price</p>
          ) : (
            <p className="font-display text-xl font-semibold text-navy-900">
              {formatRupees(price)}
              {p.price.mrp !== null && p.price.mrp > price && (
                <span className="ml-2 font-sans text-sm font-normal text-muted">MRP {formatRupees(p.price.mrp)}</span>
              )}
            </p>
          )}
          <p className="mt-1">
            <Availability value={p.availability} />
          </p>
          <div className="relative z-10 mt-4 grid gap-2">
            <a
              href={whatsappLink(shop.whatsappNumber, productEnquiry(shop.name, p))}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Enquire Now about ${p.name} on WhatsApp`}
              className={`${buttonClass("chat")} min-h-11! px-3! text-[0.9375rem]`}
            >
              <WhatsAppIcon className="size-4.5 shrink-0" />
              Enquire Now
            </a>
            <Link
              href={`/products/${p.slug}`}
              aria-label={`View Details of ${p.name}`}
              className={`${buttonClass("outline")} min-h-11! px-3! text-[0.9375rem]`}
            >
              View Details
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

export function ProductGrid({ products, shop, headingLevel }: { products: Product[]; shop: Shop; headingLevel?: "h2" | "h3" }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
      {products.map((p) => (
        <li key={p.slug}>
          <ProductCard product={p} shop={shop} headingLevel={headingLevel} />
        </li>
      ))}
    </ul>
  );
}
