import { wpUrl } from "./wp";
import { hooiberg, zoekWoorden } from "./format";
import contentRaw from "@/data/content.json";
import { getCatalog, type Facets, type Img, type Product } from "./woo";

export type { Product, Img, Facets };
export { getCatalog };

export type Usp = { icoon: string; titel: string; tekst: string };
/** Een ingang naar een categorie. Staat er geen `img` bij, dan zoekt de
 *  server er zelf een bij: eerst het categoriebeeld uit WooCommerce, anders
 *  de beste foto van een artikel dat er nu ligt. Zo hoort het beeld altijd
 *  bij het label, ook als iemand later de voorraad omgooit. */
export type Tegelje = { slug: string; label: string; img?: string };

const contentRuw = contentRaw as {
  shop: {
    name: string;
    tagline: string;
    domain: string;
    rating: number;
    ratingLabel: string;
    customers: string;
    email: string;
    freeShipping: number;
    currency: string;
  };
  socials: { tiktok: string; instagram: string; snapchat: string };
  secties: Record<string, { eyebrow: string; kop: string; lead?: string }>;
  tiktok: { handle: string; url: string };
  over: {
    kop: { dun: string; vet: string };
    lead: string;
    tekst: string;
    slot: string;
    foto: string;
  };
  usps: Usp[];
  kwaliteit: Usp[];
  stappen: Usp[];
  marquee: { icoon: string; tekst: string }[];
  payments: string[];
  hero: { img: string; eyebrow: string; titel: string; sub: string; cta: string; href: string }[];
  cirkels: Tegelje[];
  banners: Tegelje[];
  reviews: { name: string; title: string; body: string; verified: boolean }[];
  lifestyle: string[];
};

/* De vaste inhoud draagt volledige adressen van foto's, ooit ingevoerd
   toen WordPress nog op het hoofddomein stond. Na de verhuizing bestaan
   die daar niet meer, dus zetten we ze hier om naar de host waar
   WordPress echt draait. */
function hostOm<T>(waarde: T): T {
  if (typeof waarde === "string") return wpUrl(waarde) as T;
  if (Array.isArray(waarde)) return waarde.map(hostOm) as T;
  if (waarde && typeof waarde === "object") {
    const uit: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(waarde)) uit[k] = hostOm(v);
    return uit as T;
  }
  return waarde;
}

/* ------------------------------------------------------------ opzoeken */

export async function getProduct(slug: string) {
  const { products } = await getCatalog();
  return products.find((p) => p.slug === slug) ?? null;
}

/** Categorieën die eerder een etiket zijn dan een afdeling. Die horen niet
 *  in de navigatie thuis, maar wel als filter. */
const LABEL_CATS = new Set(["nieuw", "bestsellers", "sale", "kleding", "accessories"]);

export async function navCats(limit = 10) {
  const { facets } = await getCatalog();
  return facets.cats.filter((c) => !LABEL_CATS.has(c.slug)).slice(0, limit);
}

export async function pickBrands(n = 24) {
  const { facets } = await getCatalog();
  return facets.brands.slice(0, n);
}

export async function catName(slug: string) {
  const { facets } = await getCatalog();
  return facets.cats.find((c) => c.slug === slug)?.name ?? slug;
}

/** Alle maten die in de catalogus voorkomen, gesplitst in kleding en
 *  schoenen omdat een 42 iets heel anders betekent dan een L. */
export async function sizeGroups() {
  const { products } = await getCatalog();
  const kleding = new Set<string>();
  const schoenen = new Set<string>();
  for (const p of products) {
    /* Alleen maten die ergens nog op voorraad liggen: een filter dat
       nul resultaten geeft is geen filter. */
    if (!p.matenOpVoorraad.length) continue;
    const bucket = p.sizeKind === "Schoenmaat" ? schoenen : kleding;
    p.matenOpVoorraad.forEach((s) => bucket.add(s));
  }
  const ORDER = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "XXXL", "3XL", "4XL"];
  const byOrder = (a: string, b: string) => {
    const ia = ORDER.indexOf(a.toUpperCase());
    const ib = ORDER.indexOf(b.toUpperCase());
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return a.localeCompare(b, "nl", { numeric: true });
  };
  return {
    kleding: [...kleding].sort(byOrder).slice(0, 18),
    schoenen: [...schoenen].sort((a, b) => Number(a) - Number(b)).slice(0, 20),
  };
}

