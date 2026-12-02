# Het ene bestand dat in WordPress moet

Eén bestand, en het is er ook zo weer uit.

## Wat het doet

Na het betalen stuurt de betaalprovider de klant terug naar WordPress, en
die laat dan zijn eigen bedankpagina zien: het oude thema, een andere kop,
een andere voet. Dat is het laatste wat iemand van de winkel ziet.

Dit bestand verandert alleen waar de klant naartoe gaat: naar
`ryanfashionshop.com/bedankt`, met zijn eigen bestelling erin, in de
vormgeving van de winkel.

**Aan de bestelling zelf verandert niets.** Niet aan de betaling, niet aan
de bevestigingsmail, niet aan MyParcel en niet aan Klaviyo. Het is één
regel die zegt waar de klant heen mag.

## Installeren

1. Ga in Hostinger naar **Bestandsbeheer** en open `public_html/wp-content`.
2. Is er geen map `mu-plugins`, maak die dan aan. Precies zo geschreven,
   met het streepje.
3. Zet `ryanfashion-bedankt.php` in die map.

Klaar. Plugins in `mu-plugins` zijn meteen actief; je hoeft niets aan te
zetten en niemand kan hem per ongeluk uitschakelen.

## Controleren

Doe één bestelling van een paar euro. Na het betalen hoor je op
`ryanfashionshop.com/bedankt?order=...` uit te komen, met je bestelnummer
en je artikelen op het scherm.

Kom je nog op de oude pagina uit, dan staat het bestand niet op de goede
plek. Kijk of het pad klopt: `wp-content/mu-plugins/ryanfashion-bedankt.php`.

## Terugdraaien

Haal het bestand weg. Daarna gaat alles weer precies zoals het ging.
