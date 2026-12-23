import { Clock, MapPin, Navigation, Phone } from "lucide-react";
import type { ReactNode } from "react";
import { site } from "@/lib/content";
import { addressLines, directionsUrl, formatPhone, hasExactLocation, mapEmbedUrl } from "@/lib/links";
import { buttonClass } from "./button";
import { Hours } from "./hours";
import { WhatsAppIcon } from "./icons";
import { WhatsAppLink } from "./ui";

function Row({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="flex gap-4 border-t border-line py-4">
      <dt className="flex w-28 shrink-0 items-start gap-2.5 font-semibold text-navy-900">
        <span className="mt-0.5 text-electric-600">{icon}</span>
        {label}
      </dt>
      <dd className="min-w-0 text-muted">{children}</dd>
    </div>
  );
}

export function StoreLocation({ title = "Visit our store" }: { title?: string }) {
  const { business: b } = site;
  const textLink = "font-medium text-electric-700 underline-offset-4 hover:underline";
  return (
    <div className="grid overflow-hidden rounded-3xl border border-line bg-white lg:grid-cols-2">
      <div className="p-6 md:p-10">
        <h2 className="text-3xl leading-tight md:text-4xl">{title}</h2>
        <p className="mt-3 text-lg text-muted">See the appliances in person and talk it through before you buy.</p>
        <dl className="mt-6 border-b border-line">
          <Row icon={<MapPin aria-hidden className="size-5" />} label="Address">
            <span className="font-medium text-ink">{b.name}</span>
            {addressLines(b).map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </Row>
          <Row icon={<Clock aria-hidden className="size-5" />} label="Timings">
            <Hours />
          </Row>
          <Row icon={<Phone aria-hidden className="size-5" />} label="Phone">
            {b.phoneNumber ? (
              <a href={`tel:+${b.phoneNumber}`} className={textLink}>
                {formatPhone(b.phoneNumber)}
              </a>
            ) : (
              "Number to be added"
            )}
          </Row>
          <Row icon={<WhatsAppIcon />} label="WhatsApp">
            <WhatsAppLink plain className={textLink}>
              {b.whatsappNumber ? formatPhone(b.whatsappNumber) : "Start a chat"}
            </WhatsAppLink>
          </Row>
        </dl>
        <div className="mt-7 flex flex-wrap gap-3">
          <a href={directionsUrl(b)} target="_blank" rel="noopener noreferrer" className={buttonClass("primary")}>
            <Navigation aria-hidden className="size-5" />
            Get Directions
          </a>
          {b.map.placeUrl && hasExactLocation(b) && (
            <a href={b.map.placeUrl} target="_blank" rel="noopener noreferrer" className={buttonClass("outline")}>
              View on Google Maps
            </a>
          )}
        </div>
        {!hasExactLocation(b) && (
          <p className="mt-4 text-sm text-muted">The map shows {b.address.town} town.{" "}
            {b.map.placeUrl ? "Get Directions opens our exact location in Google Maps." : "Message us for the exact showroom location."}</p>
        )}
      </div>
      <iframe
        src={mapEmbedUrl(b)}
        title={`Google map of ${hasExactLocation(b) ? b.name : b.address.town}`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
        className="h-80 w-full bg-mist lg:h-full lg:min-h-[30rem]"
      />
    </div>
  );
}
