import "server-only";
import { list, put } from "@vercel/blob";
import { WP } from "./wp";

/* ==========================================================================
   Welke kleuren hoort dit artikel bij?

   In WooCommerce staat een plugin, "Kleurgroepen", waarin per model is
   vastgelegd welke artikelen hetzelfde zijn in een andere kleur. Honderd-
   tachtig groepen, met de hand samengesteld. Op de oude site zie je dat
   als stippen onder de productnaam en als kleine foto's boven de maat-
   keuze. Dat hoort hier ook te staan.

   Het probleem: die plugin heeft geen API. Geen REST-adres, geen taxono-
   mie, geen veld in de Store API, zelfs geen stukje JavaScript met de
   gegevens erin. Nagekeken op de echte server:

     wp-json, 1193 routes ............ niets met kleur of groep
     taxonomieen ..................... alleen categorie, merk en tag
     Store API, product 37406 ........ geen extensions, geen meta
     inline script ................... niets, het is kale PHP

   Wat de plugin wel doet is het in de pagina zetten. Op een archief-
   pagina als `<div class="vcg-dots">` met een link per kleur, en op een
   productpagina als `<div class="vcg-colors__grid">` met foto's. Daar
   staat alles in wat we nodig hebben: het adres van het zusterartikel,
   de naam van de kleur en de kleurcode zelf.

   Dus lezen we het daar. Niet bij elke pagina natuurlijk: net als de
   voorraad per maat gaat dit ernaast, in Vercel Blob, bijgewerkt door een
   eigen adres. Lezen kost dan een klein verzoek, en de pagina's weten
   meteen alles.

   Een kanttekening die telt: op een archiefpagina kapt de plugin de rij
   af bij vijf kleuren en zet er `vcg-dot-more` achter. Een groep van zes
   of meer zou dan half binnenkomen. Daarom wordt voor zo'n groep één
   productpagina opgehaald, want daar staat de hele rij wel. Dat gebeurt
   alleen de eerste keer: daarna is de groep bekend en blijft hij staan
   zolang het archief niets tegenstrijdigs laat zien.

   En als er niets is, of het lukt niet? Dan geven we niets terug en
   staat de winkel er precies bij zoals hij er nu bij staat, zonder
   stippen. Dit mag nooit een pagina kunnen breken.
   ========================================================================== */

const PAD = "kleuren/groepen.json";
export const KLEUREN_TAG = "kleuren";

export type Kleur = {
  /** Het adres van het artikel in die kleur. */
  slug: string;
  /** Hoe de winkel die kleur noemt: "Navy Blue", "Moss Green". */
  naam: string;
  /** De kleurcode die bij de stip hoort, zoals "#1a155b". */
  hex: string;
};

type Document = {
  gemaakt: string;
  /** Het aantal groepen. */
  aantal: number;
  groepen: Kleur[][];
};

/** Hoeveel archiefpagina's we hoogstens aflopen. Het zijn er nu vierenvijftig;
 *  de grens is er om niet door te blijven lopen als de winkel iets geks
 *  antwoordt. */
const MAX_PAGINAS = 90;

/** Hoeveel productpagina's we hoogstens ophalen om een afgekapte groep
 *  compleet te maken. De eerste keer zijn dat er zestig; daarna bijna
 *  nooit meer, want een eenmaal bekende groep blijft staan. */
const MAX_REPARATIES = 90;

/** Zo lang mag het hele karwei duren. De route krijgt vijf minuten. */
const DEADLINE = 240_000;

/** Hoeveel pagina's tegelijk. Hostinger is de rem, niet wij: meer
 *  tegelijk levert vooral 503'en op. */
const TEGELIJK = 4;

/* --------------------------------------------------------------- lezen */

/** De kleurgroepen, als kaart van artikel naar de hele rij kleuren waar
 *  het bij hoort. `null` betekent "we weten het niet", en dan toont de
 *  winkel gewoon geen kleuren. */
export async function leesKleurgroepen(): Promise<Map<string, Kleur[]> | null> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return null;
  try {
    const { blobs } = await list({ prefix: PAD, limit: 1 });
    const url = blobs[0]?.url;
    if (!url) return null;

    const res = await fetch(url, {
      next: { revalidate: 900, tags: [KLEUREN_TAG, "catalogus"] },
      headers: { accept: "application/json" },
    });
    if (!res.ok) return null;

    const doc = (await res.json()) as Document | null;
    if (!doc || !Array.isArray(doc.groepen) || !doc.groepen.length) return null;
    return bouwKaart(doc.groepen);
  } catch (e) {
    console.warn("[kleuren] groepen niet gelezen, de winkel toont geen kleuren:", e);
    return null;
  }
}

