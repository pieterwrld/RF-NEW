import "server-only";
import { cache } from "react";

/* ==========================================================================
   Koppeling met WooCommerce.

   De preview haalt de catalogus rechtstreeks uit de Store API van
   ryanfashionshop.com. Dat is precies de headless koppeling die we later
   willen: prijzen, voorraad en foto's komen live uit WordPress, de etalage
   staat hier. Niets wordt teruggeschreven, dit leest alleen.

   Het antwoord wordt een uur bewaard, dus de winkel krijgt hooguit acht
   verzoeken per uur te verwerken. Valt de API weg, dan draait de preview
   door op een kleine meegeleverde set.
   ========================================================================== */

const BASE = "https://ryanfashionshop.com/wp-json/wc/store/v1";
const MEDIA_HOST = "https://ryanfashionshop.com";
/* Hoeveel pagina's we maximaal ophalen. Dit is een noodrem, geen
   instelling: hoeveel pagina's er echt zijn vraagt de code aan
   WooCommerce zelf. Stond hier eerst een vaste 8, en toen de winkel over
   de 800 artikelen ging vielen de laatste 56 stilletjes van de site. */
const MAX_PAGINAS = 40;
const PER_PAGE = 100;
const TTL = 3600;

const FIELDS = [
  "id",
  "name",
  "slug",
  "permalink",
  "type",
  "prices",
  "images",
  "categories",
  "brands",
  "attributes",
  "is_in_stock",
  "low_stock_remaining",
  "on_sale",
  "short_description",
  "variations",
].join(",");

export type Img = { s: string; c: string };

export type Product = {
  id: number;
  /** De plek van dit artikel in de volgorde van de winkel zelf. Die
   *  volgorde is niet willekeurig: WooCommerce zet nieuw binnengekomen
   *  artikelen vooraan, en dat is precies wat de oude site laat zien.
   *  Door hem hier vast te leggen kunnen we hem overal aanhouden. */
  rang: number;
  slug: string;
  name: string;
  brand: string;
  cats: string[];
  catNames: string[];
  price: number;
  regular: number;
  images: Img[];
  sizes: string[];
  /** Maat (kleine letters) naar WooCommerce-variant-id. Komt uit de
   *  catalogus zelf, want `variations` zit al in de velden die we
   *  ophalen. Nodig om een artikel in de winkelwagen van WooCommerce te
   *  kunnen leggen; een maat als tekst is daar niet genoeg. */
  maatIds: Record<string, number>;
  sizeKind: string;
  inStock: boolean;
  /** Alleen gevuld als WooCommerce zelf een restaantal meldt. Blijft het
   *  null, dan tonen we geen aantal: een verzonnen voorraadmelding hoort
   *  niet op een productpagina. */
  lowStock: number | null;
  desc: string;
};

export type Facets = {
  brands: { name: string; count: number }[];
  cats: { slug: string; name: string; count: number }[];
  priceMin: number;
  priceMax: number;
};

/* ----------------------------------------------------------------- vormen */

type WooImage = { src?: string; srcset?: string };
type WooTerm = { name: string; slug: string };
type WooAttr = { name: string; has_variations?: boolean; terms?: WooTerm[] };
type WooVariation = { id: number; attributes?: { name: string; value: string }[] };
type WooCat = { name: string; slug: string };
type WooProduct = {
  id: number;
  name: string;
  slug: string;
  type?: string;
  prices?: { price?: string; regular_price?: string; sale_price?: string };
  images?: WooImage[];
  categories?: WooCat[];
  brands?: { name: string }[];
  attributes?: WooAttr[];
  variations?: WooVariation[];
  is_in_stock?: boolean;
  low_stock_remaining?: number | null;
  short_description?: string;
};

/* ------------------------------------------------------------- hulpjes */

const SIZE_ORDER = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "XXXL", "3XL", "4XL", "5XL"];

function sizeKey(s: string): [number, number, string] {
  const u = s.trim().toUpperCase();
  const i = SIZE_ORDER.indexOf(u);
  if (i !== -1) return [0, i, ""];
  const n = Number(s.replace(",", "."));
  if (!Number.isNaN(n)) return [1, n, ""];
  return [2, 0, u];
}

function sortSizes(list: string[]) {
  return [...list].sort((a, b) => {
    const ka = sizeKey(a);
    const kb = sizeKey(b);
    return ka[0] - kb[0] || ka[1] - kb[1] || ka[2].localeCompare(kb[2]);
  });
}

