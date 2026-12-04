/* ==========================================================================
   De sleutel waarop een maat en een WooCommerce-variant elkaar vinden.

   Staat apart en niet in lib/woo.ts, want dat bestand is server-only en
   de maatknoppen op een kaart en op de productpagina staan in de browser.
   Beide kanten moeten dezelfde sleutel gebruiken, anders komt er geen
   variantnummer mee naar WooCommerce en weigert die de winkelwagen.

   WooCommerce zet op een variant de slug van de maatterm, en in de lijst
   met termen de naam. Meestal is dat hetzelfde zodra je het klein maakt
   ("XXL" tegenover "xxl"), maar niet altijd. Op deze winkel liepen zes
   artikelen daarop mis:

     Moncler Maya Jacket Kids ... term "1-2 jaar"  variant "1-2-jaar"
     Dior Oblique Belt ........ term "100 cm"      variant "100-cm"

   Die waren daardoor niet te bestellen: je koos een maat, er ging geen
   variantnummer mee, en de kassa zei dat je winkelwagen verlopen was.
   ========================================================================== */

export function maatSleutel(maat: string): string {
  return maat
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
