import type { Metadata, Viewport } from "next";
import { Inter, Noto_Sans_Telugu, Poppins } from "next/font/google";
import { FloatingWhatsApp } from "@/components/floating-whatsapp";
import { PreviewNotice } from "@/components/preview-notice";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { JsonLd } from "@/components/ui";
import { site, siteUrl } from "@/lib/content";
import { generalEnquiry, whatsappLink } from "@/lib/links";
import { storeJsonLd } from "@/lib/structured-data";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const poppins = Poppins({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-poppins" });
const telugu = Noto_Sans_Telugu({ subsets: ["telugu"], variable: "--font-telugu", preload: false });

const { business } = site;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `Electronics Shop in ${business.address.town} | ${business.name}`,
    template: `%s | ${business.name}`,
  },
  description: `TVs, refrigerators, washing machines, fans and kitchen appliances at ${business.name}, ${business.address.town}, ${business.address.state}. Browse online, ask on WhatsApp and visit the showroom.`,
  applicationName: business.name,
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: business.name,
    images: [{ url: "/images/site/og.jpg", width: 1200, height: 630, alt: `Home appliances at ${business.name}` }],
  },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { themeColor: "#0d1e4a" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" data-scroll-behavior="smooth" className={`${inter.variable} ${poppins.variable} ${telugu.variable}`}>
      <body>
        <a
          href="#main"
          className="sr-only z-50 rounded-xl bg-navy-900 px-5 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to main content
        </a>
        <PreviewNotice />
        <SiteHeader name={business.name} enquiryHref={whatsappLink(business.whatsappNumber, generalEnquiry(business.name))} />
        <main id="main">{children}</main>
        <SiteFooter />
        <FloatingWhatsApp />
        <JsonLd data={storeJsonLd(business, siteUrl)} />
      </body>
    </html>
  );
}
