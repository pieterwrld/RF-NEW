import "server-only";
import { STORE_API, WP, wpUrl } from "./wp";
import { leesbaar } from "./tekst";
import type { Kleur } from "./kleuren";
import { leesKleurgroepen } from "./kleuren";
import { leesVoorraadIds } from "./voorraad";
import { maatSleutel } from "./maat";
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

const BASE = STORE_API;
const MEDIA_HOST = WP;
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

export { maatSleutel };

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
  /** De maten die je nu echt kunt bestellen. Een maat die op is staat
   *  hier niet tussen, maar wel in `sizes`: op de productpagina blijft
   *  hij staan met "Mail mij" eronder, en op een kaart in de collectie
   *  laten we hem weg. */
  matenOpVoorraad: string[];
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
  /** Hetzelfde model in andere kleuren, zoals vastgelegd in de plugin
   *  Kleurgroepen in WooCommerce. De eigen kleur staat er ook in, zodat
   *  de kaart en de productpagina weten welke stip aan staat. Leeg als
   *  dit artikel geen kleurgroep heeft, of als de lijst niet binnenkwam.
   *  Alleen zusjes die echt in de catalogus staan: een stip mag nooit
   *  naar een pagina wijzen die er niet is. */
  kleuren: Kleur[];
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
/* Elke foto die uit WooCommerce komt draagt nog het adres van het
   hoofddomein, want zo staat WordPress ingesteld. Zodra dat domein van
   ons is, zou elke foto als omweg via onze server gaan. Dat werkt wel
   (we vangen /wp-content op) maar het is traag en het kost bandbreedte,
   dus we zetten ze meteen om naar de host waar WordPress echt draait. */
function cardSrc(img: WooImage, want = 500) {
  const options: [number, string][] = [];
  for (const part of (img.srcset ?? "").split(",")) {
    const m = part.trim().match(/(\S+)\s+(\d+)w/);
    if (m) options.push([Number(m[2]), m[1]]);
  }
  options.sort((a, b) => a[0] - b[0]);
  const hit = options.find(([w]) => w >= want);
  return wpUrl(hit?.[1] ?? options.at(-1)?.[1] ?? img.src ?? "");
}

