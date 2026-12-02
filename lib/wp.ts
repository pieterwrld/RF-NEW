/* ==========================================================================
   Waar WordPress staat.

   Eén plek, zodat de verhuizing van `ryanfashionshop.com` naar
   `wp.ryanfashionshop.com` een instelling is en geen code-wijziging. Zet
   `WP_HOST` in Vercel en de hele site kijkt mee; laat je hem leeg, dan
   blijft alles bij het oude.

   Waarom dit ertoe doet: zodra het hoofddomein naar ons wijst, bestaat
   `ryanfashionshop.com/wp-json` niet meer en is `ryanfashionshop.com/
   wp-content/uploads/...` geen foto meer maar een 404. Alles wat naar
   WordPress wijst moet dus op datzelfde moment mee. Dat kan niet half.
   ========================================================================== */

/** De host waar WordPress draait, zonder schema.
 *
 *  Twee namen, met opzet. `WP_HOST` is voor de server. Code die in de
 *  browser belandt krijgt alleen variabelen te zien die met
 *  NEXT_PUBLIC_ beginnen; zonder die tweede zou een paar foto-adressen
 *  in het menu terugvallen op het oude domein. */
export const WP_HOST = (
  process.env.NEXT_PUBLIC_WP_HOST ||
  process.env.WP_HOST ||
  "ryanfashionshop.com"
).replace(/^https?:\/\//, "");

/** De volledige basis van WordPress. */
export const WP = `https://${WP_HOST}`;

/** De Store API van WooCommerce. */
export const STORE_API = `${WP}/wp-json/wc/store/v1`;

/** Waar de mediabestanden staan. */
export const UPLOADS = `${WP}/wp-content/uploads/`;

/** Zet een oude, vastgelegde link naar WordPress om naar de huidige host.
 *
 *  In het beheerpaneel en in `content.json` staan volledige adressen van
 *  foto's, ooit ingevoerd toen WordPress nog op het hoofddomein stond.
 *  Die hoeven we niet allemaal na te lopen: hier worden ze onderweg
 *  omgezet. */
export function wpUrl(url: string): string {
  if (!url) return url;
  return url.replace(
    /^https?:\/\/(?:www\.)?ryanfashionshop\.com(?=\/)/i,
    WP
  );
}

/** De eigen betaalpagina van WooCommerce voor een bestaande bestelling.
 *
 *  Dit is het vangnet. Onze kassa maakt de bestelling aan en krijgt
 *  normaal de link naar iDEAL terug. Blijft die link uit, om wat voor
 *  reden dan ook, dan staat de bestelling er wel maar kan de klant niet
 *  betalen. Dat is het ergste wat er kan gebeuren: hij is al door het
 *  hele formulier heen.
 *
 *  Dit adres is standaard WooCommerce en werkt altijd: de klant komt op
 *  de vertrouwde betaalpagina van de winkel, met zijn eigen bestelling
 *  erin, en rekent daar af via dezelfde gateway. Niet mooi, wel betaald.
 */
export function betaalPagina(orderId: number, orderKey: string): string {
  return `${WP}/checkout/order-pay/${orderId}/?pay_for_order=true&key=${encodeURIComponent(orderKey)}`;
}

/* Parijs, niet Washington. De winkel draait bij Hostinger in Europa en
   de klanten zitten hier; elke aanvraag die eerst de oceaan over moet
   kost twee keer een paar honderd milliseconden. In vercel.json staat
   cdg1 en in de projectinstellingen ook, zodat het ook geldt voor wat
   daar los van wordt gebouwd. */
