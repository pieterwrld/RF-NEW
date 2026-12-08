import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { haalEnBewaarKleuren, KLEUREN_TAG } from "@/lib/kleuren";
import { vergeetCatalogus, wachtOpVersGeheugen } from "@/lib/woo";

/* ==========================================================================
   De kleurgroepen bijwerken.

   Waarom dit een eigen adres is en niet bij de catalogus zit, staat in
   lib/kleuren.ts: de plugin die de groepen beheert heeft geen API, dus
   worden ze van de pagina's zelf gelezen, en dat kost een paar minuten.

   Wie mag dit aanroepen, precies als bij /api/voorraad:

   - De cron van Vercel, met `Authorization: Bearer $CRON_SECRET`.
   - De webhook uit WooCommerce, via /api/ververs, maar hoogstens eens
     per paar uur; kleurgroepen veranderen niet bij elke prijswijziging.
   - Met de hand, met `?geheim=` erachter. Handig vlak nadat er in
     WordPress groepen zijn bijgewerkt, want dan hoef je niet tot de
     nacht te wachten.
   ========================================================================== */

export const dynamic = "force-dynamic";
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

  const uit = await haalEnBewaarKleuren();
  if (uit.ok) {
    /* Even wachten voordat we de pagina's laten herbouwen; lib/woo.ts
       legt bij wachtOpVersGeheugen uit waarom dat ertoe doet. */
    await wachtOpVersGeheugen();
    revalidateTag(KLEUREN_TAG);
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