function toCents(v?: string) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function shape(p: WooProduct, rang: number, voorraad: Set<number> | null): Product | null {
  const raw = p.images ?? [];
  if (!raw.length) return null;

  /* Heeft dit artikel maten, en zo ja welke?

     Niet te vertrouwen op de vlag `has_variations` van een attribuut
     alleen. Die staat op deze winkel bij vierennegentig artikelen aan
     terwijl er geen enkele variant bij hoort: accessoires die ooit als
     maatartikel zijn aangemaakt en later gewoon simpel zijn geworden,
     met het oude attribuut er nog aan. WooCommerce noemt ze zelf
     `type: "simple"` en `has_options: false`, en verkoopt ze zonder
     maat.

     Wat er gebeurde als je dat wel vertrouwde: een Burberry-sjaal kreeg
     schoenmaat 36 tot 46 op de kaart. Koos je er een, dan ging er geen
     variantnummer mee naar WooCommerce, want dat bestaat niet, en dan
     weigerde die de hele winkelwagen met "Ontbrekende attributen voor
     variabel product". Daarna kon de klant niets meer afrekenen: de
     wagen liet zich niet opbouwen, en de kassa zei dat zijn winkelwagen
     verlopen was. Negenennegentig sjaals, mutsen, petten, zonnebrillen,
     tassen, armbanden en pasjeshouders waren zo onbestelbaar.

     Dus is de variantenlijst de baas, niet de vlag. Staat er geen
     variant, dan is het een artikel zonder maat en gaat het gewoon als
     zichzelf in de wagen. */
  const varianten = p.variations ?? [];
  const sized = varianten.length
    ? (p.attributes ?? []).find((a) => a.has_variations)
    : undefined;
  let sizes: string[] = [];
  const maatIds: Record<string, number> = {};
  if (sized) {
    for (const v of varianten) {
      const w = v.attributes?.[0]?.value;
      if (w) maatIds[maatSleutel(w)] = v.id;
    }
    /* Alleen maten waar echt een variant bij hoort. Een maat zonder
       variant is niet te bestellen, dus hoort hij er niet te staan;
       dat raakt op deze winkel nog honderdvijftien losse maten. */
    const all = (sized.terms ?? []).map((t) => t.name);
    sizes = sortSizes(all.filter((m) => maatIds[maatSleutel(m)] !== undefined));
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
    name: leesbaar(p.name),
    brand: leesbaar(p.brands?.[0]?.name ?? ""),
    cats: (p.categories ?? []).map((c) => c.slug),
    catNames: (p.categories ?? []).map((c) => leesbaar(c.name)),
    price,
    regular,
    images: raw.slice(0, 8).map((im) => ({
      s: wpUrl(im.src ?? ""),
      c: cardSrc(im),
    })),
    sizes,
    /* Weten we welke varianten op voorraad liggen, dan houden we alleen
       die maten over. Weten we het niet, bijvoorbeeld omdat die lijst
       niet binnenkwam, dan tonen we ze allemaal: liever een maat te veel
       dan een artikel dat leeg lijkt. */
    matenOpVoorraad: voorraad
      ? sizes.filter((m) => voorraad.has(maatIds[maatSleutel(m)]))
      : sizes,
    maatIds,
    sizeKind: sized?.name ?? "",
    inStock: p.is_in_stock !== false,
    lowStock: typeof p.low_stock_remaining === "number" ? p.low_stock_remaining : null,
    desc: strip(p.short_description),
    /* Wordt in getCatalog gevuld: daar is pas bekend welke zusjes echt
       in de catalogus staan. */
    kleuren: [],
  };
}

/* ======================================================= voorraad per maat

   Welke maten er nog liggen komt uit lib/voorraad.ts: een lijst met de
   nummers van alle varianten die op voorraad zijn, bewaard in Vercel Blob
   en bijgewerkt door /api/voorraad. Hier lezen we hem alleen.

   Dat is met opzet zo. Die lijst rechtstreeks bij WooCommerce ophalen kost
   ongeveer een halve minuut, en samen met de catalogus (vierenveertig
   seconden) komt dat ruim boven de minuut die Vercel een pagina geeft om
   te bouwen. De hele winkel weigerde daardoor te bouwen.

   Komt er niets terug, dan tonen we alle maten. */

/* -------------------------------------------------------------- ophalen */

