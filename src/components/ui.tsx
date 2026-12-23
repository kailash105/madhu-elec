import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { site, siteUrl } from "@/lib/content";
import { generalEnquiry, whatsappLink } from "@/lib/links";
import { breadcrumbJsonLd } from "@/lib/structured-data";
import { buttonClass, type ButtonLook } from "./button";
import { WhatsAppIcon } from "./icons";

export function ButtonLink({ look = "primary", className = "", ...props }: ComponentProps<typeof Link> & { look?: ButtonLook }) {
  return <Link className={`${buttonClass(look)} ${className}`} {...props} />;
}

/** Any link that opens a WhatsApp chat with the shop. */
export function WhatsAppLink({
  message,
  children,
  look = "chat",
  className = "",
  plain = false,
}: {
  message?: string;
  children: ReactNode;
  look?: ButtonLook;
  className?: string;
  plain?: boolean;
}) {
  const { business } = site;
  return (
    <a
      href={whatsappLink(business.whatsappNumber, message ?? generalEnquiry(business.name))}
      target="_blank"
      rel="noopener noreferrer"
      className={plain ? className : `${buttonClass(look)} ${className}`}
    >
      {!plain && <WhatsAppIcon />}
      {children}
      <span className="sr-only"> (opens WhatsApp)</span>
    </a>
  );
}

export function SectionHeading({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 md:mb-10">
      <div className="max-w-2xl">
        <h2 className="text-3xl leading-tight md:text-4xl">{title}</h2>
        {text && <p className="mt-3 text-lg text-muted">{text}</p>}
      </div>
      {action}
    </div>
  );
}

export function JsonLd({ data }: { data: object | null }) {
  if (!data) return null;
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
  );
}

export function Breadcrumbs({ items }: { items: { name: string; href: string }[] }) {
  const all = [{ name: "Home", href: "/" }, ...items];
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-muted">
      <ol className="flex flex-wrap items-center gap-1.5">
        {all.map((item, i) => (
          <li key={item.href} className="flex items-center gap-1.5">
            {i > 0 && <ChevronRight aria-hidden className="size-3.5 opacity-60" />}
            {i === all.length - 1 ? (
              <span aria-current="page" className="text-ink">
                {item.name}
              </span>
            ) : (
              <Link href={item.href} className="py-1 hover:text-electric-700 hover:underline">
                {item.name}
              </Link>
            )}
          </li>
        ))}
      </ol>
      <JsonLd data={breadcrumbJsonLd(all, siteUrl)} />
    </nav>
  );
}

export function PageHeader({ title, text, crumbs }: { title: string; text?: string; crumbs: { name: string; href: string }[] }) {
  return (
    <header className="border-b border-line bg-mist">
      <div className="wrap py-8 md:py-12">
        <Breadcrumbs items={crumbs} />
        <h1 className="mt-4 max-w-3xl text-4xl leading-tight md:text-5xl">{title}</h1>
        {text && <p className="mt-4 max-w-2xl text-lg text-muted">{text}</p>}
      </div>
    </header>
  );
}
