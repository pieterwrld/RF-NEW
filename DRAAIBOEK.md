# Draaiboek: van WordPress naar de headless frontend

Dit is het stappenplan om `ryanfashionshop.com` naar Vercel te verhuizen
zonder dat de winkel een minuut uit de lucht gaat. Lees het een keer helemaal
door voordat je aan stap 1 begint.

## Wat er nu staat

| Onderdeel | Waar | Verandert |
|---|---|---|
| Producten, prijzen, voorraad, varianten | WooCommerce | nee, blijft de bron |
| Bestellingen, klanten, mails | WooCommerce | nee |
| Betalen via iDEAL (`opuspro_ideal`) | WooCommerce | nee |
| Verzendlabels (MyParcel) | WooCommerce | nee |
| Nieuwsbrief en flows (Klaviyo) | WordPress | alleen het domein |
| Teksten, beelden, volgorde, maattabellen | beheerpaneel op `/beheer` | ja, nieuw |
| Etalage, categorie- en productpagina's | Next.js op Vercel | ja, nieuw |

De frontend **leest** alleen uit WooCommerce, via de publieke Store API. Er
gaat geen enkel verzoek naar binnen dat iets wijzigt.

## Waarom deze volgorde

Twee dingen moeten kloppen voordat je het hoofddomein omzet:

1. **WordPress moet al op zijn eigen subdomein werken.** Zet je het domein om
   voordat je dat getest hebt, dan staat de winkel stil terwijl je zoekt.
2. **De checkout moet de winkelwagen kunnen overnemen.** Dat lukt pas netjes
   als frontend en WordPress onder hetzelfde hoofddomein hangen, want dan
   mogen ze een cookie delen op `.ryanfashionshop.com`. Op `vercel.app` is
   alles cross-origin en draagt de sessie niet over.

---

## Stap 1 — WordPress bereikbaar maken op `wp.ryanfashionshop.com`

Nog niets omzetten: het subdomein komt er alleen bij.

1. In Hostinger: voeg `wp.ryanfashionshop.com` toe als alias of extra domein
   dat naar dezelfde WordPress-installatie wijst.
2. Vraag een SSL-certificaat aan voor het subdomein.
3. Controleer dat `https://wp.ryanfashionshop.com/wp-json/wc/store/v1/products?per_page=1`
   een product teruggeeft.

Op dit moment zijn beide adressen bruikbaar en is er nog niets veranderd voor
je klanten.

## Stap 2 — De frontend naar het subdomein laten kijken

In de code staat de host op één plek. Zet in `lib/woo.ts`, `lib/cats.ts` en
`data/content.json` de host om naar `wp.ryanfashionshop.com`, of beter: zet
hem in een omgevingsvariabele zodat je kunt wisselen zonder code te wijzigen.

Daarna een deploy, en controleren dat de preview nog steeds alle artikelen
toont en niet op de terugvalset draait. In het buildlog mag
`[catalogus] terugval op noodset` niet voorkomen.

## Stap 3 — De checkout koppelen

De klant stelt zijn winkelwagen samen op de nieuwe site en rekent af op
WooCommerce. Dat houdt iDEAL, de orderafhandeling, de bevestigingsmails,
MyParcel en Klaviyo precies zoals ze nu werken.

Technisch:

1. De frontend bouwt de winkelwagen via `POST /wc/store/v1/cart/add-item` en
   bewaart de `Cart-Token` die terugkomt.
2. Bij het afrekenen stuur je de klant naar
   `https://wp.ryanfashionshop.com/checkout/`, met dezelfde sessie.
3. Zet in `wp-config.php` de cookiedomeinen op het hoofddomein, zodat de
   sessie geldig is op zowel de frontend als WordPress:

   ```php
   define( 'COOKIE_DOMAIN', '.ryanfashionshop.com' );
   define( 'COOKIEPATH', '/' );
   define( 'SITECOOKIEPATH', '/' );
   ```

> Dit werkt pas echt zodra stap 4 is gedaan. Daarvoor zitten frontend en
> WordPress op verschillende domeinen en worden de cookies als van derden
> behandeld. Test de checkout dus na de domeinomzetting, met een echte
> bestelling van een paar euro die je daarna terugboekt.

## Stap 4 — Het hoofddomein omzetten

Doe dit op een rustig moment, niet op vrijdagavond en niet tijdens een actie.

1. Zet in WordPress onder *Instellingen → Algemeen* zowel het WordPress-adres
   als het site-adres op `https://wp.ryanfashionshop.com`.
2. Draai een zoek-en-vervang over de database van `https://ryanfashionshop.com`
   naar `https://wp.ryanfashionshop.com`, met een tool die geserialiseerde
   data begrijpt (WP-CLI: `wp search-replace --precise --recurse-objects`).
   Maak eerst een back-up.
3. Zet de DNS van het hoofddomein om naar Vercel: een A-record op het IP dat
   Vercel geeft, plus het `www`-CNAME.
4. Voeg `ryanfashionshop.com` toe als domein bij het Vercel-project.
5. Leg omleidingen aan van de oude WordPress-URL's naar de nieuwe, zodat je
   posities in Google niet weglopen. Let op `/product/...`,
   `/product-category/...`, `/winkelwagen`, `/afrekenen` en `/mijn-account`.

## Stap 5 — Nalopen na de omzetting

- [ ] Een echte bestelling plaatsen en betalen met iDEAL
- [ ] Bevestigingsmail komt aan bij klant én winkel
- [ ] De bestelling staat in WooCommerce met de juiste regels en prijs
- [ ] MyParcel maakt een label aan
- [ ] Klaviyo ontvangt het event
- [ ] De Facebook-pixel en Google Analytics meten op het nieuwe domein
- [ ] `/wp-admin` werkt op het subdomein
- [ ] Oude productlinks leiden door naar de nieuwe
- [ ] `robots.txt` en de sitemap wijzen naar het hoofddomein
- [ ] Het subdomein staat op `noindex`, anders concurreer je met jezelf

## Terugdraaien

Gaat er iets mis, dan zet je de DNS van het hoofddomein terug naar Hostinger
en draai je de zoek-en-vervang terug naar `https://ryanfashionshop.com`.
Zolang stap 1 goed is gedaan staat de volledige WordPress-installatie er nog,
ongewijzigd. Houd de TTL van je DNS-records in de dagen vóór de omzetting
laag (300 seconden), dan is een terugdraai binnen minuten zichtbaar.

## Wat je per se niet moet doen

- De database overzetten of producten dupliceren naar een eigen database.
  WooCommerce blijft de bron; twee lijsten lopen altijd uit de pas.
- Het hoofddomein omzetten voordat de checkout op het subdomein getest is.
- De zoek-en-vervang met een gewone SQL-query doen. WordPress bewaart
  geserialiseerde arrays waarin de tekstlengte is meegeschreven; een domme
  vervanging breekt die stilletjes.
