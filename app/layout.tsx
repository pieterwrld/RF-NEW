import type { Metadata, Viewport } from "next";
import { archivo } from "./fonts";
import "./globals.css";
import { CartProvider } from "@/lib/cart";
import Header from "@/components/Header";
import CartDrawer from "@/components/CartDrawer";
import Footer from "@/components/Footer";
import { content, getCatalog, navCats, navData, toCard } from "@/lib/catalog";
import { navSlugs } from "@/lib/nav";

export const metadata: Metadata = {
  /* metadataBase laat Next elke relatieve link naar een volledig adres
     maken: de canonieke verwijzing, de deelplaatjes, de sitemap. Zonder
     dit staan er halve adressen in en weet Google niet welke versie van
     een pagina de echte is. */
  metadataBase: new URL("https://ryanfashionshop.com"),
  title: {
    default: "Ryanfashion, designerkleding morgen in huis",
    template: "%s · Ryanfashion",
  },
  description:
    "Stone Island, Loro Piana, Prada, Moncler en Dior. Voor 17:00 besteld is morgen in huis. 4,9 op Trustpilot.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "nl_NL",
    siteName: "Ryanfashion",
    url: "https://ryanfashionshop.com",
    title: "Ryanfashion, designerkleding morgen in huis",
    description:
      "Stone Island, Loro Piana, Prada, Moncler en Dior. Voor 17:00 besteld is morgen in huis.",
  },
  /* Hier stond noindex, nofollow, uit de tijd dat dit een voorbeeld op
     een vercel.app-adres was. Op het echte domein is dat het ergste wat
     er kan staan: Google haalt de winkel dan uit de zoekresultaten. */
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
};

export const viewport: Viewport = {
  themeColor: "#0c2b20",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [info, footCats, { products }] = await Promise.all([
    navData(navSlugs()),
    navCats(6),
    getCatalog(),
  ]);

  // Drie artikelen voor de winkelwagen: op voorraad, met maten, en met een
  // prijs die bij een aanvulling past in plaats van bij een tweede hoofdstuk.
  const suggesties = products
    .filter((p) => p.inStock && p.sizes.length > 0 && p.price <= 12000)
    .slice(0, 6)
    .map(toCard);

  return (
    <html lang="nl" className={archivo.variable}>
      <body>
        <CartProvider>
          <a className="skip" href="#main">
            Naar de inhoud
          </a>
          <Header
            info={info}
            rating={content.shop.rating}
            ratingLabel={content.shop.ratingLabel}
            customers={content.shop.customers}
            usps={content.usps}
          />
          <main id="main">{children}</main>
          <Footer cats={footCats} />
          <CartDrawer suggesties={suggesties} />
        </CartProvider>
      </body>
    </html>
  );
}
