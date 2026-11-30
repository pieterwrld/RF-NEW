import localFont from "next/font/local";
import { GeistSans } from "geist/font/sans";

/* Barlow Condensed komt uit het npm-pakket, dus het bestand reist mee in de
   installatie en hoeft niet apart in de repo. Geen Google Fonts: dat scheelt
   een verzoek naar buiten en houdt bezoeker-IP's binnen. */
export const barlow = localFont({
  src: [
    {
      path: "../node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-600-normal.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "../node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-700-normal.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-barlow",
  display: "swap",
  preload: true,
});

export const sans = GeistSans;
