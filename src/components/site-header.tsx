"use client";

import Form from "next/form";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { buttonClass } from "./button";
import { WhatsAppIcon } from "./icons";
import { Logo } from "./logo";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/categories", label: "Categories" },
  { href: "/offers", label: "Offers" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

function SearchForm({ id, className = "" }: { id: string; className?: string }) {
  return (
    <Form action="/shop" role="search" className={`relative ${className}`}>
      <label htmlFor={id} className="sr-only">
        Search products by name or model
      </label>
      <input
        id={id}
        name="q"
        type="search"
        placeholder="Search products"
        className="h-11 w-full rounded-xl border border-line bg-mist pr-11 pl-4 text-base placeholder:text-muted focus:bg-white"
      />
      <button type="submit" aria-label="Search" className="absolute inset-y-0 right-0 grid w-11 place-items-center text-electric-700">
        <Search aria-hidden className="size-5" />
      </button>
    </Form>
  );
}

export function SiteHeader({ name, enquiryHref }: { name: string; enquiryHref: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const isCurrent = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white">
      <div className="wrap flex h-[4.5rem] items-center gap-5">
        <Logo name={name} />
        <nav aria-label="Main" className="ml-2 hidden xl:block">
          <ul className="flex">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isCurrent(item.href) ? "page" : undefined}
                  className="relative block px-2.5 py-3 font-medium whitespace-nowrap text-ink after:absolute after:inset-x-2.5 after:bottom-1.5 after:h-0.5 after:origin-left after:scale-x-0 after:rounded after:bg-electric-600 after:transition-transform hover:text-electric-700 aria-[current=page]:text-electric-700 aria-[current=page]:after:scale-x-100 "
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex min-w-0 items-center gap-3">
          <SearchForm id="search-wide" className="hidden w-64 min-w-0 xl:block" />
          <a href={enquiryHref} target="_blank" rel="noopener noreferrer" className={`${buttonClass("chat")} min-h-11! max-sm:hidden`}>
            <WhatsAppIcon />
            Enquire
            <span className="sr-only"> on WhatsApp</span>
          </a>
          <button
            ref={toggle}
            type="button"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="grid size-11 place-items-center rounded-xl border border-line text-navy-900 xl:hidden"
          >
            {open ? <X aria-hidden /> : <Menu aria-hidden />}
          </button>
        </div>
      </div>
      <div className="wrap pb-3 xl:hidden">
        <SearchForm id="search-narrow" />
      </div>
      {open && (
        <nav id="mobile-menu" aria-label="Main" className="absolute inset-x-0 top-full border-b border-line bg-white shadow-lift xl:hidden">
          <ul className="wrap py-2">
            {NAV.map((item) => (
              <li key={item.href} className="border-b border-line last:border-0">
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={isCurrent(item.href) ? "page" : undefined}
                  className="block py-3.5 text-lg font-medium aria-[current=page]:text-electric-700"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
