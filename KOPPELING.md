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

## Wat er nog niet werkt

**De knop Afrekenen doet niets.** Dat is het enige echte gat. Je kunt op
de nieuwe site alles bekijken en in de wagen leggen, maar niet betalen.
Zolang dat zo is kan de nieuwe site niet de winkel zijn.

Alles eromheen staat al klaar: de winkelwagen draagt sinds vandaag de
variant-id van elke maat met zich mee, en dat is precies wat WooCommerce
nodig heeft om te weten wélk artikel in welke maat het is.

## Wat ik heb nagemeten over het afrekenen

De Store API van je winkel biedt niet alleen producten maar ook een
winkelwagen en een kassa:

```
/wc/store/v1/cart            /wc/store/v1/cart/add-item
/wc/store/v1/checkout        /wc/store/v1/cart/select-shipping-rate
```

Belangrijker nog: de kassa meldt zelf welke betaalmethode eraan hangt, en
dat is `opuspro_ideal`. Je iDEAL is dus bereikbaar via deze weg. Dat is
het halve antwoord op de vraag of het kan.

Eén ding staat niet open: de browser van een bezoeker mag deze endpoints
niet rechtstreeks aanroepen vanaf een ander domein. Onze eigen server
mag dat wel. Dat is geen probleem, alleen een bouwkeuze: het verkeer
loopt via onze server in plaats van via de browser.

## Drie manieren om af te rekenen

### 1. Overdragen aan WooCommerce, één artikel

De bezoeker klikt Afrekenen en komt op `ryanfashionshop.com/checkout-2/`
met het artikel al in de wagen. Vanaf daar is het jouw vertrouwde kassa:
iDEAL, bevestigingsmails, MyParcel, Klaviyo, allemaal onaangeroerd.

- Werkt vandaag, zonder dat er iets aan WordPress verandert.
- Geen enkel risico voor je geldstroom.
- **Maar**: WooCommerce kent geen adres waarmee je meerdere artikelen
  tegelijk in de wagen legt. Met twee truien in je mandje gaat dit niet.

### 2. Afrekenen op de nieuwe site

Onze server bouwt de winkelwagen via de Store API, de bezoeker vult zijn
adres in op onze pagina, en wij melden de bestelling aan bij WooCommerce.
Die maakt de order aan en stuurt hem door naar iDEAL.

- Werkt met elk aantal artikelen.
- Er verandert niets aan WordPress.
- De order komt gewoon in WooCommerce terecht, dus mails, MyParcel en
  Klaviyo blijven werken.
- **Maar**: de bestelling wordt door onze code aangemaakt. Zit daar een
  fout in, dan gaat er een echte bestelling mis. Dit moet getest worden
  met een echte betaling voordat iemand het gebruikt.
- En er is één onbekende: of `opuspro_ideal` via deze weg netjes
  doorstuurt naar de bank. Dat kan ik niet uitzoeken zonder één echte
  bestelling te plaatsen.

### 3. Het domein verhuizen

WordPress naar `wp.ryanfashionshop.com`, het hoofddomein naar Vercel.
Dan delen beide kanten een koekje en kun je de wagen zonder trucs
overdragen, met elk aantal artikelen, op de kassa die je nu al hebt.

- Technisch het schoonst en op termijn waar we naartoe willen.
- **Maar**: hiervoor moet er wél iets in WordPress veranderen, en dat wil
  je nu juist niet. Zie `DRAAIBOEK.md` voor het volledige stappenplan.

### Wat ik zou doen

Nummer 2, maar niet vannacht in één ruk. Eerst bouwen en nalopen, dan
samen één echte bestelling van een paar euro die je daarna terugboekt.
Pas als die bestelling netjes in WooCommerce staat, met de juiste regels
en de juiste prijs, zetten we hem open.

Dat kan rustig, want er is geen haast die je denkt te hebben: de nieuwe
site staat op `rf-test-acme-b883.vercel.app` en je echte domein wijst nog
gewoon naar WordPress. Er kan vannacht dus niets omvallen. Het omzetten
van het domein is een losse handeling, later, als het afrekenen bewezen
werkt.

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

Een goedkoop artikel, zelf besteld en betaald, die je daarna terugboekt.
Dat is de enige manier om zeker te weten dat iDEAL, de bevestigingsmail,
MyParcel en Klaviyo het alle vier doen langs de nieuwe weg.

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
