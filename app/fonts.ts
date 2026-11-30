import localFont from "next/font/local";

/* ==========================================================================
   Archivo.

   Een familie voor de hele site, en wel de variabele versie. Dat ene bestand
   van zevenentachtig kilobyte draagt twee assen met zich mee:

     wght   100 tot 900
     wdth    62 tot 125

   Breedte 125 is wat Archivo Expanded heet. Die gebruiken we voor alles wat
   groot is: koppen, het woordmerk, de banden. Breedte 100 is de gewone
   Archivo en draagt de lopende tekst. Het is dus niet twee lettertypes die
   op elkaar moeten lijken, maar een en dezelfde letter die uitrekt. Daardoor
   sluiten een kop en de zin eronder altijd op elkaar aan.

   Het bestand komt uit het npm-pakket van Fontsource, onder de Open Font
   License. Geen Google Fonts in de pagina: dat scheelt een verzoek naar
   buiten en houdt bezoeker-IP's binnen.

   Hiervoor stonden hier Barlow Condensed, Geist en een demo van Commuters
   Sans. Die demo miste het euroteken en elk accent, en verving achtentwintig
   tekens door een stempeltje. Archivo heeft gewoon alles: 230 tekens, met
   euro, é en ë. Een prijs klopt nu zonder trucs.
   ========================================================================== */

export const archivo = localFont({
  src: [
    {
      path: "../node_modules/@fontsource-variable/archivo/files/archivo-latin-standard-normal.woff2",
      weight: "100 900",
      style: "normal",
    },
    {
      path: "../node_modules/@fontsource-variable/archivo/files/archivo-latin-standard-italic.woff2",
      weight: "100 900",
      style: "italic",
    },
  ],
  variable: "--font-archivo",
  display: "swap",
  preload: true,
  fallback: ["ui-sans-serif", "system-ui", "Segoe UI", "Roboto", "sans-serif"],
  /* Zonder dit bereik weet de browser niet dat de breedte-as bestaat en
     blijft font-stretch zonder gevolg. */
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
});