/** Hoe oud de lijst is, in milliseconden, of `null` als er geen is. */
export async function kleurenLeeftijd(): Promise<number | null> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return null;
  try {
    const { blobs } = await list({ prefix: PAD, limit: 1 });
    const op = blobs[0]?.uploadedAt;
    return op ? Date.now() - new Date(op).getTime() : null;
  } catch {
    return null;
  }
}

/** Van een lijst groepen naar "welke groep hoort bij dit artikel".
 *  Staat een artikel in twee groepen, dan wint de grootste; dat is de
 *  groep die het volledigst is binnengekomen. */
function bouwKaart(groepen: Kleur[][]): Map<string, Kleur[]> {
  const kaart = new Map<string, Kleur[]>();
  for (const groep of groepen) {
    for (const lid of groep) {
      const staand = kaart.get(lid.slug);
      if (!staand || staand.length < groep.length) kaart.set(lid.slug, groep);
    }
  }
  return kaart;
}

/* ------------------------------------------------------------- ophalen */

/* Een rij stippen op een archiefpagina. Elke stip is een link naar het
   artikel in die kleur; die van het artikel zelf heeft `is-active`. */
const STIPPENRIJ = /<div class="vcg-dots">([\s\S]*?)<\/div>/g;
const STIP =
  /<a class="vcg-dot([^"]*)"\s+href="[^"]*\/product\/([^/"]+)\/"\s+title="([^"]*)"\s+style="--vcg-c:\s*([^";]*)"/g;

/* De rij foto's op een productpagina. Hier staat de groep altijd
   helemaal, ook als hij uit vijftien kleuren bestaat. */
