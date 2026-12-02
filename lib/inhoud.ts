import "server-only";
import { wpUrl } from "./wp";
import { cache } from "react";
import { list, put } from "@vercel/blob";
import zaad from "@/data/content.json";

/* ==========================================================================
   De inhoudslaag.

   Alles wat in het beheerpaneel te wijzigen is staat in één JSON-document in
   Vercel Blob. De versie in de repo (data/content.json) blijft bestaan als
   fabrieksinstelling: die wordt nooit overschreven en dient als terugval.

   Waarom zo:

   - De winkel zelf blijft in WooCommerce. Producten, prijzen, voorraad,
     orders en betalingen komen daar vandaan en worden hier nooit
     gedupliceerd. Dit document gaat alleen over de presentatie: teksten,
     beelden, volgorde en maattabellen.

   - Valt Blob weg of staat er iets geks in, dan draait de site door op het
     zaad. Net als bij de catalogus: liever de oude tekst dan een lege
     pagina.

   - Lezen gaat via een gewone fetch met een cachetag. Na het opslaan wordt
     die tag ongeldig gemaakt, dus een wijziging staat er binnen een seconde
     op zonder opnieuw te bouwen.
   ========================================================================== */

const PAD = "inhoud/site.json";
export const INHOUD_TAG = "inhoud";

export type Sectie = { eyebrow: string; kop: string; lead?: string };

/* De JSON-import levert letterlijke types op, waarin bijvoorbeeld de ene
   sectie wel een `lead` heeft en de andere niet. Voor beheerde inhoud is dat
   te strak: elke sectie moet dezelfde velden kunnen krijgen. Daarom hier
   dezelfde verruiming als lib/catalog.ts al doet. */
export type Zaad = Omit<typeof zaad, "secties"> & { secties: Record<string, Sectie> };

const basis = zaad as unknown as Zaad;

/** Wat het beheerpaneel mag overschrijven. Alles optioneel: het document
 *  bevat alleen wat daadwerkelijk is aangepast, de rest komt uit het zaad. */
export type Beheerd = Partial<Zaad> & {
  /** Maattabellen per categorieslug, plus een vaste standaard. */
  maattabellen?: Record<string, Maattabel>;
  /** Afwijkende maattabel voor losse producten, op productslug. */
  maatPerProduct?: Record<string, string>;
  /** Handmatige volgorde van producten per categorieslug, op productslug. */
  volgorde?: Record<string, string[]>;
  /** Wanneer er voor het laatst is opgeslagen, voor de zichtbaarheid in
   *  het paneel. */
  bijgewerkt?: string;
};

export type Maattabel = {
  naam: string;
  /** Kolomkoppen, bijvoorbeeld Maat, Borst, Lengte. */
  kolommen: string[];
  /** Eén rij per maat, even lang als kolommen. */
  rijen: string[][];
  /** Korte toelichting onder de tabel. */
  toelichting?: string;
};

/* -------------------------------------------------------------- ophalen */

async function leesBlob(): Promise<Beheerd | null> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return null;
  try {
    /* De publieke URL van een blob bevat een willekeurig deel dat we niet
       kunnen raden, dus we zoeken hem eerst op. Die lijst is klein en het
       antwoord wordt gecacht. */
    const { blobs } = await list({ prefix: PAD, limit: 1 });
    const url = blobs[0]?.url;
    if (!url) return null;

    const res = await fetch(url, {
      next: { revalidate: 60, tags: [INHOUD_TAG] },
      headers: { accept: "application/json" },
    });
    if (!res.ok) return null;
    const json = (await res.json()) as unknown;
    return json && typeof json === "object" ? (json as Beheerd) : null;
  } catch (e) {
    console.warn("[inhoud] kon het beheerde document niet lezen:", e);
    return null;
  }
}

/** Ondiepe samenvoeging per sleutel op het hoogste niveau. Een sectie die
 *  in het beheer staat vervangt de hele sectie uit het zaad; dat is
 *  voorspelbaarder dan dieper mengen, waar je halve objecten overhoudt. */
function voegSamen(basis: Zaad, boven: Beheerd | null): Zaad & Beheerd {
  if (!boven) return basis as Zaad & Beheerd;
  const uit: Record<string, unknown> = { ...basis };
  for (const [k, v] of Object.entries(boven)) {
    if (v === undefined || v === null) continue;
    uit[k] = v;
  }
  return uit as Zaad & Beheerd;
}

/* In de inhoud staan volledige adressen van foto's, ooit ingevoerd toen
   WordPress nog op het hoofddomein stond: hero-slides, de foto bij Over
   ons, de categoriebeelden. Zodra dat domein van ons is, bestaan die
   adressen daar niet meer. Ze hier bij het inlezen omzetten scheelt het
   nalopen van elk veld in het beheerpaneel, en het werkt ook voor wat er
   later nog wordt ingevoerd. */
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

/** De inhoud zoals de site hem gebruikt. Eén keer per render-pass. */
export const getInhoud = cache(async (): Promise<Zaad & Beheerd> => {
  return hostOm(voegSamen(basis, await leesBlob()));
});

/** Alleen het beheerde deel, voor de formulieren in het paneel. */
export const getBeheerd = cache(async (): Promise<Beheerd> => {
  return (await leesBlob()) ?? {};
});

/* -------------------------------------------------------------- opslaan */

/** Schrijft het hele document terug. De aanroeper leest eerst het huidige
 *  document, past er een stuk van aan en stuurt het geheel weer op; zo
 *  blijft er niets half achter. */
export async function bewaarInhoud(nieuw: Beheerd): Promise<void> {
  const document: Beheerd = { ...nieuw, bijgewerkt: new Date().toISOString() };
  await put(PAD, JSON.stringify(document, null, 2), {
    access: "public",
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: true,
    cacheControlMaxAge: 0,
  });
}
