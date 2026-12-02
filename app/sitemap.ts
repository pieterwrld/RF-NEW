import type { MetadataRoute } from "next";
import { getCatalog, navCats } from "@/lib/catalog";

/* De plattegrond voor Google. Hij wordt bij elke verversing opnieuw
   gemaakt, dus een nieuw artikel staat er vanzelf in.

   De volgorde van belangrijkheid is niet verzonnen: de homepage en de
   collectie trekken het meeste, daarna de artikelen die op voorraad
   liggen, en pas daarna de rest. Een uitverkocht artikel hoeft niet
   dagelijks opnieuw te worden opgehaald. */
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const basis = "https://ryanfashionshop.com";
  const nu = new Date();

  const vast: MetadataRoute.Sitemap = [
    { url: basis, lastModified: nu, changeFrequency: "daily", priority: 1 },
    { url: `${basis}/collectie`, lastModified: nu, changeFrequency: "daily", priority: 0.9 },
    { url: `${basis}/merken`, lastModified: nu, changeFrequency: "weekly", priority: 0.6 },
    { url: `${basis}/over`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${basis}/verzending`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${basis}/retourneren`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${basis}/veelgestelde-vragen`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${basis}/maattabel`, changeFrequency: "monthly", priority: 0.3 },
    { url: `${basis}/beoordelingen`, changeFrequency: "weekly", priority: 0.3 },
    { url: `${basis}/voorwaarden`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${basis}/privacy`, changeFrequency: "yearly", priority: 0.2 },
  ];

  try {
    const [{ products }, cats] = await Promise.all([getCatalog(), navCats(40)]);

    const categorieen: MetadataRoute.Sitemap = cats.map((c) => ({
      url: `${basis}/collectie?cat=${c.slug}`,
      lastModified: nu,
      changeFrequency: "daily" as const,
      priority: 0.8,
    }));

    const merken = [...new Set(products.map((p) => p.brand).filter(Boolean))].map((m) => ({
      url: `${basis}/collectie?merk=${encodeURIComponent(m)}`,
      lastModified: nu,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    }));

    const artikelen: MetadataRoute.Sitemap = products.map((p) => ({
      url: `${basis}/product/${p.slug}`,
      lastModified: nu,
      changeFrequency: p.inStock ? ("daily" as const) : ("monthly" as const),
      priority: p.inStock ? 0.7 : 0.3,
    }));

    return [...vast, ...categorieen, ...merken, ...artikelen];
  } catch (e) {
    /* Ligt de winkel er even uit, dan leveren we de vaste pagina's in
       plaats van niets. Een lege sitemap vertelt Google dat er niets
       meer is, en dat is erger dan een korte. */
    console.warn("[sitemap] catalogus niet beschikbaar:", e);
    return vast;
  }
}
