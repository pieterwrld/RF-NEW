import { NextResponse } from "next/server";
import { getCatalog } from "@/lib/woo";

/* ==========================================================================
   De prijs van nu, voor de artikelen die iemand in zijn winkelwagen heeft.

   Waarom dit bestaat: de winkelwagen staat in de browser en bewaart de
   prijs van het moment waarop je iets erin legde. Dat was handig, want dan
   hoeft de wagen niets op te halen, maar het klopt niet meer zodra de prijs
   verandert. Zet je een artikel in de sale, dan blijft het bij iemand die
   het er al in had voor de oude prijs staan, en pas bij het afrekenen komt
   het echte bedrag tevoorschijn, want dat komt van WooCommerce.

   Precies dat werd gemeld: een vest van 109,99 dat 59,99 kostte, en je zag
   die 59,99 pas op de kassa.

   Dit adres geeft daarom per artikel wat het nu kost. Klein antwoord, en
   het leest uit dezelfde catalogus die de rest van de winkel gebruikt, dus
   het kost geen extra verzoek aan WooCommerce.
   ========================================================================== */

/* Altijd vers. De catalogus zelf zit in de cache, dus dit kost een paar
   tientallen milliseconden, en een winkelwagen met een verkeerde prijs is
   erger dan een functie-aanroep. */
export const dynamic = "force-dynamic";

/** Niet meer dan dit per keer. Een winkelwagen is geen catalogus. */
const MAX = 50;

export type Prijsregel = {
  id: number;
  /** Wat het nu kost, in centen. */
  prijs: number;
  /** De doorgestreepte prijs, gelijk aan `prijs` als er geen korting is. */
  regulier: number;
  /** Staat het artikel niet meer in de catalogus. Dan laten we de regel
   *  met rust: iemands winkelwagen stilletjes leegmaken is erger dan een
   *  prijs die een uur oud is. */
  weg?: true;
};

export async function GET(req: Request) {
  const ruw = new URL(req.url).searchParams.get("ids") ?? "";
  const ids = [
    ...new Set(
      ruw
        .split(",")
        .map((s) => Number(s.trim()))
        .filter((n) => Number.isInteger(n) && n > 0)
    ),
  ].slice(0, MAX);

  if (!ids.length) return NextResponse.json([]);

  const { products } = await getCatalog();
  const bij = new Map(products.map((p) => [p.id, p]));

  const uit: Prijsregel[] = ids.map((id) => {
    const p = bij.get(id);
    if (!p) return { id, prijs: 0, regulier: 0, weg: true };
    return { id, prijs: p.price, regulier: p.regular };
  });

  return NextResponse.json(uit, {
    headers: { "cache-control": "no-store" },
  });
}
