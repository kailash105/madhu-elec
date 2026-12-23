import Link from "next/link";
import { LogoMark } from "./icons";

/** Splits "Madhu Electronics & Home Needs" into a large first word and a smaller second line. */
export function Logo({ name, dark = false }: { name: string; dark?: boolean }) {
  const [first, ...rest] = name.split(" ");
  return (
    <Link href="/" className="flex shrink-0 items-center gap-2.5">
      <LogoMark />
      <span className="font-display leading-none">
        <span className={`block text-[1.375rem] font-bold tracking-tight ${dark ? "text-white" : "text-navy-900"}`}>{first}</span>
        <span className={`mt-1 block text-[0.6875rem] font-medium whitespace-nowrap ${dark ? "text-electric-300" : "text-muted"}`}>
          {rest.join(" ")}
        </span>
        <span className="sr-only">, home page</span>
      </span>
    </Link>
  );
}