async function grab(
  page: number,
  perPagina: number = PER_PAGE
): Promise<{ rijen: WooProduct[]; paginas: number; totaal: number }> {
  /* Nieuwste eerst, uitgesproken. WooCommerce geeft vandaag precies
     dezelfde rij terug zonder deze twee woorden (ik heb alle 857 artikelen
     vergeleken: 857 van 857 op dezelfde plek), maar dat hangt aan de
     instelling "standaard sortering" in WooCommerce. Door het hier te
     vragen blijft de winkel op nieuwste eerst staan, ook als iemand die
     instelling ooit omzet. */
  const url =
    `${BASE}/products?per_page=${perPagina}&page=${page}` +
    `&orderby=date&order=desc&_fields=${FIELDS}`;

  /* Hostinger knijpt af zodra er te veel verzoeken tegelijk binnenkomen.
     Soms antwoordt hij dan met 503 of 429, soms blijft PHP zo lang hangen
     dat de proxy er een 504 of 502 van maakt. Dat is geen storing maar een
     "niet zo snel": even wachten en het lukt wel. Tijdens een bouw gebeurt
     dat echt, want dan komen de catalogus, de sitemap en de productpagina's
     vlak na elkaar langs.

     Een bouw is er nog op omgevallen met "Store API gaf 504 op pagina 1",
     omdat alleen 503 en 429 een herkansing kregen. Nu alles vanaf 500, plus
     429. Drie pogingen met oplopende pauze; zegt de server zelf hoelang we
     moeten wachten, dan houden we dat aan. */
  const nogmaals = (status: number) => status >= 500 || status === 429;
  /* Een 429 is iets anders dan een storing: WooCommerce telt verzoeken per
     tien seconden en zegt "wacht even". Acht seconden wachten en nog twee
     keer proberen was te kort — een bouw is er op omgevallen met "Store API
     gaf 429 op pagina 1", en dan stopt de hele uitrol. Bij een 429 wachten
     we daarom minstens tien seconden, het hele venster uit, en proberen we
     het vaker. Dat kost in het ergste geval een halve minuut; een mislukte
     bouw kost een uitrol. */
  const POGINGEN_HIER = 6;
  let res: Response | null = null;
  for (let poging = 1; poging <= POGINGEN_HIER; poging++) {
    res = await fetch(url, {
      next: { revalidate: TTL, tags: ["catalogus"] },
      headers: { accept: "application/json" },
    });
    if (!nogmaals(res.status)) break;
    if (poging === POGINGEN_HIER) break;
    const zegt = Number(res.headers.get("retry-after"));
    const gezegd = Number.isFinite(zegt) && zegt > 0 ? zegt * 1000 : 0;
    const wacht =
      res.status === 429
        ? Math.max(gezegd, 10_000)
        : gezegd
          ? Math.min(gezegd, 8000)
          : poging * 1500;
    console.warn(
      `[catalogus] pagina ${page} gaf ${res.status}, ${Math.round(wacht / 1000)}s wachten (poging ${poging} van ${POGINGEN_HIER})`
    );
    await new Promise((r) => setTimeout(r, wacht));
  }
  if (!res) throw new Error(`geen antwoord op pagina ${page}`);
  if (!res.ok) throw new Error(`Store API gaf ${res.status} op pagina ${page}`);

  /* Eerst als tekst lezen en dan pas ontleden. Zo kunnen we het verschil
     zien tussen "WooCommerce stuurde onzin" en "de verbinding is
     halverwege afgebroken". Dat tweede gebeurt echt: zo'n pagina is bijna
     een megabyte, en bij een bouw waarin er acht tegelijk binnenkomen
     kwam er een op een derde van de lengte afgekapt binnen. De melding
     was dan "Bad control character", wat nergens naar verwijst. */
  const tekst = await res.text();
  let json: unknown;
  try {
    json = JSON.parse(tekst);
  } catch {
    const lengte = Number(res.headers.get("content-length") ?? 0);
    const afgekapt = lengte > 0 && tekst.length < lengte;
    throw new Error(
      `pagina ${page} kwam onleesbaar binnen (${tekst.length} tekens${
        afgekapt ? ` van de ${lengte} aangekondigde` : ""
      })`
    );
  }

  /* WooCommerce zegt in de kop hoeveel pagina's er zijn. Daarmee hoeven
     we niet te gokken en groeit dit vanzelf mee met de winkel. */
  const gemeld = Number(res.headers.get("x-wp-totalpages") ?? 0);
  const totaal = Number(res.headers.get("x-wp-total") ?? 0);
  return {
    rijen: Array.isArray(json) ? (json as WooProduct[]) : [],
    paginas: Number.isFinite(gemeld) && gemeld > 0 ? gemeld : 1,
    totaal: Number.isFinite(totaal) && totaal > 0 ? totaal : 0,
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

/** Een catalogus met een gat erin. Apart herkenbaar, want hier mogen we
 *  niet terugvallen op de noodset. */
class Gat extends Error {}

/* De catalogus kort in het geheugen van de server houden.

   `cache()` hieronder dedupliceert binnen één pagina-opbouw, en de losse
   fetches hieronder komen uit de datacache van Next. Dat klonk genoeg,
   maar het was het niet. Negen pagina's uit die datacache zijn negen
   netwerkheen-en-weertjes, en de pauzes van 250 ms hieronder liepen ook
   af als er niets opgehaald hoefde te worden. Gemeten op de echte
   server: /collectie deed er 1,9 seconde over, elke keer opnieuw, en
   /api/zoek 2,1. Van die tijd was ruim een seconde puur wachten.

   Dus bewaart de functie zijn uitkomst hier, naast de datacache. Een
   tweede bezoeker op dezelfde server krijgt hem meteen.

   De prijs: een wijziging in WooCommerce kan een minuut later landen dan
   de tag-verversing zelf. Dat is te overzien, en de bezoeker merkt het
   verschil tussen 1,9 seconde en een tiende wel. */
let geheugen: { op: number; uit: ReturnType<typeof build> } | null = null;

/* Hoe lang die kopie goed blijft.

   Stond eerst op een minuut. Dat is te lang gebleken in het gebruik: de
   webhook uit WooCommerce komt bij één server binnen en gooit daar het
   geheugen weg, maar de andere servers weten van niets en houden hun
   kopie. Wie net een prijs had aangepast en ging kijken, kon dus de oude
   prijs te zien krijgen. Een halve minuut is nog altijd genoeg om een
   piek aan bezoekers op te vangen, en kort genoeg om niet te voelen als
   "hij doet het niet". Wie het meteen wil zien drukt op Verversen in het
   beheerpaneel; die knop gooit alles weg. */
const GEHEUGEN_MS = 30_000;

/** Weggooien wat we in het geheugen hebben. Voor /api/ververs, zodat een
 *  wijziging die net binnenkomt niet alsnog een minuut blijft hangen. */
export function vergeetCatalogus() {
  geheugen = null;
}

/** Wachten tot elke kopie die vóór nu is opgebouwd verlopen is.
 *
 *  Nodig na het wegschrijven van de voorraad- of kleurenlijst, en wel
 *  hierom. `vergeetCatalogus()` wist alleen het geheugen van de server
 *  die op dat moment aan het werk is. Een andere server kan een kopie
 *  hebben die een paar tellen eerder is opgebouwd, dus van vóór de
 *  nieuwe lijst. Zeggen we meteen daarna tegen Next dat de pagina's
 *  opnieuw mogen, dan kan zo'n server er een bouwen met de oude lijst
 *  erin, en die blijft dan een uur staan.
 *
 *  Dat is precies wat er gebeurde toen de kleurgroepen voor het eerst
 *  binnenkwamen: één productpagina werd veertien seconden te vroeg
 *  opgebouwd en stond daarna een uur zonder kleuren, terwijl de rest
 *  van de winkel ze wel had.
 *
 *  Een halve minuut wachten en het probleem bestaat niet meer: elke
 *  kopie van vóór het wegschrijven is dan verlopen. Dit gebeurt in een
 *  achtergrondklus die toch al minuten duurt, dus het kost niemand iets. */
export async function wachtOpVersGeheugen(): Promise<void> {
  await new Promise((r) => setTimeout(r, GEHEUGEN_MS + 2_000));
}

/** Eén keer per render-pass, daarna uit de cache van Next. */
export const getCatalog = cache(async () => {
  if (geheugen && Date.now() - geheugen.op < GEHEUGEN_MS) return geheugen.uit;
  try {
    /* Eerst één pagina, want die vertelt hoeveel er zijn en hoeveel
       artikelen de winkel in totaal heeft. */
    /* De bewaarde voorraadlijst ernaast ophalen, niet erachteraan. */
    const [eerste, voorraad, kleurgroepen] = await Promise.all([
      grab(1),
      leesVoorraadIds(),
      leesKleurgroepen(),
    ]);
    const hoeveel = Math.min(eerste.paginas, MAX_PAGINAS);

    /* Een pagina is bijna een megabyte. Haal je er acht tegelijk op, dan
       komt er onderweg wel eens een afgekapt binnen; dat is precies wat
       er gebeurde en het kostte stilletjes honderd artikelen. Daarom in
       groepjes van drie, en bij mislukking de pagina in twee helften van
       vijftig opnieuw proberen: kleinere antwoorden overleven het wel. */
    const metHerkansing = async (n: number): Promise<WooProduct[]> => {
      try {
        return (await grab(n)).rijen;
      } catch (eerst) {
        try {
          const helft = Math.ceil(PER_PAGE / 2);
          const a = await grab(n * 2 - 1, helft);
          const b = await grab(n * 2, helft);
          console.warn(`[catalogus] pagina ${n} in twee stukken opgehaald na:`, eerst);
          return [...a.rijen, ...b.rijen];
        } catch (tweede) {
          console.warn(`[catalogus] pagina ${n} kwam niet binnen, artikelen ontbreken:`, tweede);
          return [];
        }
      }
    };

    const rest: WooProduct[][] = [];
    const nummers = Array.from({ length: Math.max(0, hoeveel - 1) }, (_, i) => i + 2);
    const TEGELIJK = 2;
    for (let i = 0; i < nummers.length; i += TEGELIJK) {
      const voor = Date.now();
      const groep = await Promise.all(nummers.slice(i, i + TEGELIJK).map(metHerkansing));
      rest.push(...groep);
      /* Even op adem laten komen. De winkel staat op gedeelde hosting en
         bedient ondertussen gewoon klanten; die gaan voor.

         Alleen als we er echt geweest zijn. Kwam de groep uit de cache van
         Next, dan is er niets om op adem van te komen, en dan is wachten
         pure vertraging voor de bezoeker die op dat moment staat te kijken.
         Vier van die pauzes kostten een volle seconde per paginaweergave. */
      const opgehaald = Date.now() - voor > 600;
      if (opgehaald && i + TEGELIJK < nummers.length) {
        await new Promise((r) => setTimeout(r, 250));
      }
    }

    const seen = new Map<number, Product>();
    for (const page of [eerste.rijen, ...rest]) {
      for (const raw of page) {
        if (seen.has(raw.id)) continue;
        const p = shape(raw, seen.size, voorraad);
        if (p) seen.set(p.id, p);
      }
    }
    if (eerste.paginas > MAX_PAGINAS) {
      console.warn(
        `[catalogus] WooCommerce meldt ${eerste.paginas} pagina's, we halen er ${MAX_PAGINAS}. Verhoog MAX_PAGINAS.`
      );
    }

    if (seen.size < 20) throw new Error("te weinig producten terug van de Store API");

    /* De laatste zekering. Mist er meer dan een handvol artikelen ten
       opzichte van wat WooCommerce zelf zegt te hebben, dan is er
       onderweg een pagina verloren gegaan. Dan is het beter om hier te
       stoppen: Next houdt dan de vorige, volledige versie in de lucht in
       plaats van een winkel met een gat erin. Een paar artikelen verschil
       is normaal, want artikelen zonder foto laten we bewust weg. */
    const gemist = eerste.totaal > 0 ? eerste.totaal - seen.size : 0;
    if (gemist > 10) {
      throw new Gat(
        `${gemist} artikelen ontbreken (${seen.size} van de ${eerste.totaal}); de vorige versie blijft staan`
      );
    }

    /* Niet opnieuw sorteren. De Store API geeft de artikelen in dezelfde
       volgorde als de winkel zelf, nieuwste voorop, en dat is wat de
       bezoeker op de oude site ook ziet. Zette ik hier uitverkochte
       artikelen achteraan, dan loopt de nieuwe site meteen uit de pas met
       de oude. */
    /* De kleurgroepen eroverheen. Pas hier, want nu weten we welke
       artikelen er echt zijn: een zusje dat uit de winkel is gehaald
       krijgt geen stip, want die zou naar een lege pagina wijzen. */
    if (kleurgroepen) {
      const bestaat = new Set<string>();
      for (const p of seen.values()) bestaat.add(p.slug);
      for (const p of seen.values()) {
        const groep = kleurgroepen.get(p.slug);
        if (!groep) continue;
        const echt = groep.filter((k) => bestaat.has(k.slug));
        if (echt.length > 1) p.kleuren = echt;
      }
    }

    const uit = build([...seen.values()]);
    geheugen = { op: Date.now(), uit };
    return uit;
  } catch (err) {
    /* Een gat in de catalogus is iets anders dan een winkel die plat
       ligt. Bij een gat laten we de fout doorgaan: Next houdt dan de
       vorige, volledige versie in de lucht. Zou ik hier terugvallen op de
       noodset, dan verving ik achthonderd artikelen door vijftig, en dat
       is veel erger dan even geen verversing. */
    if (err instanceof Gat) {
      console.error("[catalogus]", err.message);
      throw err;
    }

    /* De winkel is niet bereikbaar.
       Op een live winkel is terugvallen op de noodset van vijftig
       artikelen het verkeerde antwoord: dan vervangen we achthonderd
       artikelen door vijftig en ziet een klant een halflege winkel.
       Beter is hier stoppen, want dan houdt Next de vorige, volledige
       versie in de lucht totdat de winkel weer antwoordt.
       De noodset is er nog voor een omgeving waar nog nooit een
       catalogus is opgehaald; dan is vijftig artikelen beter dan een
       foutpagina. */
    if (process.env.NODE_ENV === "production" && process.env.WP_HOST) {
      console.error("[catalogus] winkel onbereikbaar, vorige versie blijft staan:", err);
      throw err;
    }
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
    matenOpVoorraad: sizes,
    maatIds: {},
    sizeKind,
    inStock: true,
    desc: "",
    kleuren: [],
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
/** Op de maat, door `maatSleutel` heen. */
export type MaatVoorraad = Record<string, MaatInfo>;

/* WordPress laat toe dat een variant dezelfde slug krijgt als het product
   waar hij bij hoort. Dat is zeldzaam maar het gebeurt, en dan geeft de
   Store API op `?slug=` twee rijen terug: het echte product én die ene
   variant. De variant staat er soms als eerste in, en die heeft geen
   maten en geen variant-id's.

   Wie klakkeloos de eerste rij pakt, bouwt dus een productpagina waar je
   wel een maat kunt aanklikken maar niets kunt bestellen: de winkelwagen
   krijgt dan het id van het ouderproduct zonder maat erbij, en WooCommerce
   antwoordt "Ontbrekende attributen voor variabel product". Negentien
   artikelen waren hierdoor onbestelbaar, waaronder de Alo-tracksuits en
   de Jordan Travis Scott.

   Daarom kiezen we niet de eerste rij maar de juiste: geen variant, en
   anders die met de meeste varianten eronder. */
function echteRij<T extends { type?: string; variations?: unknown[] }>(
  rijen: unknown
): T | null {
  if (!Array.isArray(rijen) || !rijen.length) return null;
  const alle = rijen as T[];
  const echt = alle.filter((r) => r?.type !== "variation");
  const keuze = (echt.length ? echt : alle)
    .slice()
    .sort((a, b) => (b?.variations?.length ?? 0) - (a?.variations?.length ?? 0));
  return keuze[0] ?? null;
}

/** Het variantnummer van één maat, rechtstreeks bij WooCommerce opgevraagd
 *  op productnummer. Laatste redmiddel voor de kassa: ligt er een regel in
 *  de winkelwagen zonder variantnummer, dan is dat nummer hier alsnog te
 *  halen. Zonder dit valt zo'n regel bij het afrekenen weg met
 *  "Ontbrekende attributen voor variabel product", en dat ziet de klant
 *  pas als zijn bestelling ineens korter is. */
/** Haalt een adres op en geeft WordPress de tijd als hij "wacht even" zegt.
 *  Zonder dit gaf één 429 een lege maatlijst, en dan stond op de
 *  productpagina een uur lang elke maat te koop zonder variantnummer. */
async function haalMetGeduld(url: string): Promise<Response | null> {
  for (let poging = 1; poging <= 4; poging++) {
    const res = await fetch(url, {
      next: { revalidate: TTL, tags: ["catalogus"] },
      headers: { accept: "application/json" },
    });
    if (res.ok || !(res.status >= 500 || res.status === 429)) return res;
    if (poging === 4) return res;
    const zegt = Number(res.headers.get("retry-after"));
    const gezegd = Number.isFinite(zegt) && zegt > 0 ? zegt * 1000 : 0;
    const wacht = res.status === 429 ? Math.max(gezegd, 10_000) : gezegd || poging * 1500;
    console.warn(`[voorraad] ${res.status}, ${Math.round(wacht / 1000)}s wachten (poging ${poging} van 4)`);
    await new Promise((r) => setTimeout(r, wacht));
  }
  return null;
}

export async function variantVoorMaat(productId: number, maat: string): Promise<number | null> {
  const gezocht = maatSleutel(maat);
  if (!gezocht) return null;
  try {
    const res = await fetch(`${BASE}/products/${productId}?_fields=id,type,variations`, {
      next: { revalidate: TTL, tags: ["catalogus"] },
      headers: { accept: "application/json" },
    });
    if (!res.ok) return null;
    const rij = (await res.json()) as {
      variations?: { id: number; attributes?: { value?: string }[] }[];
    } | null;
    for (const v of rij?.variations ?? []) {
      const w = v.attributes?.[0]?.value;
      if (w && maatSleutel(w) === gezocht) return v.id;
    }
    return null;
  } catch (e) {
    console.warn("[kassa] variantnummer niet gevonden voor", productId, maat, e);
    return null;
  }
}

export async function maatVoorraad(slug: string): Promise<MaatVoorraad> {
  try {
    const res = await haalMetGeduld(
      `${BASE}/products?slug=${encodeURIComponent(slug)}&_fields=id,type,variations`
    );
    if (!res?.ok) return {};
    const rij = echteRij<{
      type?: string;
      variations?: { id: number; attributes?: { value?: string }[] }[];
    }>(await res.json());
    const varianten = rij?.variations ?? [];
    if (!varianten.length) return {};

    /* De waarde op een variant is de slug van de maatterm ("xxl"), de
       knoppen tonen de naam ("XXL"). Beide door dezelfde sleutel, dan
       sluiten ze op elkaar aan, ook bij "1-2 jaar" en "100 cm". */
    const maatVan = new Map<number, string>();
    for (const v of varianten) {
      const w = v.attributes?.[0]?.value;
      if (w) maatVan.set(v.id, maatSleutel(w));
    }
    const ids = [...maatVan.keys()];
    if (!ids.length) return {};

    const vr = await haalMetGeduld(
      `${BASE}/products?include=${ids.join(",")}&type=variation&per_page=100&_fields=id,is_in_stock`
    );
    if (!vr?.ok) return {};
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

/* ================================================ één los artikel ======

   De catalogus wordt elk uur ververst. Een artikel dat net in WooCommerce
   is gezet staat dus nog niet in die lijst, en ook een artikel dat
   bewust buiten de etalage is gehouden staat er niet in. In beide
   gevallen hoort de productpagina gewoon te werken als je het adres hebt.

   Daarom deze: als een artikel niet in de catalogus zit, halen we het
   los op. Dat kost één verzoek en alleen voor een artikel dat er anders
   helemaal niet was geweest.
   ======================================================================= */

export async function haalArtikel(slug: string): Promise<Product | null> {
  try {
    const res = await fetch(
      `${BASE}/products?slug=${encodeURIComponent(slug)}&_fields=${FIELDS}`,
      { next: { revalidate: 60, tags: ["catalogus"] }, headers: { accept: "application/json" } }
    );
    if (!res.ok) return null;
    const rauw = echteRij<WooProduct>(await res.json());
    return rauw ? shape(rauw, 0, null) : null;
  } catch (e) {
    console.warn("[catalogus] los artikel niet op te halen:", slug, e);
    return null;
  }
}
