# Draaiboek: ryanfashionshop.com naar de nieuwe site

Lees dit een keer helemaal door voordat je begint. De winkel verkoopt
elke dag, dus de volgorde is belangrijker dan de snelheid.

## Waar we nu staan

| | |
|---|---|
| Nieuwe site | `new.ryanfashionshop.com`, draait op Vercel |
| WordPress | `ryanfashionshop.com`, bij Hostinger, onaangeroerd |
| Producten, prijzen, voorraad | live uit WooCommerce, 855 van de 856 |
| Bestellingen, iDEAL, mails, MyParcel, Klaviyo | WooCommerce, blijft zo |
| Hoofddomein in Vercel | staat klaar, DNS wijst er nog niet heen |

De nieuwe site **leest** alleen uit WooCommerce. Er gaat geen enkel
verzoek naartoe dat iets verandert, behalve een bestelling.

## Het idee in één zin

WordPress verhuist naar `wp.ryanfashionshop.com` en blijft daar gewoon
draaien zoals hij draait; het hoofddomein gaat naar de nieuwe site. Je
Elementor-pagina's, je admin, je bestellingen en je gateway blijven
bestaan, alleen op een ander adres.

---

## Stap 1 — WordPress bereikbaar maken op `wp.ryanfashionshop.com`

**Dit is het enige dat ik niet voor je kan doen.** Alles hierna hangt
hiervan af.

In Hostinger (hPanel):

1. Ga naar **Domeinen → Subdomeinen**.
2. Maak `wp` aan onder `ryanfashionshop.com`.
3. **Belangrijk:** zet de documentroot op dezelfde map als het
   hoofddomein, meestal `public_html`. Dus niet op een nieuwe lege map.
   Het moet dezelfde WordPress-installatie zijn, geen tweede.
4. Ga naar **Beveiliging → SSL** en vraag een certificaat aan voor
   `wp.ryanfashionshop.com`.

Verander in WordPress zelf nog **niets**. Je winkel blijft gewoon op
`ryanfashionshop.com` draaien en verkopen.

**Klaar als dit werkt:**

```bash
curl -s "https://wp.ryanfashionshop.com/wp-json/wc/store/v1/products?per_page=1&_fields=slug"
```

Dat hoort een product terug te geven. Zeg het zodra dat zo is.

## Stap 2 — De nieuwe site naar het subdomein laten kijken

Dit doe ik. Eén instelling in Vercel (`WP_HOST=wp.ryanfashionshop.com`)
en een nieuwe versie. Daarna loop ik na of alle 855 artikelen er nog
staan, of de foto's laden en of de kassa de winkelwagen nog aanneemt.

Voor je klanten verandert er nog steeds niets.

## Stap 3 — De TTL van het domein omlaag

Nog in Hostinger, bij de DNS-instellingen van `ryanfashionshop.com`: zet
de TTL van de A-records op **300 seconden**.

Waarom: de TTL bepaalt hoelang de rest van de wereld het oude antwoord
onthoudt. Staat hij op een uur, dan duurt terugdraaien ook een uur. Op
vijf minuten ben je binnen vijf minuten terug waar je was.

Wacht daarna één keer de oude TTL af voordat je stap 4 doet. Staat hij nu
op 14400, dan is dat vier uur. Dat is saai maar het is je vangnet.

## Stap 4 — Het omzetten zelf

Doe dit op een rustig moment, niet op zaterdagmiddag. Twee dingen, vlak
na elkaar.

**4a. In WordPress, in `wp-config.php`**, boven de regel
`/* That's all, stop editing! */`:

```php
define( 'WP_HOME',    'https://wp.ryanfashionshop.com' );
define( 'WP_SITEURL', 'https://wp.ryanfashionshop.com' );
```

In `wp-config.php` en niet in Instellingen → Algemeen, om twee redenen:
het werkt meteen, en je draait het terug door twee regels weg te halen.
Via de instellingenpagina kun je jezelf buitensluiten.

**4b. In Hostinger, de DNS van `ryanfashionshop.com`:**

| Type | Naam | Waarde | TTL |
|---|---|---|---|
| A | `@` | `216.150.1.1` | 300 |
| A | `@` | `216.150.16.1` | 300 |
| CNAME | `www` | `e269bf90b3539ddb.vercel-dns-016.com.` | 300 |

De bestaande A-records van het hoofddomein (`148.135.128.126` en
`92.112.198.240`) haal je weg. **Het record van `wp` laat je staan**,
anders is WordPress nergens meer.

Binnen een paar minuten staat de nieuwe site op `ryanfashionshop.com`.
Vercel regelt het certificaat zelf.

## Stap 5 — Nalopen

Dit doe ik, en ik zeg precies wat ik zie:

- de nieuwe site op het hoofddomein, met certificaat;
- alle 855 artikelen, met prijzen en voorraad;
- `wp.ryanfashionshop.com/wp-admin` werkt en stuurt niet in een kringetje;
- de oude adressen komen goed uit: `/shop`, `/product-category/...`,
  `/over-ons`, `/verzendbeleid`, `/retourbeleid`, `/privacybeleid`,
  `/algemene-voorwaarden`, `/faq`;
- de foto's: alles onder `/wp-content/...` blijft werken, want dat halen
  wij bij WordPress op en leveren we onder het oude adres;
- de terugmeldingen van de betaalprovider: `/wc-api/...`, `/?wc-api=...`
  en `/wp-json/...` gaan door naar WordPress.

## Stap 6 — De dingen die buiten je site staan

Deze weten niet dat je bent verhuisd en moeten een zetje:

- **OpusPro.** De terugkeer- en meldadressen in je account. Als ze op
  `ryanfashionshop.com` staan werkt het nog, want wij geven die adressen
  door, maar netter is het ze op `wp.ryanfashionshop.com` te zetten.
- **Klaviyo.** De webhooks staan op WooCommerce-niveau en blijven werken.
  Het domein in je Klaviyo-account zelf wil je bijwerken.
- **MyParcel.** Controleer of de koppeling nog bestellingen ophaalt.
- **De verversings-webhook.** Die wijst nu naar
  `rf-test-acme-b883.vercel.app`. Dat werkt, maar ik zet hem om naar het
  echte domein.
- **Google Search Console.** Voeg het domein opnieuw toe en dien de
  nieuwe sitemap in. De omleidingen die wij serveren vertellen Google
  waar alles heen is.
- **Je advertenties en je TikTok-bio**, als daar diepe links in staan.

## Stap 7 — De kassa

De eerste bestellingen lopen gewoon door onze kassa naar dezelfde iDEAL.
Er zit een vangnet in: komt er om wat voor reden ook geen betaallink
terug van de gateway, dan gaat de klant naar de eigen betaalpagina van
WooCommerce voor zijn eigen bestelling. Hij betaalt dan via de weg die de
winkel al jaren gebruikt.

Doe zodra het kan één bestelling van een paar euro en boek hem terug. In
het beheerpaneel onder **Koppeling** zie je hem binnenkomen, met de
betaalstatus en met `store-api` in de kolom Via, zodat je weet dat hij
van de nieuwe site kwam.

## Als het misgaat

Zet de A-records terug op `148.135.128.126` en `92.112.198.240` en haal
de twee regels uit `wp-config.php`. Met een TTL van 300 ben je binnen
vijf minuten terug op de oude situatie, met alles erop en eraan. Er is in
WordPress niets weggegooid en niets overgeschreven.
