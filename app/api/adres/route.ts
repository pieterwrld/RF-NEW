import { NextResponse } from "next/server";

/* ==========================================================================
   Adres zoeken, terwijl iemand typt.

   Dit gaat naar de Locatieserver van het Kadaster: de officiële
   adressenlijst van Nederland, gratis en zonder sleutel. Je typt een
   straatnaam en een huisnummer en krijgt het echte adres terug, met
   postcode en woonplaats erbij.

   Dat scheelt de bezoeker twee velden, en een adres uit het register
   bevat geen typefouten. Dat laatste merk je pas als er een pakket
   terugkomt.

   Alleen Nederland. Voor België en Duitsland geeft dit niets terug en
   vult de bezoeker het zelf in, zonder dat hij merkt dat er iets anders
   gebeurt.
   ========================================================================== */

const BRON = "https://api.pdok.nl/bzk/locatieserver/search/v3_1";

export const runtime = "nodejs";

type Doc = {
  weergavenaam?: string;
  straatnaam?: string;
  huis_nlt?: string;
  postcode?: string;
  woonplaatsnaam?: string;
};

export async function GET(verzoek: Request) {
  const url = new URL(verzoek.url);
  const vraag = (url.searchParams.get("q") ?? "").trim();
  const pc = (url.searchParams.get("pc") ?? "").replace(/\s+/g, "").toUpperCase();
  const nr = (url.searchParams.get("nr") ?? "").trim();

  /* Twee manieren om het te vragen: op postcode plus huisnummer, of op
     wat er is ingetypt. Het eerste geeft één adres, het tweede een
     lijstje om uit te kiezen. */
  let zoekterm = "";
  if (/^\d{4}[A-Z]{2}$/.test(pc) && /^\d{1,5}$/.test(nr)) {
    zoekterm = `postcode:${pc} and huisnummer:${nr}`;
  } else if (vraag.length >= 3) {
    zoekterm = vraag;
  } else {
    return NextResponse.json({ treffers: [] });
  }

  const zoek = new URL(`${BRON}/free`);
  zoek.searchParams.set("q", zoekterm);
  zoek.searchParams.set("fq", "type:adres");
  zoek.searchParams.set("fl", "weergavenaam,straatnaam,huis_nlt,postcode,woonplaatsnaam");
  zoek.searchParams.set("rows", vraag ? "6" : "1");

  try {
    const res = await fetch(zoek, {
      headers: { accept: "application/json" },
      /* Een week bewaren. Adressen veranderen niet, en zo belasten we de
         service van het Kadaster niet bij elke toetsaanslag. */
      next: { revalidate: 604800 },
    });
    if (!res.ok) return NextResponse.json({ treffers: [] });
    const data = (await res.json()) as { response?: { docs?: Doc[] } };

    const treffers = (data.response?.docs ?? [])
      .filter((d) => d.straatnaam && d.woonplaatsnaam)
      .map((d) => ({
        /* Wat in het straatveld komt te staan. */
        adres: [d.straatnaam, d.huis_nlt].filter(Boolean).join(" "),
        postcode: (d.postcode ?? "").toUpperCase(),
        plaats: d.woonplaatsnaam ?? "",
        /* Wat er in de lijst staat om uit te kiezen. */
        label: d.weergavenaam ?? "",
      }));

    return NextResponse.json({ treffers });
  } catch (e) {
    /* Ligt de service er even uit, dan merkt de bezoeker daar niets van:
       hij vult het adres gewoon zelf in. */
    console.warn("[adres]", e);
    return NextResponse.json({ treffers: [] });
  }
}
