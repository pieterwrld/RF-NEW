import "server-only";
import { list, put } from "@vercel/blob";
import { STORE_API } from "./wp";

/* ==========================================================================
   Welke maat ligt er nog?

   Een artikel staat in de catalogus als "op voorraad" zodra er nog één
   maat te krijgen is. Welke maat dat is staat daar niet bij: dat zit op de
   varianten, en die zijn er ruim vierduizend.

   Ik heb geprobeerd die lijst gewoon bij de catalogus mee op te halen.
   Dat kan niet. Gemeten op de echte server:

     catalogus, 9 pagina's, 3 tegelijk ....... 44 seconden
     varianten, 14 pagina's, 5 tegelijk ...... 33 seconden

   Vercel geeft een pagina 60 seconden om te bouwen. Samen zijn ze daar
   ruim over, en de hele winkel weigerde te bouwen. Meer tegelijk ophalen
   helpt niet: WordPress op Hostinger doet ongeveer één verzoek per vier
   seconden, hoeveel je er ook naast elkaar zet.

   Dus staat die lijst niet in de pagina maar ernaast, in Vercel Blob:

   - Lezen is één klein verzoek van een paar honderd milliseconden. Dat
     kan elke pagina zich veroorloven.

   - Schrijven gebeurt in /api/voorraad, met zijn eigen minuut. Dat adres
     wordt aangeroepen door de webhook uit WooCommerce (dus zodra er iets
     verkocht of bijgewerkt wordt) en één keer per nacht door een cron,
     als bodem.

   - Staat er niets, of is de lijst niet te lezen, dan geven we niets
     terug en toont de winkel alle maten. Een artikel dat leeg lijkt
     terwijl er voorraad is, is erger dan een maat te veel.
   ========================================================================== */

const PAD = "voorraad/maten.json";
export const VOORRAAD_TAG = "voorraad";

/** Hoeveel pagina's we maximaal aflopen. Nu zijn er veertien; de grens is
 *  er om niet eindeloos door te gaan als de server iets geks antwoordt. */
const MAX_PAGINAS = 40;

/** Zo lang mag het ophalen duren. De route krijgt vijf minuten; we
 *  stoppen er ruim voor en laten dan de vorige lijst staan.
 *
 *  Met zestig seconden ging dit niet: één echte poging kwam uit op 57
 *  seconden en liep daar precies tegenaan. WordPress doet ongeveer vier
 *  seconden per verzoek en soms een 503 ertussendoor, en veertien
 *  pagina's met herkansingen passen daar niet in. */
const DEADLINE = 240_000;

/** Hoe vaak we een pagina opnieuw proberen. Hostinger geeft er met enige
 *  regelmaat een 503 op als er net veel tegelijk gebeurt; de catalogus
 *  doet hetzelfde. Eén keer opgeven is zonde van de hele lijst. */
const POGINGEN = 3;

type Document = {
  /** Wanneer deze lijst is gemaakt. */
  gemaakt: string;
  aantal: number;
  /** De nummers van alle varianten die op voorraad liggen. */
  ids: number[];
};

/* --------------------------------------------------------------- lezen */

/** De varianten die op voorraad liggen, of `null` als we het niet weten.
 *  `null` betekent uitdrukkelijk "toon alles", niet "niets op voorraad". */
export async function leesVoorraadIds(): Promise<Set<number> | null> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return null;
  try {
    const { blobs } = await list({ prefix: PAD, limit: 1 });
    const url = blobs[0]?.url;
    if (!url) return null;

    const res = await fetch(url, {
      next: { revalidate: 300, tags: [VOORRAAD_TAG, "catalogus"] },
      headers: { accept: "application/json" },
    });
    if (!res.ok) return null;

    const doc = (await res.json()) as Document | null;
    if (!doc || !Array.isArray(doc.ids) || doc.ids.length === 0) return null;
    return new Set(doc.ids);
  } catch (e) {
    console.warn("[voorraad] lijst niet gelezen, alle maten blijven staan:", e);
    return null;
  }
}

/** Hoe oud de lijst is, in milliseconden, of `null` als er geen is. Voor
 *  de webhook, die niet bij elke productwijziging opnieuw hoeft te gaan
 *  rekenen, en voor het beheerpaneel. */
export async function voorraadLeeftijd(): Promise<number | null> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return null;
  try {
    const { blobs } = await list({ prefix: PAD, limit: 1 });
    const op = blobs[0]?.uploadedAt;
    return op ? Date.now() - new Date(op).getTime() : null;
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------- ophalen */

async function haalPagina(pagina: number) {
  let laatste = "";
  for (let poging = 1; poging <= POGINGEN; poging++) {
    try {
      const res = await fetch(
        `${STORE_API}/products?type=variation&stock_status=instock` +
          `&per_page=100&page=${pagina}&_fields=id`,
        { cache: "no-store", headers: { accept: "application/json" } }
      );
      if (!res.ok) throw new Error(`gaf ${res.status}`);
      const rijen = (await res.json()) as { id: number }[];
      return {
        ids: Array.isArray(rijen) ? rijen.map((r) => r.id) : [],
        paginas: Number(res.headers.get("x-wp-totalpages") ?? 1) || 1,
      };
    } catch (e) {
      laatste = e instanceof Error ? e.message : String(e);
      if (poging < POGINGEN) {
        await new Promise((r) => setTimeout(r, 400 * poging));
      }
    }
  }
  throw new Error(`pagina ${pagina} ${laatste}`);
}

export type Uitkomst = {
  ok: boolean;
  aantal: number;
  /** Hoe lang het duurde, in milliseconden. */
  duur: number;
  reden?: string;
};

/** Haalt de hele lijst op en schrijft hem weg. Alleen een volledige lijst
 *  wordt opgeslagen: een halve lijst zou maten verbergen die er wel zijn,
 *  en dat is precies wat we niet willen. */
export async function haalEnBewaarVoorraad(): Promise<Uitkomst> {
  const begin = Date.now();
  const duur = () => Date.now() - begin;

  try {
    const eerste = await haalPagina(1);
    const ids = [...eerste.ids];
    const paginas = Math.min(eerste.paginas, MAX_PAGINAS);

    const rest: number[] = [];
    for (let p = 2; p <= paginas; p++) rest.push(p);

    /* Vier tegelijk. Meer maakt het niet sneller, want de server is de
       rem, en het levert vooral meer 503'en op. */
    for (let i = 0; i < rest.length; i += 4) {
      if (duur() > DEADLINE) throw new Error(`te lang onderweg (${duur()} ms)`);
      const groep = await Promise.all(rest.slice(i, i + 4).map(haalPagina));
      for (const g of groep) ids.push(...g.ids);
    }

    if (!ids.length) throw new Error("geen enkele variant op voorraad");

    const doc: Document = {
      gemaakt: new Date().toISOString(),
      aantal: ids.length,
      ids,
    };
    await put(PAD, JSON.stringify(doc), {
      access: "public",
      contentType: "application/json",
      addRandomSuffix: false,
      allowOverwrite: true,
      cacheControlMaxAge: 0,
    });

    return { ok: true, aantal: ids.length, duur: duur() };
  } catch (e) {
    const reden = e instanceof Error ? e.message : String(e);
    console.warn("[voorraad] niet bijgewerkt:", reden);
    return { ok: false, aantal: 0, duur: duur(), reden };
  }
}
