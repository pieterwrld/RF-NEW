import { NextResponse } from "next/server";
import { WP } from "@/lib/wp";

/* ==========================================================================
   De stand van één bestelling, voor de bedankpagina.

   Waarom dit er is en de browser niet rechtstreeks bij WordPress
   aanklopt: dat werkt niet betrouwbaar. De CDN van Hostinger staat voor
   WordPress en bewaart het antwoord zonder de CORS-kop, en hij varieert
   niet op Origin. Dus de ene keer krijgt de browser de kop wel en de
   andere keer niet, en dan weigert hij. Nagemeten in een echte browser
   op de live site: "has been blocked by CORS policy". Dat is niets om
   een klant die net betaald heeft aan over te laten.

   Via onze eigen server is het verzoek niet eens cross-origin, dus komt
   het probleem niet voor.

   Over de bestelsleutel: die is de toegang tot deze bestelling. Hij gaat
   hiervandaan alleen naar WordPress en nergens anders heen, en hij komt
   in geen enkele logregel terecht; ook niet als er iets misgaat. Daarom
   staat er in de foutafhandeling hieronder nergens de URL of de sleutel,
   alleen wát er misging.
   ========================================================================== */

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(verzoek: Request) {
  const url = new URL(verzoek.url);
  const bestelling = (url.searchParams.get("bestelling") ?? "").trim();
  const sleutel = (url.searchParams.get("sleutel") ?? "").trim();

  if (!/^\d{1,12}$/.test(bestelling) || !/^[\w-]{6,64}$/.test(sleutel)) {
    return NextResponse.json({ fout: "onvolledig" }, { status: 400 });
  }

  try {
    const res = await fetch(
      `${WP}/wp-json/opuspro/v1/order/${bestelling}?key=${encodeURIComponent(sleutel)}`,
      { headers: { accept: "application/json" }, cache: "no-store" }
    );

    if (res.status === 403 || res.status === 404) {
      return NextResponse.json({ fout: "onbekend" }, { status: 404 });
    }
    if (!res.ok) {
      /* Geen URL en geen sleutel in het log; alleen de code. */
      console.warn("[bestelstand] WooCommerce gaf", res.status);
      return NextResponse.json({ fout: "nog-niet" }, { status: 503 });
    }

    const d = (await res.json()) as {
      order_number?: string | number;
      status?: string;
      paid?: boolean;
      total?: string | number;
      currency?: string;
    };

    /* Alleen doorgeven wat de pagina nodig heeft. */
    return NextResponse.json(
      {
        nummer: String(d.order_number ?? bestelling),
        status: String(d.status ?? ""),
        betaald: d.paid === true,
        totaal: d.total ?? null,
        munt: d.currency ?? "EUR",
      },
      { headers: { "cache-control": "no-store" } }
    );
  } catch {
    console.warn("[bestelstand] WooCommerce niet bereikbaar");
    return NextResponse.json({ fout: "nog-niet" }, { status: 503 });
  }
}
