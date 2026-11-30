# Commuters Sans, licentie en beperkingen

De bestanden in deze map zijn de **Fontspring DEMO** van Commuters Sans,
omgezet van otf naar woff2. De licentie die bij de download zat luidt:

> License: Personal Use Only
> https://befonts.com/commuters-sans-font-family.html

Dat is geen licentie voor een webshop. **Voor de winkel live gaat moet de
volledige licentie gekocht zijn.**

## Waarom de demo nu niet alleen een licentiekwestie is

De demo is ook technisch gekortwiekt, op twee manieren.

**1. Alleen basis-ASCII.** Er zit geen euroteken in en geen enkele letter
met een accent. Geen `€`, geen `é`, `ë` of `ï`.

**2. Achtentwintig tekens zijn vervangen door een DEMO-stempeltje.** Dit
zijn ze, in elk van de zes gewichten:

```
! " # $ % & ' ( ) * + - / 4 < = > @ [ \ ] ^ _ ` { | } ~
```

Daar zitten de **cijfer 4**, het **procentteken**, de **apostrof**, het
**liggend streepje** en de **schuine streep** bij. Zonder maatregel zou een
prijs van 149 euro of een korting van 20 procent een stempeltje tonen in
plaats van een teken.

## Hoe het nu is opgelost

In `app/fonts.ts` staat een `unicode-range` op de `@font-face`. Die laat
Commuters Sans alleen de tekens zetten die hij goed tekent: letters, de
spatie, komma, punt, dubbele punt, puntkomma en vraagteken. Alles daarbuiten
(alle cijfers, het euroteken, elk accent) pakt de browser bij Geist, dat als
fallback in de stapel staat.

Cijfers zijn er bewust helemaal uit gelaten. Zou alleen de `4` wegvallen, dan
kwam dat ene cijfer uit een ander lettertype dan de rest van het getal, en dat
zie je meteen in een prijs.

## Wat er moet gebeuren bij de echte licentie

1. Zet de gekochte bestanden in deze map, als woff2, met dezelfde namen.
2. Haal in `app/fonts.ts` het blok `declarations` met de `unicode-range` weg.
3. Haal in `app/fonts.ts` en in `app/globals.css` Geist uit de fallback.
4. Haal `geist` uit `package.json` als het nergens anders meer gebruikt wordt.

Verder hoeft er niets te veranderen: de gewichten, de klassen `.display`,
`.display-500`, `.dun` en het component `Kop` blijven precies zoals ze zijn.
