import type { MetadataRoute } from "next";

/* Wat zoekmachines wel en niet mogen. Het beheerpaneel en de kassa
   hebben daar niets te zoeken: de een is privé, de ander is een
   formulier dat per bezoeker anders is. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/beheer", "/beheer/", "/afrekenen", "/api/"],
      },
    ],
    sitemap: "https://ryanfashionshop.com/sitemap.xml",
    host: "https://ryanfashionshop.com",
  };
}
