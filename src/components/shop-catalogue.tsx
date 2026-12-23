"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import {
  filterProducts,
  filtersFromParams,
  filtersToQuery,
  NO_FILTERS,
  PRICE_RANGES,
  shownPrice,
  SORTS,
  type Filters,
  type SortId,
} from "@/lib/catalogue";
import { generalEnquiry, whatsappLink } from "@/lib/links";
import type { Product } from "@/lib/schema";
import { buttonClass } from "./button";
import { WhatsAppIcon } from "./icons";
import { ProductGrid, type Shop } from "./product-card";

interface Props {
  products: Product[];
  categories: { slug: string; name: string }[];
  shop: Shop;
}

function CheckGroup({
  legend,
  options,
  selected,
  onToggle,
  note,
}: {
  legend: string;
  options: { id: string; label: string; count: number }[];
  selected: string[];
  onToggle: (id: string) => void;
  note?: string;
}) {
  const noteId = useId();
  return (
    <fieldset className="border-t border-line py-5" aria-describedby={note && noteId}>
      <legend className="float-left mb-2 w-full font-display font-semibold text-navy-900">{legend}</legend>
      {note && (
        <p id={noteId} className="clear-both mb-2 text-sm text-muted">
          {note}
        </p>
      )}
      <ul className="clear-both">
        {options.map((o) => (
          <li key={o.id}>
            <label className="flex min-h-10 items-center gap-3 has-disabled:text-muted">
              <input
                type="checkbox"
                checked={selected.includes(o.id)}
                onChange={() => onToggle(o.id)}
                disabled={Boolean(note)}
                className="size-5 shrink-0 accent-electric-600"
              />
              <span className="grow">{o.label}</span>
              {!note && (
                <span className="text-sm text-muted" aria-label={`${o.count} products`}>
                  {o.count}
                </span>
              )}
            </label>
          </li>
        ))}
      </ul>
    </fieldset>
  );
}

/**
 * The URL updates slightly after each keystroke, so the box keeps its own text
 * while in use and follows the URL only when changed from elsewhere.
 */
function SearchInput({ value, onChange }: { value: string; onChange: (q: string) => void }) {
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (input.current && document.activeElement !== input.current) input.current.value = value;
  }, [value]);
  return (
    <input
      ref={input}
      id="catalogue-search"
      type="search"
      defaultValue={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Search by product name or model"
      className="field pl-11"
    />
  );
}

export function CatalogueView({
  products,
  categories,
  shop,
  filters,
  onChange,
}: Props & { filters: Filters; onChange?: (next: Filters) => void }) {
  const [open, setOpen] = useState(false);
  const names = Object.fromEntries(categories.map((c) => [c.slug, c.name]));
  const results = filterProducts(products, filters, names);
  const anyPrice = products.some((p) => shownPrice(p) !== null);
  const active = filters.categories.length + filters.brands.length + filters.prices.length;

  const set = (patch: Partial<Filters>) => onChange?.({ ...filters, ...patch });
  const toggle = (key: "categories" | "brands" | "prices") => (id: string) =>
    set({ [key]: filters[key].includes(id) ? filters[key].filter((x) => x !== id) : [...filters[key], id] });
  // Each count reflects the other filters, so it shows what ticking the box would return.
  const count = (key: "categories" | "brands" | "prices", id: string) =>
    filterProducts(products, { ...filters, [key]: [id] }, names).length;

  const brands = [...new Set(products.map((p) => p.brand))].sort();

  return (
    <div className="grid gap-x-10 lg:grid-cols-[15rem_1fr]">
      <div>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="filters"
          className={`${buttonClass("outline")} mb-4 w-full lg:hidden`}
        >
          <SlidersHorizontal aria-hidden className="size-5" />
          {open ? "Hide filters" : "Filters"}
          {active > 0 && ` (${active})`}
        </button>
        <section id="filters" aria-label="Filters" className={`${open ? "" : "max-lg:hidden"} max-lg:mb-6`}>
          <CheckGroup
            legend="Category"
            options={categories.map((c) => ({ id: c.slug, label: c.name, count: count("categories", c.slug) }))}
            selected={filters.categories}
            onToggle={toggle("categories")}
          />
          <CheckGroup
            legend="Brand"
            options={brands.map((b) => ({ id: b, label: b, count: count("brands", b) }))}
            selected={filters.brands}
            onToggle={toggle("brands")}
          />
          <CheckGroup
            legend="Price"
            options={PRICE_RANGES.map((r) => ({ id: r.id, label: r.label, count: count("prices", r.id) }))}
            selected={filters.prices}
            onToggle={toggle("prices")}
            note={anyPrice ? undefined : "Available once the shop confirms its prices."}
          />
        </section>
      </div>

      <div>
        <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_auto]">
          <div className="relative">
            <label htmlFor="catalogue-search" className="sr-only">
              Search by product name or model
            </label>
            <Search aria-hidden className="pointer-events-none absolute top-3.5 left-3.5 size-5 text-muted" />
            <SearchInput value={filters.q} onChange={(q) => set({ q })} />
          </div>
          <div className="flex items-center gap-3">
            <label htmlFor="sort" className="shrink-0 text-muted">
              Sort by
            </label>
            <select
              id="sort"
              value={filters.sort}
              disabled={!onChange}
              onChange={(e) => set({ sort: e.target.value as SortId })}
              className="field"
            >
              {SORTS.map((s) => (
                <option key={s.id} value={s.id} disabled={s.id !== "popular" && !anyPrice}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mb-5 flex min-h-8 flex-wrap items-center gap-x-4 gap-y-1">
          <p role="status" className="text-muted">
            {results.length} {results.length === 1 ? "product" : "products"}
            {filters.q && ` for “${filters.q}”`}
          </p>
          {(active > 0 || filters.q) && (
            <button
              type="button"
              onClick={() => onChange?.({ ...NO_FILTERS, sort: filters.sort })}
              className="py-1 font-semibold text-electric-700 hover:underline"
            >
              Clear all
            </button>
          )}
        </div>

        {results.length ? (
          <ProductGrid products={results} shop={shop} headingLevel="h2" />
        ) : (
          <div className="rounded-3xl bg-mist p-8 md:p-12">
            <h2 className="text-2xl">Nothing here matches that</h2>
            <p className="mt-2 max-w-lg text-muted">
              Try fewer filters, or tell us what you need. The showroom may have models that are not listed online.
            </p>
            <a
              href={whatsappLink(
                shop.whatsappNumber,
                generalEnquiry(shop.name, filters.q ? `do you have this product: ${filters.q}?` : undefined),
              )}
              target="_blank"
              rel="noopener noreferrer"
              className={`${buttonClass("chat")} mt-6`}
            >
              <WhatsAppIcon />
              Ask on WhatsApp
            </a>
          </div>
        )}
      </div>
    </div>
  );
}

/** Keeps filters in the address bar so a filtered view can be shared or bookmarked. */
export function ShopCatalogue(props: Props) {
  const params = useSearchParams();
  const pathname = usePathname();
  const fromUrl = filtersFromParams(params);
  const current = filtersToQuery(fromUrl);
  // The URL catches up a moment after each change. Until it does, show and build on the latest choice.
  const [pending, setPending] = useState<{ filters: Filters; query: string } | null>(null);
  if (pending?.query === current) setPending(null);

  const onChange = (next: Filters) => {
    const query = filtersToQuery(next);
    setPending({ filters: next, query });
    window.history.replaceState(null, "", query ? `${pathname}?${query}` : pathname);
  };
  return <CatalogueView {...props} filters={pending?.filters ?? fromUrl} onChange={onChange} />;
}