/* -------------------------------------------------------------- filteren */

export type Query = {
  cat?: string;
  brand?: string[];
  size?: string[];
  min?: number;
  max?: number;
  sort?: string;
  q?: string;
  /** Productslugs die in de gewone volgorde vooraan moeten staan, uit het
   *  beheerpaneel. In deze volgorde, de rest erachter. */
  vooraan?: string[];
};

/* ------------------------------------------------------------- zoeken

   Zoeken ging op de hele zin tegelijk: "hermes black" moest letterlijk
   zo in de naam staan, en dat doet het nergens. Je moest dus de volledige
   productnaam intypen voordat je iets zag, en dat weet niemand uit zijn
   hoofd. Nu wordt de zoekterm in losse woorden geknipt en moet elk woord
   ergens voorkomen: in het merk, in de naam of in een categorie. "hermes
   black" vindt zo elke zwarte Hermes, "gucci bag" elke Gucci-tas.

   `plat` haalt eerst de scherpte eruit. Accenten, zodat "hermes" ook
   "Hermès" vindt en "celadon" ook "Céladon". Losse leestekens, zodat
   "t-shirt" en "t shirt" hetzelfde doen. En de HTML-resten die uit
   WooCommerce meekomen, want zonder dat blijft er uit "Slippers &amp;
   Sandalen" een los woordje "amp" over waar niemand ooit op zoekt. */
export function apply(all: Product[], q: Query) {
  let list = all;

  if (q.cat) list = list.filter((p) => p.cats.includes(q.cat!));
  if (q.brand?.length) {
    const set = new Set(q.brand);
    list = list.filter((p) => set.has(p.brand));
  }
  if (q.size?.length) {
    const set = new Set(q.size);
    /* Wie op maat M filtert wil artikelen waar M nu te krijgen is. */
    list = list.filter((p) => p.matenOpVoorraad.some((s) => set.has(s)));
  }
  if (q.min != null) list = list.filter((p) => p.price >= q.min!);
  if (q.max != null) list = list.filter((p) => p.price <= q.max!);
  if (q.q) {
    const woorden = zoekWoorden(q.q);
    if (woorden.length) {
      list = list.filter((p) => {
        const hooi = hooiberg(p.brand, p.name, p.catNames.join(" "));
        return woorden.every((w) => hooi.includes(w));
      });
    }
  }

  const sorted = [...list];
  switch (q.sort) {
    case "nieuw":
      sorted.sort((a, b) => b.id - a.id);
      break;
    case "prijs-op":
      sorted.sort((a, b) => a.price - b.price);
      break;
    case "prijs-af":
      sorted.sort((a, b) => b.price - a.price);
      break;
    case "korting":
      sorted.sort(
        (a, b) =>
          (b.regular - b.price) / (b.regular || 1) - (a.regular - a.price) / (a.regular || 1)
      );
      break;
    case "naam":
      sorted.sort((a, b) => a.name.localeCompare(b.name, "nl"));
      break;
    case "voorraad":
      /* Stond vroeger apart in het keuzemenu. Hieronder gaat uitverkocht
         sowieso naar achteren, dus dit is nu hetzelfde als de gewone
         volgorde. Blijft staan voor wie nog een oude link heeft. */
      sorted.sort((a, b) => a.rang - b.rang);
      break;
    default:
      /* De volgorde van de winkel zelf: zoals WooCommerce hem geeft en
         zoals de oude site hem toont. */
      sorted.sort((a, b) => a.rang - b.rang);

      /* En daar bovenop de eigen volgorde uit het beheerpaneel. Alleen
         bij de gewone volgorde: kiest de bezoeker zelf op prijs of op
         nieuwste, dan is dat wat hij wil zien en niet wat wij vooraan
         hadden gezet. */
      if (q.vooraan?.length) {
        const plek = new Map(q.vooraan.map((slug, i) => [slug, i]));
        sorted.sort((a, b) => {
          const pa = plek.get(a.slug);
          const pb = plek.get(b.slug);
          if (pa !== undefined && pb !== undefined) return pa - pb;
          if (pa !== undefined) return -1;
          if (pb !== undefined) return 1;
          return 0;
        });
      }
  }

  /* En wat uitverkocht is gaat altijd naar achteren, bij elke volgorde.
     Een rij die opent met drie keer UITVERKOCHT ziet eruit als een lege
     winkel; wat te koop is hoort bovenaan te staan.

     Dit sorteren is stabiel, dus binnen "wel te koop" en binnen
     "uitverkocht" blijft de volgorde van hierboven precies staan: de
     volgorde van de winkel, of op prijs, of wat de bezoeker koos. Ook
     een artikel dat in het beheerpaneel vooraan is gezet zakt weg zodra
     het uitverkocht is; vooraan zetten is bedoeld om iets te verkopen. */
  sorted.sort((a, b) => Number(b.inStock) - Number(a.inStock));

  return sorted;
}

