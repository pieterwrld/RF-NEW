import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

/* ==========================================================================
   Verversen op commando.

   De catalogus wordt elk uur opnieuw opgehaald. Dat is prima voor een
   etalage, maar niet als je in WooCommerce een prijs aanpast en wil zien
   dat het klopt. Dit adres gooit de cache weg, en bij het eerstvolgende
   bezoek staat alles er weer vers op.

   Twee manieren om het aan te roepen:

   1. Met de hand, vanuit het beheerpaneel. Eén knop.

   2. Vanzelf, met een webhook in WooCommerce. In WordPress onder
      WooCommerce → Instellingen → Geavanceerd → Webhooks een hook maken
      op "Product bijgewerkt" met dit adres als afleverings-URL. Dan is
      een prijswijziging binnen seconden zichtbaar. Dat is een instelling
      in de beheerschermen; er hoeft niets aan de site zelf te veranderen.

   Beveiligd met een geheim in de URL of de header, zodat niet iedereen
   onze cache kan leegtrekken. Staat het geheim niet ingesteld, dan
   weigert dit adres dienst in plaats van open te staan.
   ========================================================================== */

export const dynamic = "force-dynamic";

function magHet(req: Request): boolean {
  const geheim = process.env.VERVERS_GEHEIM;
  if (!geheim) return false;
  const uitUrl = new URL(req.url).searchParams.get("geheim");
  const uitHeader = req.headers.get("x-ververs-geheim");
  return uitUrl === geheim || uitHeader === geheim;
}

function ververs() {
  revalidateTag("catalogus");
  return NextResponse.json({
    ok: true,
    ververst: "catalogus",
    op: new Date().toISOString(),
  });
}

/** WooCommerce stuurt een webhook als POST. */
export async function POST(req: Request) {
  if (!magHet(req)) {
    return NextResponse.json({ ok: false, reden: "geen toegang" }, { status: 401 });
  }
  return ververs();
}

/** Met de hand aanroepen kan ook, dat is makkelijker om te testen. */
export async function GET(req: Request) {
  if (!magHet(req)) {
    return NextResponse.json({ ok: false, reden: "geen toegang" }, { status: 401 });
  }
  return ververs();
}
