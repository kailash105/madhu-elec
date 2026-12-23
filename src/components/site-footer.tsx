import Link from "next/link";
import { site } from "@/lib/content";
import { addressLines, directionsUrl, formatPhone } from "@/lib/links";
import { Hours } from "./hours";
import { Logo } from "./logo";
import { WhatsAppLink } from "./ui";

const PAGES = [
  ["/shop", "Shop all products"],
  ["/offers", "Offers"],
  ["/about", "About us"],
  ["/contact", "Contact and directions"],
];

export function SiteFooter() {
  const { business: b, categories } = site;
  const link = "inline-block py-1 text-white/80 hover:text-white hover:underline";
  return (
    <footer className="on-dark bg-navy-950 text-white">
      <div className="wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.2fr]">
        <div>
          <Logo name={b.name} dark />
          {b.nameTelugu && (
            <p lang="te" className="mt-5 text-lg text-electric-300">
              {b.nameTelugu}
            </p>
          )}
          <p className="mt-3 max-w-xs text-white/75">
            Electronics and home appliances shop in {b.address.town}, {b.address.state}.
          </p>
        </div>
        <nav aria-label="Categories">
          <h2 className="mb-3 text-base text-white">Categories</h2>
          <ul>
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/categories/${c.slug}`} className={link}>
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Pages">
          <h2 className="mb-3 text-base text-white">Explore</h2>
          <ul>
            {PAGES.map(([href, label]) => (
              <li key={href}>
                <Link href={href} className={link}>
                  {label}
                </Link>
              </li>
            ))}
            {b.socialLinks.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" className={link}>
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className="mb-3 text-base text-white">Visit or message us</h2>
          <address className="text-white/80 not-italic">
            {addressLines(b).map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </address>
          <div className="mt-2 text-white/80">
            <Hours />
          </div>
          <ul className="mt-2">
            {b.phoneNumber && (
              <li>
                <a href={`tel:+${b.phoneNumber}`} className={link}>
                  {formatPhone(b.phoneNumber)}
                </a>
              </li>
            )}
            <li>
              <WhatsAppLink plain className={link}>
                Chat on WhatsApp
              </WhatsAppLink>
            </li>
            <li>
              <a href={directionsUrl(b)} target="_blank" rel="noopener noreferrer" className={link}>
                Get directions
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/15">
        <p className="wrap py-6 pb-24 text-sm text-white/70 md:pb-6">
          © {new Date().getFullYear()} {b.name}, {b.address.town}. Prices and stock can change; please confirm with the shop before visiting.
        </p>
      </div>
    </footer>
  );
}
