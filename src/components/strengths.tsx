import { BadgeCheck, HandHelping, IndianRupee, Store, Truck, Wrench, type LucideIcon } from "lucide-react";
import { site } from "@/lib/content";

const ICONS: Record<string, LucideIcon> = {
  local: Store,
  quality: BadgeCheck,
  pricing: IndianRupee,
  assistance: HandHelping,
  delivery: Truck,
  "after-sales": Wrench,
};

/** Only services marked "confirmed" in business.json are shown. */
export function Strengths({ title = "Why choose us?" }: { title?: string }) {
  const confirmed = site.business.strengths.filter((s) => s.confirmed);
  if (!confirmed.length) return null;
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1.7fr] lg:gap-16">
      <div>
        <h2 className="text-3xl leading-tight md:text-4xl">{title}</h2>
        <p className="mt-4 max-w-md text-lg text-muted">
          Buying an appliance is easier when you can see it, ask about it and come back to the same shop.
        </p>
      </div>
      <ul className="grid gap-x-10 sm:grid-cols-2">
        {confirmed.map((s) => {
          const Icon = ICONS[s.id] ?? BadgeCheck;
          return (
            <li key={s.id} className="flex gap-4 border-t border-line py-6">
              <Icon aria-hidden strokeWidth={1.75} className="mt-0.5 size-7 shrink-0 text-electric-600" />
              <div>
                <h3 className="text-lg leading-snug">{s.title}</h3>
                <p className="mt-1.5 text-muted">{s.text}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