function strip(html?: string) {
  if (!html) return "";
  const text = html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#8211;/g, "–")
    .replace(/&#8217;/g, "’")
    .replace(/&[a-z]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (text.length <= 700) return text;
  const cut = text.slice(0, 700);
  const stop = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "));
  return stop > 120 ? cut.slice(0, stop + 1) : cut.trimEnd() + "…";
}

/** WordPress maakt zelf al kleinere versies. Daar pakken we de kleinste uit
 *  die breed genoeg is voor een kaart, zodat we geen foto van 1200 pixels
 *  laden in een vakje van 400. */
function cardSrc(img: WooImage, want = 500) {
  const options: [number, string][] = [];
  for (const part of (img.srcset ?? "").split(",")) {
    const m = part.trim().match(/(\S+)\s+(\d+)w/);
    if (m) options.push([Number(m[2]), m[1]]);
  }
  options.sort((a, b) => a[0] - b[0]);
  const hit = options.find(([w]) => w >= want);
  return hit?.[1] ?? options.at(-1)?.[1] ?? img.src ?? "";
}

function toCents(v?: string) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function shape(p: WooProduct, rang: number): Product | null {
  const raw = p.images ?? [];
  if (!raw.length) return null;

  const sized = (p.attributes ?? []).find((a) => a.has_variations);
  let sizes: string[] = [];
  const maatIds: Record<string, number> = {};
  if (sized) {
    const all = (sized.terms ?? []).map((t) => t.name);
    const have = new Set(
      (p.variations ?? []).flatMap((v) => (v.attributes ?? []).map((a) => a.value))
    );
    const found = all.filter((s) => have.has(s));
    sizes = sortSizes(found.length ? found : all);
    for (const v of p.variations ?? []) {
      const w = v.attributes?.[0]?.value;
      if (w) maatIds[w.toLowerCase()] = v.id;
    }
  }

  /* De prijs die de klant echt betaalt.

     Bij een simpel artikel staat die gewoon in `price`. Bij een variabel
     artikel in de aanbieding niet: daar houdt `price` de oude prijs vast
     en staat de nieuwe in `sale_price`. Op deze winkel raakt dat 456 van
     de 856 artikelen, allemaal twintig procent te hoog. Iemand zag dan
     259,99 staan en rekende 207,99 af.

     Dus: de laagste van de twee is wat het kost, en de hoogste is wat
     doorgestreept hoort te staan. Zo klopt het bij beide soorten, en bij
     een artikel zonder korting verandert er niets. */
  const genoemd = toCents(p.prices?.price);
  const aanbieding = p.prices?.sale_price ? toCents(p.prices.sale_price) : 0;
  const price = aanbieding > 0 && aanbieding < genoemd ? aanbieding : genoemd;
  const regular = Math.max(toCents(p.prices?.regular_price), genoemd, price);

  return {
    id: p.id,
    rang,
    slug: p.slug,
    name: p.name,
    brand: p.brands?.[0]?.name ?? "",
    cats: (p.categories ?? []).map((c) => c.slug),
    catNames: (p.categories ?? []).map((c) => c.name),
    price,
    regular,
    images: raw.slice(0, 8).map((im) => ({
      s: im.src ?? "",
      c: cardSrc(im),
    })),
    sizes,
    maatIds,
    sizeKind: sized?.name ?? "",
    inStock: p.is_in_stock !== false,
    lowStock: typeof p.low_stock_remaining === "number" ? p.low_stock_remaining : null,
    desc: strip(p.short_description),
  };
}

/* -------------------------------------------------------------- ophalen */

async function grab(page: number): Promise<{ rijen: WooProduct[]; paginas: number }> {
  const url = `${BASE}/products?per_page=${PER_PAGE}&page=${page}&_fields=${FIELDS}`;
  const res = await fetch(url, {
    next: { revalidate: TTL, tags: ["catalogus"] },
    headers: { accept: "application/json" },
  });
  if (!res.ok) throw new Error(`Store API gaf ${res.status} op pagina ${page}`);
  const json = await res.json();
  /* WooCommerce zegt in de kop hoeveel pagina's er zijn. Daarmee hoeven
     we niet te gokken en groeit dit vanzelf mee met de winkel. */
  const gemeld = Number(res.headers.get("x-wp-totalpages") ?? 0);
  return {
    rijen: Array.isArray(json) ? json : [],
    paginas: Number.isFinite(gemeld) && gemeld > 0 ? gemeld : 1,
  };
}

function build(list: Product[]) {
  const brandCount = new Map<string, number>();
  const catCount = new Map<string, number>();
  const catLabel = new Map<string, string>();

  for (const p of list) {
    if (p.brand) brandCount.set(p.brand, (brandCount.get(p.brand) ?? 0) + 1);
    p.cats.forEach((slug, i) => {
      catCount.set(slug, (catCount.get(slug) ?? 0) + 1);
      catLabel.set(slug, p.catNames[i]);
    });
  }

  const prices = list.map((p) => p.price).filter(Boolean);
  // Drempels meebewegen met de omvang. Bij een kleine terugvalset haalt
  // anders geen enkel merk of categorie de grens en staat de navigatie leeg.
  const groot = list.length > 120;
  const minMerk = groot ? 2 : 1;
  const minCat = groot ? 5 : 1;
  const facets: Facets = {
    brands: [...brandCount.entries()]
      .filter(([, n]) => n >= minMerk)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
    cats: [...catCount.entries()]
      .filter(([, n]) => n >= minCat)
      .map(([slug, count]) => ({ slug, name: catLabel.get(slug) ?? slug, count }))
      .sort((a, b) => b.count - a.count),
    priceMin: prices.length ? Math.min(...prices) : 0,
    priceMax: prices.length ? Math.max(...prices) : 0,
  };

  return { products: list, facets };
}

/** Eén keer per render-pass, daarna uit de cache van Next. */
export const getCatalog = cache(async () => {
  try {
    /* Eerst één pagina, want die vertelt hoeveel er zijn. Daarna de rest
       in één keer. */
    const eerste = await grab(1);
    const hoeveel = Math.min(eerste.paginas, MAX_PAGINAS);
    /* Eén keer opnieuw proberen per pagina. Een hapering onderweg mag
       geen producten laten verdwijnen: een pagina die stilletjes leeg
       terugkomt haalt er zo zesenvijftig artikelen uit zonder dat iemand
       het merkt. Lukt het na de tweede poging nog niet, dan zegt hij dat
       in het log in plaats van te zwijgen. */
    const metHerkansing = async (n: number): Promise<WooProduct[]> => {
      for (let poging = 1; poging <= 2; poging++) {
        try {
          return (await grab(n)).rijen;
        } catch (e) {
          if (poging === 2) {
            console.warn(`[catalogus] pagina ${n} kwam niet binnen, artikelen ontbreken:`, e);
            return [];
          }
          await new Promise((r) => setTimeout(r, 400));
        }
      }
      return [];
    };
    const rest = await Promise.all(
      Array.from({ length: Math.max(0, hoeveel - 1) }, (_, i) => metHerkansing(i + 2))
    );

    const seen = new Map<number, Product>();
    for (const page of [eerste.rijen, ...rest]) {
      for (const raw of page) {
        if (seen.has(raw.id)) continue;
        const p = shape(raw, seen.size);
        if (p) seen.set(p.id, p);
      }
    }
    if (eerste.paginas > MAX_PAGINAS) {
      console.warn(
        `[catalogus] WooCommerce meldt ${eerste.paginas} pagina's, we halen er ${MAX_PAGINAS}. Verhoog MAX_PAGINAS.`
      );
    }

    if (seen.size < 20) throw new Error("te weinig producten terug van de Store API");

    /* Niet opnieuw sorteren. De Store API geeft de artikelen in dezelfde
       volgorde als de winkel zelf, nieuwste voorop, en dat is wat de
       bezoeker op de oude site ook ziet. Zette ik hier uitverkochte
       artikelen achteraan, dan loopt de nieuwe site meteen uit de pas met
       de oude. */
    return build([...seen.values()]);
  } catch (err) {
    // De winkel is even niet bereikbaar. De preview draait door op een
    // handvol artikelen, zodat er nooit een lege pagina staat.
    console.error("[catalogus] terugval op noodset:", err);
    return build(SPARE.map((r, i) => unpack(r, i)));
  }
});

/* -------------------------------------------------------------- noodset */

type Spare = [number, string, string, string, string, number, number, string[], string[], string];

const SPARE: Spare[] = [
  [35653, "brunello-cucinelli-slim-fit-jeans-grey", "Brunello Cucinelli Slim Fit Jeans Grey", "Brunello Cucinelli", "broeken", 8999, 8999, ["2026/10/IMG_8237-Photoroom.png", "2026/10/IMG_8238-Photoroom.png"], ["44", "46", "48", "50", "52", "54"], "Broekmaat"],
  [35487, "canada-goose-lightweight-killarney-jacket-black", "Canada Goose Lightweight Killarney Jacket Black", "Canada Goose", "jassen", 14999, 14999, ["2026/10/IMG_8318-Photoroom.png", "2026/10/IMG_8319-Photoroom.png"], ["S", "M", "L", "XL", "XXL"], "Maat"],
  [29845, "dior-technical-zwembroek-grey", "Dior Technical Zwembroek Grey", "Dior", "broeken", 3999, 5999, ["2026/05/P81-Dior-Technical-Zwembroek-Grey.jpeg", "2026/05/P81-Dior-Technical-Zwembroek-Grey-1.jpeg"], ["S", "M", "L", "XL", "XXL"], "Maat"],
  [30224, "essentials-fear-of-god-textured-nylon-hooded-jacket-black", "Essentials Fear Of God Textured Nylon Hooded Jacket Black", "Fear Of God", "jassen", 12999, 12999, ["2026/06/IMG_1153-2-scaled.jpg", "2026/06/IMG_1145-1-scaled.jpg"], ["S", "M", "L", "XL", "XXL", "3XL"], "Maat"],
  [35273, "loro-piana-clearwater-quilted-storm-system-shell-hooded-down-jacket-beige", "Loro Piana Clearwater Quilted Storm System Shell Hooded Down Jacket Beige", "Loro Piana", "jassen", 26999, 26999, ["2026/10/d2054c60-2d51-4430-aa8d-537fad66cd69-scaled.jpg", "2026/10/e2608bfe-8ed0-41d1-aab6-35abb5369446-scaled.jpg"], ["S", "M", "L", "XL", "XXL"], "Maat"],
  [33408, "louis-vuitton-vanity-chain-pouch-bag", "Louis Vuitton Vanity Chain Pouch Bag", "Louis Vuitton", "dames", 11199, 13999, ["2026/08/IMG_5398.png", "2026/08/IMG_5399.jpg"], ["XS", "S", "M", "L", "XL", "XXL"], "Maat"],
];

function unpack(r: Spare, rang: number): Product {
  const [id, slug, name, brand, cat, price, regular, imgs, sizes, sizeKind] = r;
  const full = (path: string) => `${MEDIA_HOST}/wp-content/uploads/${path}`;
  return {
    id,
    rang,
    slug,
    name,
    brand,
    lowStock: null,
    cats: [cat, "heren"],
    catNames: [cat[0].toUpperCase() + cat.slice(1), "Heren"],
    price,
    regular,
    images: imgs.map((p) => ({ s: full(p), c: full(p) })),
    sizes,
    maatIds: {},
    sizeKind,
    inStock: true,
    desc: "",
  };
}

/* ====================================================== voorraad per maat

   De catalogus zegt alleen of een artikel nog ergens te krijgen is, niet
   in welke maat. Dat laatste staat op de varianten, en die staan niet in
   de productlijst: `variations` geeft alleen hun id's.

   Ze zijn wel los op te vragen, en in één keer tegelijk. Dat is dus één
   extra verzoek per productpagina, niet één per maat. De productpagina is
   vooraf gebouwd en ververst elk uur, dus die ene call valt in het niet.

   Lukt het niet, dan komt er een lege uitslag terug en toont de pagina
   alle maten als beschikbaar. Dat is de veilige kant: liever een maat
   aanbieden die net weg is dan een maat verbergen die er nog ligt. */

export type MaatInfo = { id: number; opVoorraad: boolean };
/** Op de maat in kleine letters. */
export type MaatVoorraad = Record<string, MaatInfo>;

export async function maatVoorraad(slug: string): Promise<MaatVoorraad> {
  try {
    const res = await fetch(
      `${BASE}/products?slug=${encodeURIComponent(slug)}&_fields=id,variations`,
      { next: { revalidate: TTL, tags: ["catalogus"] }, headers: { accept: "application/json" } }
    );
    if (!res.ok) return {};
    const lijst = (await res.json()) as
      | { variations?: { id: number; attributes?: { value?: string }[] }[] }[]
      | null;
    const varianten = Array.isArray(lijst) ? (lijst[0]?.variations ?? []) : [];
    if (!varianten.length) return {};

    /* De waarde op een variant is de slug van de maatterm ("xxl"), de
       knoppen tonen de naam ("XXL"). Kleinletters aan beide kanten, dan
       sluiten ze op elkaar aan. */
    const maatVan = new Map<number, string>();
    for (const v of varianten) {
      const w = v.attributes?.[0]?.value;
      if (w) maatVan.set(v.id, w.toLowerCase());
    }
    const ids = [...maatVan.keys()];
    if (!ids.length) return {};

    const vr = await fetch(
      `${BASE}/products?include=${ids.join(",")}&type=variation&per_page=100&_fields=id,is_in_stock`,
      { next: { revalidate: TTL, tags: ["catalogus"] }, headers: { accept: "application/json" } }
    );
    if (!vr.ok) return {};
    const rijen = (await vr.json()) as { id: number; is_in_stock?: boolean }[] | null;
    if (!Array.isArray(rijen) || !rijen.length) return {};

    /* De variant-id gaat mee, niet alleen of hij er ligt. WooCommerce
       heeft die id nodig om het juiste artikel in zijn eigen winkelwagen
       te leggen; een maat als tekst is daar niet genoeg. */
    const uit: MaatVoorraad = {};
    for (const r of rijen) {
      const maat = maatVan.get(r.id);
      if (maat) uit[maat] = { id: r.id, opVoorraad: r.is_in_stock !== false };
    }
    return uit;
  } catch (e) {
    console.warn("[voorraad] maten niet opgehaald voor", slug, e);
    return {};
  }
}
