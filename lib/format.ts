/* Tekst klaarmaken om op te zoeken.

   Accenten eraf, zodat "hermes" ook "Hermès" vindt en "celadon" ook
   "Céladon". Leestekens eraf, zodat "t-shirt" en "t shirt" hetzelfde
   doen. En de HTML-resten die uit WooCommerce meekomen eruit, want
   zonder dat blijft er uit "Slippers &amp; Sandalen" een los woordje
   "amp" over waar niemand ooit op zoekt.

   Staat hier en niet bij de catalogus, omdat het zoekpaneel in de header
   in de browser draait en dus niets van de serverkant mag aanraken. Zo
   zoeken het paneel en de collectiepagina op precies dezelfde manier;
   stonden ze los, dan toonde het paneel treffers die de pagina erachter
   vervolgens niet vond. Dat was precies wat er misging. */
const PLAT_WEG = /[^\p{L}\p{N}]+/gu;

export function plat(tekst: string): string {
  return tekst
    .toLowerCase()
    .replace(/&(?:amp|quot|lt|gt|nbsp|#\d+);/g, " ")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(PLAT_WEG, " ")
    .trim();
}

/** De zoekterm in losse woorden. Leeg als er niets bruikbaars in staat. */
export function zoekWoorden(term: string): string[] {
  return plat(term).split(" ").filter(Boolean);
}

/** De tekst om in te zoeken, twee keer achter elkaar: met ruimte tussen de
 *  woorden en aan elkaar geplakt. Dat tweede is er voor wie een naam korter
 *  typt dan hij staat: "tshirt" vindt zo ook "T-Shirt", "cp company" ook
 *  C.P. Company en "louisvuitton" ook Louis Vuitton. */
export function hooiberg(...delen: string[]): string {
  const los = plat(delen.join(" "));
  return `${los} ${los.replace(/ /g, "")}`;
}

/** Prijzen komen in centen uit WooCommerce. */
export function euro(cents: number) {
  return "€" + (cents / 100).toFixed(2).replace(".", ",");
}

export function euroShort(cents: number) {
  const v = cents / 100;
  return "€" + (Number.isInteger(v) ? v.toString() : v.toFixed(2).replace(".", ","));
}

export function discount(regular: number, price: number) {
  if (!regular || regular <= price) return 0;
  return Math.round((1 - price / regular) * 100);
}

/** "Stone Island Logo Sweater Black" met merk "Stone Island" wordt
 *  "Logo Sweater Black". Het merk staat er los boven. */
export function stripBrand(name: string, brand: string) {
  if (!brand) return name;
  const n = name.trim();
  if (n.toLowerCase().startsWith(brand.toLowerCase())) {
    const rest = n.slice(brand.length).trim();
    return rest || n;
  }
  return n;
}