const FOTORIJ = /<div class="vcg-colors__grid">([\s\S]*?)<\/div>\s*<\/div>/;
const FOTO =
  /<(?:a|span) class="vcg-swatch[^"]*"(?:\s+href="[^"]*\/product\/([^/"]+)\/")?[^>]*?data-color="([^"]*)"/g;

async function haalHtml(url: string): Promise<string> {
  const res = await fetch(url, {
    cache: "no-store",
    headers: { "user-agent": "Mozilla/5.0 (compatible; RyanfashionBot)" },
  });
  return res.ok ? res.text() : "";
}

type Blok = {
  /** Het artikel waar deze rij bij hoort. */
  eigenaar: string;
  leden: Kleur[];
  /** Of de plugin de rij heeft afgekapt met "+2" of iets dergelijks. */
  afgekapt: boolean;
};

function leesStippen(html: string): Blok[] {
  const uit: Blok[] = [];
  for (const rij of html.matchAll(STIPPENRIJ)) {
    const leden: Kleur[] = [];
    let eigenaar = "";
    for (const s of rij[1].matchAll(STIP)) {
      leden.push({ slug: s[2], naam: s[3].trim(), hex: s[4].trim() });
      if (s[1].includes("is-active")) eigenaar = s[2];
    }
    if (leden.length > 1 && eigenaar) {
      uit.push({ eigenaar, leden, afgekapt: /vcg-dot-more/.test(rij[1]) });
    }
  }
  return uit;
}

/** De volledige groep van één artikel, van zijn eigen pagina. De kleur-
 *  code staat daar niet bij, dus die halen we uit wat het archief al
 *  heeft laten zien. */
function leesFotos(html: string, slug: string, hexVan: Map<string, string>): Kleur[] {
  const begin = html.indexOf('class="vcg-colors__grid"');
  if (begin < 0) return [];
  const rij = html.slice(Math.max(0, begin - 40), begin + 40_000).match(FOTORIJ);
  if (!rij) return [];

  const leden: Kleur[] = [];
  for (const m of rij[1].matchAll(FOTO)) {
    const naam = m[2].trim();
    leden.push({ slug: m[1] ?? slug, naam, hex: hexVan.get(naam) ?? "#d4d0cb" });
  }
  return leden.length > 1 ? leden : [];
}

export type Uitkomst = {
  ok: boolean;
  /** Het aantal groepen. */
  aantal: number;
  /** Het aantal artikelen dat in een groep zit. */
  artikelen: number;
  /** Hoeveel archiefpagina's zijn afgelopen. */
  paginas: number;
  /** Hoeveel productpagina's erbij zijn gehaald voor afgekapte rijen. */
  hersteld: number;
  duur: number;
  reden?: string;
};

/** Loopt het archief af, vult afgekapte rijen aan, en schrijft het weg.
 *
 *  Een halve uitkomst is hier niet erg, anders dan bij de voorraad: een
 *  kleur die ontbreekt is een stip minder, geen verkeerde informatie.
 *  Daarom bewaren we ook wat we hebben als de tijd op raakt. */
export async function haalEnBewaarKleuren(): Promise<Uitkomst> {
  const begin = Date.now();
  const duur = () => Date.now() - begin;
  const leeg = { aantal: 0, artikelen: 0, paginas: 0, hersteld: 0 };

  try {
    /* Wat we al wisten. Daarmee hoeven we een groep die eerder compleet
       is opgehaald niet opnieuw van de productpagina te halen. */
    const bekend = (await leesKleurgroepen()) ?? new Map<string, Kleur[]>();

    const hexVan = new Map<string, string>();
    const groepen = new Map<string, Kleur[]>();
    const teHerstellen = new Set<string>();
    let paginas = 0;

    const onthoud = (leden: Kleur[]) => {
      const sleutel = leden
        .map((l) => l.slug)
        .sort()
        .join("|");
      const staand = groepen.get(sleutel);
      if (!staand || staand.length < leden.length) groepen.set(sleutel, leden);
    };

    /* 1. Het archief aflopen tot er geen stippen meer komen. */
    for (let p = 1; p <= MAX_PAGINAS; p += TEGELIJK) {
      if (duur() > DEADLINE) break;

      const nummers: number[] = [];
      for (let n = p; n < p + TEGELIJK && n <= MAX_PAGINAS; n++) nummers.push(n);

      const stukken = await Promise.all(
        nummers.map((n) => haalHtml(n === 1 ? `${WP}/shop/` : `${WP}/shop/page/${n}/`))
      );

      let iets = false;
      for (const html of stukken) {
        if (!html) continue;
        paginas++;
        for (const blok of leesStippen(html)) {
          iets = true;
          for (const lid of blok.leden) {
            if (!hexVan.has(lid.naam)) hexVan.set(lid.naam, lid.hex);
          }

          if (!blok.afgekapt) {
            onthoud(blok.leden);
            continue;
          }

          /* Afgekapt. Kennen we de hele groep al van een vorige keer, en
             past wat we nu zien daarin, dan is die nog goed. */
          const eerder = bekend.get(blok.eigenaar);
          const past =
            eerder &&
            eerder.length >= blok.leden.length &&
            blok.leden.every((l) => eerder.some((e) => e.slug === l.slug));
          if (past) onthoud(eerder);
          else teHerstellen.add(blok.eigenaar);
        }
      }
      if (!iets) break;
    }

    /* 2. De afgekapte rijen compleet maken, één productpagina per groep. */
    const lijst = [...teHerstellen].slice(0, MAX_REPARATIES);
    let hersteld = 0;
    for (let i = 0; i < lijst.length; i += TEGELIJK) {
      if (duur() > DEADLINE) break;
      const groepje = lijst.slice(i, i + TEGELIJK);
      const stukken = await Promise.all(
        groepje.map(async (slug) => [slug, await haalHtml(`${WP}/product/${slug}/`)] as const)
      );
      for (const [slug, html] of stukken) {
        if (!html) continue;
        const leden = leesFotos(html, slug, hexVan);
        if (leden.length) {
          onthoud(leden);
          hersteld++;
        }
      }
    }

    if (!groepen.size) throw new Error("geen enkele kleurgroep gevonden");

    const alles = [...groepen.values()];
    const artikelen = new Set(alles.flatMap((g) => g.map((l) => l.slug))).size;

    const doc: Document = {
      gemaakt: new Date().toISOString(),
      aantal: alles.length,
      groepen: alles,
    };
    await put(PAD, JSON.stringify(doc), {
      access: "public",
      contentType: "application/json",
      addRandomSuffix: false,
      allowOverwrite: true,
      cacheControlMaxAge: 0,
    });

    return { ok: true, aantal: alles.length, artikelen, paginas, hersteld, duur: duur() };
  } catch (e) {
    const reden = e instanceof Error ? e.message : String(e);
    console.warn("[kleuren] niet bijgewerkt:", reden);
    return { ok: false, ...leeg, duur: duur(), reden };
  }
}
