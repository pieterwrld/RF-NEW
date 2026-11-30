import { getCatalog } from "@/lib/catalog";

const PREFIX = "https://ryanfashionshop.com/wp-content/uploads/";

/** De zoekindex apart serveren in plaats van hem bij elke paginalading mee
 *  te sturen. Hij wordt pas opgehaald zodra iemand het zoekveld opent, en
 *  daarna door de browser bewaard. Scheelt zo'n 200 kB op elke pagina. */
export async function GET() {
  const { products } = await getCatalog();

  const rows = products.map((p) => ({
    s: p.slug,
    n: p.name,
    b: p.brand,
    // host eraf, de header plakt hem er weer aan
    i: (p.images[0]?.c ?? "").replace(PREFIX, ""),
    p: p.price,
  }));

  return new Response(JSON.stringify(rows), {
    headers: {
      "content-type": "application/json",
      "cache-control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