export async function filter(q: Query) {
  const { products } = await getCatalog();
  return apply(products, q);
}

/** Merken die binnen de huidige selectie nog iets opleveren, zodat je niet
 *  op een leeg resultaat uitkomt. */
export function brandsIn(list: Product[]) {
  const c = new Map<string, number>();
  for (const p of list) if (p.brand) c.set(p.brand, (c.get(p.brand) ?? 0) + 1);
  return [...c.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export function relatedTo(all: Product[], p: Product, n = 8) {
  const sameBrand = all.filter((x) => x.brand === p.brand && x.id !== p.id);
  const sameCat = all.filter(
    (x) => x.id !== p.id && x.brand !== p.brand && x.cats.some((c) => p.cats.includes(c))
  );
  return [...sameBrand, ...sameCat].slice(0, n);
}

/* ------------------------------------------------------------ kaartdata */

/** Alleen de velden die een kaart nodig heeft. Scheelt flink wat data op weg
 *  naar de browser, want een volledig product sleept acht foto's mee. */
export type CardData = Pick<
  Product,
  | "id"
  | "slug"
  | "name"
  | "brand"
  | "price"
  | "regular"
  | "images"
  | "sizes"
  | "maatIds"
  | "inStock"
  | "cats"
  | "kleuren"
> & {
  /** Hoeveel kleuren de groep in totaal telt. `kleuren` is afgekapt voor
   *  onderweg; hiermee weet de kaart of er nog een "+2" bij hoort. */
  kleurenTotaal: number;
};

const KLEUREN_OP_KAART = 6;

function kortKleuren(p: Product) {
  if (p.kleuren.length <= KLEUREN_OP_KAART) return p.kleuren;
  const eigen = p.kleuren.find((k) => k.slug === p.slug);
  if (!eigen) return p.kleuren.slice(0, KLEUREN_OP_KAART);
  return [eigen, ...p.kleuren.filter((k) => k.slug !== p.slug).slice(0, KLEUREN_OP_KAART - 1)];
}

export function toCard(p: Product): CardData {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    brand: p.brand,
    price: p.price,
    regular: p.regular,
    images: p.images.slice(0, 2),
    /* Op een kaart staan alleen de maten die je echt kunt bestellen.
       De productpagina haalt zijn eigen, volledige lijst op, zodat een
       maat die op is daar wel staat met "Mail mij" eronder. */
    sizes: p.matenOpVoorraad.slice(0, 8),
    maatIds: p.maatIds,
    inStock: p.inStock,
    cats: p.cats,
    /* De kleurstippen, hoogstens zes om de pagina niet te laten zwellen.
       Eén regel telt: de eigen kleur gaat altijd mee, want dat is de stip
       met de ring eromheen. Bij een grote groep schuift die vooraan; de
       winkel zelf kapt daar gewoon af en laat je dan in het ongewisse
       welke kleur je nu bekijkt. */
    kleuren: kortKleuren(p),
    kleurenTotaal: p.kleuren.length,
  };
}

/* ======================================================= beeld bij navigatie
   De header, de ronde tegels en de collectiebanner hebben allemaal een echt
   beeld nodig. WooCommerce levert dat maar bij een handvol categorieen, dus
   de rest komt uit de voorraad zelf. */

import { bannerBeeld, besteFoto, getCatImages, rondeTegels, type Tegel } from "./cats";
import { catBeeld, merkBeeld } from "./beeld";

export type { Tegel };

/** Zes ingangen voor het headerpaneel. Vaste reeks, want dit is de route die
 *  het meeste oplevert, en niet simpelweg de zes grootste categorieen. */
const MENU = ["heren", "dames", "jassen", "truien", "sneakers", "tassen"];

export async function menuTegels(): Promise<Tegel[]> {
  const [{ products, facets }, beelden] = await Promise.all([getCatalog(), getCatImages()]);
  const uit: Tegel[] = [];
  for (const slug of MENU) {
    const cat = facets.cats.find((c) => c.slug === slug);
    if (!cat) continue;
    const img = catBeeld(slug) || beelden.get(slug) || besteFoto(products, slug);
    if (img) uit.push({ slug, name: cat.name, count: cat.count, img });
  }
  return uit;
}

/** Welke navigatie-ingangen bestaan echt, en wat is hun beeld.
 *
 *  Het menu is met de hand opgeschreven naar het voorbeeld van de winkel,
 *  maar de voorraad bepaalt. Staat een categorie leeg of bestaat hij niet
 *  meer, dan valt hij hier uit en verschijnt hij niet in het paneel. */
export async function navData(slugs: string[]): Promise<{
  bestaat: Record<string, string>;
  /** Het beeld om te tonen: het vaste beeld als dat er is, anders afgeleid. */
  beeld: Record<string, string>;
  /** Altijd de uit de voorraad afgeleide foto. Nodig voor de brede
   *  afdelingstegel: die is 25:8, en daar wordt een staand 4:5-beeld een
   *  reepje stof. */
  afgeleid: Record<string, string>;
  merken: { name: string; img: string }[];
}> {
  const [{ products }, beelden, merkLijst] = await Promise.all([
    getCatalog(),
    getCatImages(),
    merkTegels(14),
  ]);

  /* Bewust niet via facets.cats geteld. Die lijst laat alles onder vijf
     artikelen vallen, wat klopt voor een filterbalk maar niet voor een menu:
     een afdeling met drie horloges moet gewoon bereikbaar blijven. Hier telt
     dus elk artikel mee. */
  const aantal = new Map<string, number>();
  const naam = new Map<string, string>();
  for (const p of products) {
    p.cats.forEach((slug, i) => {
      aantal.set(slug, (aantal.get(slug) ?? 0) + 1);
      if (!naam.has(slug)) naam.set(slug, p.catNames[i] ?? slug);
    });
  }

  const bestaat: Record<string, string> = {};
  const beeld: Record<string, string> = {};
  const afgeleid: Record<string, string> = {};
  /* Bijhouden welke foto al ergens staat, zodat twee categorieen die
     hetzelfde topartikel delen niet met hetzelfde beeld naast elkaar
     komen te staan. */
  const gebruikt = new Set<string>();
  for (const slug of slugs) {
    if (!aantal.get(slug)) continue;
    bestaat[slug] = naam.get(slug) ?? slug;
    const uitVoorraad = beelden.get(slug) || besteFoto(products, slug, 2, gebruikt);
    if (uitVoorraad) {
      afgeleid[slug] = uitVoorraad;
      gebruikt.add(uitVoorraad);
    }
    const img = catBeeld(slug) || uitVoorraad;
    if (img) beeld[slug] = img;
  }
  return { bestaat, beeld, afgeleid, merken: merkLijst.filter((m) => m.img) };
}

/** Merken met een beeld erbij. Zonder aantallen, dat leest mager bij een
 *  merk met drie artikelen terwijl het assortiment prima is. */
export async function merkTegels(n = 32): Promise<{ name: string; img: string }[]> {
  const { products, facets } = await getCatalog();
  return facets.brands.slice(0, n).map((b) => {
    const vast = merkBeeld(b.name);
    if (vast) return { name: b.name, img: vast };
    const beste =
      products.find((p) => p.brand === b.name && p.inStock && p.images.length >= 3) ??
      products.find((p) => p.brand === b.name && p.inStock) ??
      products.find((p) => p.brand === b.name);
    return { name: b.name, img: beste?.images[0]?.s ?? "" };
  });
}

export async function rondeCats(): Promise<Tegel[]> {
  const [{ products, facets }, beelden] = await Promise.all([getCatalog(), getCatImages()]);
  return rondeTegels(products, facets.cats, beelden);
}

export async function bannerVoor(slug: string): Promise<string> {
  const [{ products }, beelden] = await Promise.all([getCatalog(), getCatImages()]);
  const in_cat = slug ? products.filter((p) => p.cats.includes(slug)) : products;
  return bannerBeeld(products, slug, beelden, in_cat);
}

export const content = hostOm(contentRuw);
