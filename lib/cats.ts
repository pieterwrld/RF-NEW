import { STORE_API, wpUrl } from "./wp";
import "server-only";
import { cache } from "react";
import type { Product } from "./woo";

/* ==========================================================================
   Categoriebeelden.

   WooCommerce heeft maar bij zes van de zesenvijftig categorieen een
   afbeelding staan. Die zes gebruiken we, voor de rest leiden we het beeld
   af uit het best gefotografeerde artikel dat op voorraad ligt. Zo heeft
   elke tegel een echt beeld en loopt er niets leeg zodra de voorraad
   wisselt. Zet iemand later wel een categoriebeeld in WordPress, dan krijgt
   dat automatisch voorrang.
   ========================================================================== */

const BASE = STORE_API;
const TTL = 3600;

type WooCatImage = { src?: string; srcset?: string } | null;
type WooCat = { id: number; name: string; slug: string; count: number; image: WooCatImage };

/** Kleinste srcset-variant die breed genoeg is voor het vak. */
function pick(img: WooCatImage, want: number) {
  if (!img) return "";
  const opties: [number, string][] = [];
  for (const deel of (img.srcset ?? "").split(",")) {
    const m = deel.trim().match(/(\S+)\s+(\d+)w/);
    if (m) opties.push([Number(m[2]), m[1]]);
  }
  opties.sort((a, b) => a[0] - b[0]);
  return opties.find(([w]) => w >= want)?.[1] ?? opties.at(-1)?.[1] ?? img.src ?? "";
}

export const getCatImages = cache(async (): Promise<Map<string, string>> => {
  const leeg = new Map<string, string>();
  try {
    const res = await fetch(
      `${BASE}/products/categories?per_page=100&_fields=id,name,slug,count,image`,
      { next: { revalidate: TTL, tags: ["catalogus"] }, headers: { accept: "application/json" } }
    );
    if (!res.ok) return leeg;
    const rijen: WooCat[] = await res.json();
    const uit = new Map<string, string>();
    for (const c of rijen) {
      const src = wpUrl(pick(c.image, 700));
      if (src) uit.set(c.slug, src);
    }
    return uit;
  } catch {
    return leeg;
  }
});

/** Het sterkste artikel binnen een categorie: op voorraad, veel fotos.
 *
 *  `gebruikt` houdt bij welke foto's elders al staan. Zonder dat krijgen
 *  twee categorieen die hetzelfde topartikel delen ook hetzelfde beeld, en
 *  dan lijkt het menu op een fout. Is er niets anders, dan valt hij alsnog
 *  terug op de beste foto: liever twee keer dezelfde dan een leeg vak. */
export function besteFoto(
  products: Product[],
  slug: string,
  minFotos = 2,
  gebruikt?: Set<string>
) {
  const in_cat = products.filter((p) => p.cats.includes(slug));
  const vrij = (p: Product) => !gebruikt || !gebruikt.has(p.images[0]?.s ?? "");

  const sterk = in_cat.find((p) => p.inStock && p.images.length >= minFotos + 1 && vrij(p));
  const redelijk = in_cat.find((p) => p.inStock && p.images.length >= minFotos && vrij(p));
  const anders = in_cat.find((p) => p.images.length > 0 && vrij(p));
  const rest = in_cat.find((p) => p.images.length > 0);

  return (sterk ?? redelijk ?? anders ?? rest)?.images[0]?.s ?? "";
}

export type Tegel = { slug: string; name: string; count: number; img: string };

/** De vaste reeks ingangen voor de ronde tegels op de homepage. In deze
 *  volgorde, want dit is de route die de meeste bezoekers nemen. */
const RONDE = [
  "nieuw",
  "heren",
  "dames",
  "jassen",
  "truien",
  "sneakers",
  "schoenen",
  "tassen",
  "accessoires",
  "sale",
];

export function rondeTegels(
  products: Product[],
  cats: { slug: string; name: string; count: number }[],
  beelden: Map<string, string>
): Tegel[] {
  const uit: Tegel[] = [];
  for (const slug of RONDE) {
    const cat = cats.find((c) => c.slug === slug);
    if (!cat) continue;
    const img = beelden.get(slug) || besteFoto(products, slug);
    if (!img) continue;
    uit.push({ slug, name: cat.name, count: cat.count, img });
  }
  return uit;
}

/** Beeld voor de banner boven een collectiepagina. */
export function bannerBeeld(
  products: Product[],
  slug: string,
  beelden: Map<string, string>,
  terugval: Product[]
) {
  if (slug) {
    const eigen = beelden.get(slug);
    if (eigen) return eigen;
    const uit_voorraad = besteFoto(products, slug, 3);
    if (uit_voorraad) return uit_voorraad;
  }
  // Geen categorie gekozen, dan het rijkst gefotografeerde artikel van alles
  return terugval.find((p) => p.inStock && p.images.length >= 3)?.images[0]?.s ?? "";
}
