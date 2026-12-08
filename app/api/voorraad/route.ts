import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { haalEnBewaarVoorraad, VOORRAAD_TAG } from "@/lib/voorraad";
import { vergeetCatalogus, wachtOpVersGeheugen } from "@/lib/woo";

/* ==========================================================================
   De voorraadlijst per maat bijwerken.

   Waarom dit een eigen adres is en niet bij de catalogus zit, staat in
   lib/voorraad.ts: het ophalen kost ongeveer een halve minuut en dat past
   niet binnen de tijd die een pagina krijgt om te bouwen.

   Wie mag dit aanroepen:

   - De cron van Vercel. Die stuurt `Authorization: Bearer $CRON_SECRET`.
   - De webhook uit WooCommerce, via /api/ververs, binnen dezelfde functie.
   - Met de hand, met `?geheim=` erachter, hetzelfde geheim als /api/ververs.

   Staat er geen geheim ingesteld, dan weigert dit adres dienst in plaats
   van open te staan.
   ========================================================================== */

export const dynamic = "force-dynamic";
/* Vijf minuten. Met zestig seconden ging het niet: veertien pagina's van
   vier seconden, met een herkansing hier en daar, kwamen uit op zevenen-
   vijftig seconden en liepen precies tegen de grens. Het ophalen zelf
   stopt na vier minuten, dus er blijft lucht om nog netjes te antwoorden. */
export const maxDuration = 300;

function gelijk(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

function mag(req: Request): boolean {
  const cron = process.env.CRON_SECRET;
  const kop = req.headers.get("authorization");
  if (cron && kop && gelijk(kop, `Bearer ${cron}`)) return true;

  const geheim = process.env.VERVERS_GEHEIM;
  if (!geheim) return false;
  const uitUrl = new URL(req.url).searchParams.get("geheim");
  const uitKop = req.headers.get("x-ververs-geheim");
  return (!!uitUrl && gelijk(uitUrl, geheim)) || (!!uitKop && gelijk(uitKop, geheim));
}

async function werkBij(req: Request) {
  if (!mag(req)) {
    return NextResponse.json({ ok: false, reden: "geen toegang" }, { status: 401 });
  }

  const uit = await haalEnBewaarVoorraad();
  if (uit.ok) {
    /* De lijst is nieuw, dus de kaarten in de collectie moeten opnieuw.
       Eerst even wachten; lib/woo.ts legt bij wachtOpVersGeheugen uit
       waarom een pagina anders met de oude lijst gebakken kan worden. */
    await wachtOpVersGeheugen();
    revalidateTag(VOORRAAD_TAG);
    revalidateTag("catalogus");
    vergeetCatalogus();
  }
  return NextResponse.json(
    { ...uit, op: new Date().toISOString() },
    { status: uit.ok ? 200 : 503 }
  );
}

export async function GET(req: Request) {
  return werkBij(req);
}

export async function POST(req: Request) {
  return werkBij(req);
}
