import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { site } from "@/lib/content";

/** First two categories get wide cards, the rest sit three across. */
export function CategoryCards({ headingLevel: H = "h3" }: { headingLevel?: "h2" | "h3" }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-6">
      {site.categories.map((c, i) => {
        const wide = i < 2;
        return (
          <li key={c.slug} className={wide ? "lg:col-span-3" : "last:sm:col-span-2 lg:col-span-2 lg:last:col-span-2"}>
            <article
              className={`group relative grid h-full min-h-48 grid-cols-[1.1fr_1fr] items-center overflow-hidden rounded-3xl bg-electric-100 transition-shadow duration-300 hover:shadow-lift ${wide ? "lg:min-h-80" : "lg:min-h-64"}`}
            >
              <div className="flex h-full flex-col p-5 sm:p-6 lg:p-7">
                <H className={`leading-tight ${wide ? "text-2xl lg:text-3xl" : "text-2xl"}`}>
                  <Link href={`/categories/${c.slug}`} className="after:absolute after:inset-0 after:rounded-3xl">
                    {c.name}
                  </Link>
                </H>
                <p className="mt-2 text-[0.9375rem] text-muted">{c.summary}</p>
                <span aria-hidden className="mt-auto flex items-center gap-1.5 pt-5 whitespace-nowrap font-semibold text-electric-700">
                  Explore Products
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
              <div className="relative h-full">
                <Image
                  src={c.image}
                  alt={c.imageAlt}
                  fill
                  sizes={wide ? "(min-width: 1024px) 320px, 50vw" : "(min-width: 1024px) 210px, 50vw"}
                  className="object-contain object-center transition-transform duration-500 group-hover:scale-105"
                />
              </div>
            </article>
          </li>
        );
      })}
    </ul>
  );
}
