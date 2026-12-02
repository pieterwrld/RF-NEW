import { NextResponse } from "next/server";

/* ==========================================================================
   Adres opzoeken bij postcode en huisnummer.

   Dit gaat naar de Locatieserver van het Kadaster: de officiële
   adressenlijst van Nederland, gratis en zonder sleutel. Twee velden
   invullen scheelt een bezoeker drie, en een straatnaam die uit het
   register komt bevat geen typefouten. Dat laatste merk je pas als er
   een pakket terugkomt.

   Alleen Nederland; voor België en Duitsland vult de bezoeker het zelf
   in, en dat is precies wat er dan ook gebeurt: dit adres antwoordt dan
   gewoon leeg en het formulier doet verder niets anders.
   ========================================================================== */

const BRON = "https://api.pdok.nl/bzk/locatieserver/search/v3_1/free";

export const runtime = "nodejs";

export async function GET(verzoek: Request) {
  const url = new URL(verzoek.url);
  const pc = (url.searchParams.get("pc") ?? "").replace(/\s+/g, "").toUpperCase();
  const nr = (url.searchParams.get("nr") ?? "").trim();

  if (!/^\d{4}[A-Z]{2}$/.test(pc) || !/^\d{1,5}$/.test(nr)) {
    return NextResponse.json({ gevonden: false }, { status: 200 });
  }

  const zoek = new URL(BRON);
  zoek.searchParams.set("q", `postcode:${pc} and huisnummer:${nr}`);
  zoek.searchParams.set("fq", "type:adres");
  zoek.searchParams.set("fl", "straatnaam,woonplaatsnaam,postcode,huis_nlt");
  zoek.searchParams.set("rows", "1");

  try {
    const res = await fetch(zoek, {
      headers: { accept: "application/json" },
      /* Een week bewaren: adressen veranderen niet, en zo belasten we de
         service van het Kadaster niet bij elke toetsaanslag. */
      next: { revalidate: 604800 },
    });
    if (!res.ok) return NextResponse.json({ gevonden: false }, { status: 200 });
    const data = (await res.json()) as {
      response?: { docs?: { straatnaam?: string; woonplaatsnaam?: string }[] };
    };
    const d = data.response?.docs?.[0];
    if (!d?.straatnaam || !d?.woonplaatsnaam) {
      return NextResponse.json({ gevonden: false }, { status: 200 });
    }
    return NextResponse.json({
      gevonden: true,
      straat: d.straatnaam,
      plaats: d.woonplaatsnaam,
    });
  } catch (e) {
    /* Ligt de service er even uit, dan merkt de bezoeker daar niets van:
       hij vult het adres gewoon zelf in. */
    console.warn("[adres]", e);
    return NextResponse.json({ gevonden: false }, { status: 200 });
  }
}
