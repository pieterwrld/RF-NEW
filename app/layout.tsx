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
  title: {
    default: "Ryanfashion, designerkleding morgen in huis",
    template: "%s · Ryanfashion",
  },
  description:
    "Stone Island, Loro Piana, Prada, Moncler en Dior. Voor 17:00 besteld is morgen in huis. 4,9 op Trustpilot.",
  robots: { index: false, follow: false },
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
          <Footer payments={content.payments} cats={footCats} />
          <CartDrawer suggesties={suggesties} />
        </CartProvider>
      </body>
    </html>
  );
}
