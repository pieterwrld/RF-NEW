/* ==========================================================================
   WordPress levert zijn teksten met HTML-tekens erin: "Sieraden &amp;
   Horloges", een aanhalingsteken als &#8217;, een streepje als &#8211;.
   In een webpagina worden die normaal weer omgezet, maar wij zetten ze in
   een attribuut, in een knop of in een lijst, en dan blijft die code
   gewoon staan. Dat stond zo op de collectiepagina en in het
   beheerpaneel.

   Hier gaan ze er in één keer uit, bij het inlezen, zodat we er verderop
   niet meer aan hoeven te denken.
   ========================================================================== */

const NAMEN: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  hellip: "…",
  ndash: "–",
  mdash: "—",
  rsquo: "’",
  lsquo: "‘",
  ldquo: "“",
  rdquo: "”",
  eacute: "é",
  egrave: "è",
  euml: "ë",
  iuml: "ï",
  ouml: "ö",
  uuml: "ü",
  ccedil: "ç",
  deg: "°",
  euro: "€",
};

/** Haalt HTML-tekens uit een tekst. Twee rondes, want WooCommerce codeert
 *  soms dubbel: "&amp;amp;" moet "&" worden en niet "&amp;". */
export function leesbaar(tekst: string): string {
  if (!tekst || !tekst.includes("&")) return tekst;
  let uit = tekst;
  for (let ronde = 0; ronde < 2; ronde++) {
    if (!uit.includes("&")) break;
    uit = uit
      .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
      .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
      .replace(/&([a-z]+);/gi, (heel, naam) => NAMEN[naam.toLowerCase()] ?? heel);
  }
  return uit;
}
