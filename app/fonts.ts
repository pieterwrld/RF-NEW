import localFont from "next/font/local";
import { GeistSans } from "geist/font/sans";

/* ==========================================================================
   Commuters Sans.

   Een familie voor de hele site. Het verschil tussen een kop en lopende
   tekst zit nu in het gewicht en de spatiering, niet in een tweede letter.
   Daarom reizen er zes gewichten mee: van 200 voor het dunne werk tot 900
   voor wat moet schreeuwen. Dat is precies wat deze letter sterk maakt,
   want zwaar en dun naast elkaar in dezelfde regel leest als een ontwerp
   en niet als een ongeluk.

   De bestanden staan in de repo en zijn van otf naar woff2 gezet: zes
   gewichten samen zijn zo'n vijftig kilobyte, minder dan de twee families
   die hiervoor meereisden.

   LET OP, dit moet geregeld zijn voordat de winkel live gaat.

   Dit is de Fontspring DEMO van Commuters Sans, licentie "personal use
   only", en die demo is op twee manieren beperkt.

   Ten eerste bevat hij alleen basis-ASCII: geen euroteken en geen enkele
   letter met een accent, dus geen é, ë of ï.

   Ten tweede, en dat is het venijnige: achtentwintig tekens zijn vervangen
   door een minuscuul stempeltje met het woord DEMO erin. Daar zitten de
   cijfer 4, het procentteken, de apostrof, het liggend streepje, de schuine
   streep en de ampersand bij. Een prijs als 149 euro of een korting van
   20 procent zou dus een stempel laten zien in plaats van een teken.

   Daarom staat hieronder een unicode-range. Die laat deze letter alleen de
   tekens zetten die hij goed tekent: letters, de spatie en een handvol
   leestekens. Alles daarbuiten, dus alle cijfers, het euroteken en elk
   accent, pakt de browser bij Geist. Zo verschijnt er nergens een stempel
   en blijven cijfers onderling gelijk.

   Zodra de volledige licentie er is: zet de echte bestanden in deze map,
   haal de unicode-range weg en haal Geist uit de fallback. Verder hoeft er
   niets te veranderen.
   ========================================================================== */

/* De range hieronder dekt: letters, spatie, komma, punt, dubbele punt,
   puntkomma en vraagteken. Bewust zonder cijfers, anders zou de 4 uit een
   ander lettertype komen dan de rest van het getal en dat zie je meteen in
   een prijs. De waarde moet letterlijk in de aanroep staan, want de
   font-loader van Next leest hem tijdens het bouwen en kan geen variabele
   volgen. */

export const commuters = localFont({
  src: [
    { path: "./fonts/CommutersSans-200.woff2", weight: "200", style: "normal" },
    { path: "./fonts/CommutersSans-300.woff2", weight: "300", style: "normal" },
    { path: "./fonts/CommutersSans-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/CommutersSans-600.woff2", weight: "600", style: "normal" },
    { path: "./fonts/CommutersSans-700.woff2", weight: "700", style: "normal" },
    { path: "./fonts/CommutersSans-900.woff2", weight: "900", style: "normal" },
  ],
  variable: "--font-commuters",
  display: "swap",
  preload: true,
  /* Geist vangt alles op wat buiten de range valt. Zonder deze regel zou de
     browser daarvoor naar de systeemletter grijpen, en die verschilt per
     toestel. */
  fallback: ["var(--font-geist-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
  declarations: [
    {
      prop: "unicode-range",
      value: "U+0020, U+002C, U+002E, U+003A-003B, U+003F, U+0041-005A, U+0061-007A",
    },
  ],
});

export const sans = GeistSans;
