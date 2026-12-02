# De koppeling met WooCommerce

Wat er al werkt, wat er nog ontbreekt, en wat ik daarvoor van jou nodig
heb. Alles hieronder is nagemeten op `ryanfashionshop.com` zelf, niet
aangenomen.

## Kort antwoord op je vraag

**Je hoeft me geen SSH te geven.** Voor niets van wat hieronder staat.
SSH komt pas in beeld bij de domeinverhuizing, en dat is een latere stap.

**De Store API hoef je ook niet aan te zetten.** Die staat al open en
wordt al gebruikt. Daar is geen sleutel voor nodig; het is dezelfde
publieke laag waar de winkel zelf op draait.

Wat ik wél nodig heb staat onderaan, en het is korter dan je denkt.

## Wat er nu al echt gekoppeld is

Dit draait vandaag, zonder enige sleutel:

| | |
|---|---|
| Producten, namen, omschrijvingen | live uit WooCommerce |
| Prijzen, inclusief afgeprijsd | live |
| Voorraad per artikel | live |
| Voorraad **per maat** | live, via de varianten |
| Categorieën en merken | live |
| Foto's | live |

Pas je in WordPress een prijs aan, dan staat die binnen een uur op de
nieuwe site. Wil je het meteen zien: in het beheerpaneel staat nu een
knop **Nu verversen**. Wil je het automatisch, zie "Wat ik van je nodig
heb", punt 2.

De winkel is dus geen kopie en geen export. WooCommerce blijft de bron
en wordt nooit overschreven.

## De kassa staat er

De knop Afrekenen werkt. Hij gaat niet meer naar de oude winkel met een
ander thema, een andere kop en een andere voet, maar naar `/afrekenen` op
de nieuwe site: onze eigen pagina, zonder menu en zonder zoekbalk, want
wie gaat betalen moet niet meer worden weggeleid.

Wat er onder water gebeurt:

1. Onze server legt je wagen bij WooCommerce neer, met de variant-id van
   elke maat, dus de juiste maat van het juiste artikel.
2. Je vult je adres in; WooCommerce rekent verzending en btw uit.
3. Je drukt op betalen; WooCommerce maakt de bestelling aan en stuurt je
   door naar iDEAL.

De bestelling komt dus gewoon in WooCommerce terecht. Bevestigingsmail,
MyParcel en Klaviyo blijven werken zoals ze werkten. Aan WordPress is
niets veranderd.

**De bedragen komen uit WooCommerce en worden door ons nooit nagerekend.**
Wat er op het scherm staat is wat er wordt afgeschreven. Zou ik de btw of
de verzendkosten zelf uitrekenen, dan is het wachten op de dag dat die
twee uit elkaar lopen.

### Wat ik heb nagelopen

| | |
|---|---|
| Wagen overdragen, juiste maat | werkt |
| Voorraadgrens | werkt (2 op voorraad = geen 15 in de wagen) |
| Verzending Nederland | € 9,99 PostNL |
| Verzending België | € 14,99 BPost |
| Verzending Duitsland | € 14,99 DHL |
| Postcode die niet bij het land past | nette melding in plaats van een foutcode |
| Betaalmethode | `opuspro_ideal`, de enige die de winkel aanbiedt |
| Op mobiel | eigen balk onderin met bedrag en knop |

### Twee dingen die je moet weten

**1. Er is géén gratis verzending.** Dat is het enige wat ik onderweg
echt ben tegengekomen. De site beloofde overal "gratis verzending vanaf
€ 250, daaronder € 4,95". WooCommerce rekent € 9,99 binnen Nederland,
ongeacht het bedrag; op een bestelling van € 215,99 kwam er gewoon € 9,99
bij. Er staat geen gratis-verzendregel in je winkel.

Ik heb die belofte overal weggehaald en vervangen door wat er echt
gebeurt, want zodra het afrekenen openstaat ziet een klant anders € 9,99
nadat hem € 4,95 is beloofd, en dat is erger dan een lelijke zin.

Wil je die gratis verzending wél, dan is dat een regel die je in
WooCommerce aanzet (Verzending → zone Nederland → Gratis verzending, met
een minimumbedrag). Zeg het als je dat doet, dan zet ik `freeShipping` in
het beheerpaneel weer op € 250 en komt de balk "nog zoveel tot gratis
verzending" vanzelf terug.

