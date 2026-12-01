# De beeldstraat

Hoe `public/beeld/` gemaakt is, en hoe je het opnieuw draait als er
producten bijkomen.

## Waarom geen gegenereerde foto's

De vraag was of een model de foto's kon maken. Dat kan technisch, maar
niet voor merkkleding: een natekende Stone Island-badge of Gucci-monogram
komt er net naast, en dan staat er een artikel op de site dat de winkel
niet verkoopt. Daarom blijven het de pixels van de echte productfoto; we
halen alleen de achtergrond weg en zetten het product op een vast vlak.

## De twee stappen

**`snijden.py`** — haalt de achtergrond weg zonder model. Het meet de
randkleur van de foto, zoekt met een wachtrij alles wat vanaf de rand
door die kleur te belopen is, en noemt dat de achtergrond. Wat overblijft
is het product. Daarna houdt het de grote samenhangende vlakken over
(zodat een paar schoenen heel blijft) en verfijnt het de rand op volle
resolutie.

Elke uitsnede keurt zichzelf: een egale achtergrond, een dekking tussen
4 en 82 procent, en niet aan meer dan twee randen vastzitten. Haalt een
foto dat niet, dan is de achtergrond te druk en moet er een model aan te
pas komen — in ons geval `remove_background` van Higgsfield. Van de
vijftig beelden lukten er negenentwintig gratis.

**`plaatsen.py`** — zet de uitsnede op het grijze vlak. Drie regels:

1. Achtergrond `#EFEEEA`, één kleur voor alles.
2. Het product past in het middelste vierkant van het 4:5-vlak en vult
   daarvan 80 procent. Daardoor blijft het heel als de site er een
   cirkel of een vierkant van maakt, en dat doet hij in het menu en bij
   de cirkels op de etalage.
3. Het doek krimpt mee met een kleine bron. Acht originelen halen de
   1150 pixels niet; die zouden bij een vast doek opgeblazen en zacht
   worden. De verhouding en de plaatsing blijven gelijk, alleen het
   aantal pixels verschilt. Dat ziet niemand, een opgeblazen foto wel.

## Een product toevoegen

```bash
python3 -c "
import sys; sys.path.insert(0,'scripts/beeld')
from snijden import snij
from plaatsen import bouw
snede, keur = snij('pad/naar/bronfoto.jpg')
print(keur)
if keur['goed']:
    snede.save('/tmp/uit.png'); bouw('/tmp/uit.png','public/beeld/mijn-product.jpg')
"
```

Keurt hij af, dan moet de achtergrond er eerst af bij Higgsfield; haal
het resultaat op en geef dat aan `bouw()`.

Zet het beeld daarna in `data/beeld.json` onder het juiste vak.

## Wat je per se niet moet doen

- Een bronfoto onder de 1150 pixels op een vast doek van 1200 zetten. Dan
  blaas je hem op en wordt hij zacht; `plaatsen.py` voorkomt dat zelf.
- De keuring overslaan omdat het "vast wel goed gaat". Een drukke
  achtergrond geeft een uitsnede met hap-happen in de rand, en dat zie je
  pas in de tegel.
