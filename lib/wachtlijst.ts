import "server-only";
import { list, put } from "@vercel/blob";

/* ==========================================================================
   De wachtlijst: wie gewaarschuwd wil worden als een maat terugkomt.

   Op de oude site deed een WordPress-plug-in dit. Die kunnen we hier niet
   gebruiken: deze frontend leest alleen uit WooCommerce en schrijft er
   nooit naartoe, en een formulier dat vanaf een ander domein naar
   wp-admin post wordt toch door WordPress zelf geweigerd.

   Dus bewaren we de aanmeldingen in onze eigen opslag, naast de inhoud van
   het beheerpaneel, en staan ze in het paneel onder Wachtlijst. Zodra het
   domein verhuisd is en frontend en WordPress onder hetzelfde dak zitten,
   kan dit alsnog aan de plug-in gehangen worden; de aanmeldingen die hier
   al staan gaan dan gewoon mee.
   ========================================================================== */

const PAD = "wachtlijst/aanmeldingen.json";
export const WACHTLIJST_TAG = "wachtlijst";

export type Aanmelding = {
  /** Productslug, zodat het paneel kan doorlinken. */
  product: string;
  /** Hoe het artikel heet op het moment van aanmelden. */
  artikel: string;
  /** Lege string als het hele artikel weg is en niet één maat. */
  maat: string;
  /** De naam van de bezoeker. Een lijst met alleen adressen is
   *  onbruikbaar zodra je iemand wil aanschrijven. */
  klant: string;
  email: string;
  /** ISO-tijd. */
  op: string;
};

async function lees(): Promise<Aanmelding[]> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return [];
  try {
    const { blobs } = await list({ prefix: PAD, limit: 1 });
    const url = blobs[0]?.url;
    if (!url) return [];
    const res = await fetch(url, {
      next: { revalidate: 30, tags: [WACHTLIJST_TAG] },
      headers: { accept: "application/json" },
    });
    if (!res.ok) return [];
    const json = (await res.json()) as unknown;
    return Array.isArray(json) ? (json as Aanmelding[]) : [];
  } catch (e) {
    console.warn("[wachtlijst] niet te lezen:", e);
    return [];
  }
}

export async function getWachtlijst(): Promise<Aanmelding[]> {
  return lees();
}

/** Zet er één bij. Dezelfde combinatie van e-mail, product en maat telt
 *  maar één keer, anders staat iemand die twee keer op verzenden drukt er
 *  ook twee keer in. */
export async function voegToe(nieuw: Aanmelding): Promise<"ok" | "al-bekend" | "geen-opslag"> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return "geen-opslag";
  const alles = await lees();
  const sleutel = (a: Aanmelding) =>
    `${a.email.trim().toLowerCase()}|${a.product}|${a.maat.toLowerCase()}`;
  if (alles.some((a) => sleutel(a) === sleutel(nieuw))) return "al-bekend";

  /* Nieuwste vooraan, en een bovengrens zodat dit bestand niet onbeperkt
     groeit als er ooit een bot op los gaat. */
  const uit = [nieuw, ...alles].slice(0, 5000);
  await put(PAD, JSON.stringify(uit, null, 2), {
    access: "public",
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: true,
    cacheControlMaxAge: 0,
  });
  return "ok";
}

/** Haalt één aanmelding weg. Nodig zodra iemand gemaild is, en om een
 *  foutje of een testregel op te ruimen. */
export async function verwijder(email: string, product: string, maat: string): Promise<boolean> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return false;
  const alles = await lees();
  const over = alles.filter(
    (a) =>
      !(
        a.email.trim().toLowerCase() === email.trim().toLowerCase() &&
        a.product === product &&
        a.maat.toLowerCase() === maat.toLowerCase()
      )
  );
  if (over.length === alles.length) return false;
  await put(PAD, JSON.stringify(over, null, 2), {
    access: "public",
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: true,
    cacheControlMaxAge: 0,
  });
  return true;
}