**2. De bedankpagina is nog die van WooCommerce.** Na iDEAL stuurt de
betaalprovider de klant terug naar `ryanfashionshop.com/checkout-2/
order-received/...`, en dat is het oude thema. Die terugkeer-URL bouwt de
gateway zelf; die kan ik niet omleggen zonder in WordPress te zijn. Zodra
het domein verhuisd is valt dat vanzelf op zijn plek. Wil je het eerder,
dan is er één regel in WordPress voor nodig en dat is precies wat je nu
niet wil.

## Wat er nog niet is nagelopen

Eén ding, en dat kan ik niet alleen: **of iDEAL langs deze weg netjes
doorstuurt naar de bank.** De winkel meldt `opuspro_ideal` als
betaalmethode en de bestelling wordt aangemaakt, maar of de provider ook
een betaal-URL teruggeeft weet ik pas als er één echte bestelling is
geplaatst. Daarom staat die hieronder.

## Wat ik van je nodig heb

### 1. Niets, voor de catalogus

Die loopt al. Prijzen, voorraad, maten, foto's: allemaal live.

### 2. Vijf minuten in WordPress, als je wil dat prijzen meteen doorkomen

Nu ververst de site elk uur vanzelf, en er is een knop in het
beheerpaneel. Wil je dat een prijswijziging binnen seconden zichtbaar is,
dan maak je in WordPress onder **WooCommerce → Instellingen →
Geavanceerd → Webhooks** een webhook aan:

- Onderwerp: *Product bijgewerkt*
- Afleverings-URL: `https://<onze-site>/api/ververs?geheim=<het geheim>`

Dat is een instelling in de beheerschermen. Er verandert niets aan je
site, je thema of je database, en je Elementor-pagina's blijven zoals ze
zijn. Het geheim zet ik klaar; je hoeft het alleen te plakken.

Wil je dit niet, ook prima. Dan blijft het een uur, of je drukt op de
knop.

### 3. Een paar minuten, als je producten vanuit het beheerpaneel wil kunnen wijzigen

Je schreef dat prijzen aanpasbaar moeten zijn. Dat kan twee dingen
betekenen:

- *Een prijs wijzigen in WordPress en dat de site volgt.* Dat werkt al,
  daar hoef je niets voor te doen.
- *Een prijs wijzigen vanuit het nieuwe beheerpaneel.* Daarvoor moet de
  site naar WooCommerce kunnen schrijven, en dat gaat met een sleutel:
  **WooCommerce → Instellingen → Geavanceerd → REST API → Sleutel
  toevoegen**, rechten op *Lezen/Schrijven*. Je krijgt een consumer key
  en een consumer secret. Die zet ik in de omgevingsvariabelen van
  Vercel, niet in de code.

  Geen SSH nodig. Wel het overwegen waard of je dit wil: twee plekken
  waar je een prijs kunt wijzigen is ook twee plekken waar je het kunt
  vergeten.

### 4. Eén echte bestelling, voordat we het afrekenen openzetten

Dit is het enige wat nog tussen ons en een werkende winkel staat.

Ga naar `https://new.ryanfashionshop.com`, leg iets goedkoops in je wagen
(de Maison Margiela t-shirt staat op € 19,99), reken af met je eigen
adres en betaal met iDEAL. Daarna boek je hem terug.

Waar ik dan op let:

- kom je bij je bank uit, of blijft de pagina hangen;
- staat de bestelling in WooCommerce met de juiste regel, maat en prijs;
- is de bevestigingsmail verstuurd;
- heeft MyParcel hem opgepakt;
- staat hij in Klaviyo.

Pas als die vijf kloppen is dit af. Gaat er iets mis, dan staat er één
bestelling van twintig euro in je systeem en verder niets: de oude winkel
en WordPress zijn hierbij niet aangeraakt.

### 5. Een beslissing over de domeinverhuizing

Niet vannacht. Maar het is goed om te weten waar je naartoe wil, want
optie 2 hierboven is prima als eindstation en optie 3 is dat ook. Bij
optie 3 verhuist je Elementor-site naar `wp.ryanfashionshop.com` en
blijft hij gewoon bestaan, alleen op een ander adres.

## Wat er niet gaat gebeuren

- Er wordt niets aan je WordPress, je thema of je Elementor-pagina's
  veranderd. Niet vannacht en niet zonder dat je het zegt.
- De database wordt niet overgezet en producten worden niet
  gedupliceerd. Twee lijsten lopen altijd uit de pas.
- Het hoofddomein blijft wijzen waar het nu wijst tot jij zegt dat het
  anders mag.
- Er wordt geen afrekenen opengezet dat niet met een echte bestelling is
  nagelopen.
