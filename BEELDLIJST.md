# Beeldlijst Ryanfashion

Eén beeld per vak in het menu, op de etalage en op de collectiepagina's.
Alle beelden staan in `public/beeld/`, de koppeling vak → beeld in
`data/beeld.json`.

## Hoe de beelden gemaakt zijn

Niet gegenereerd. Elk beeld is de **echte productfoto** van
ryanfashionshop.com, waarvan de achtergrond is weggehaald en die op een
vast vlak is gezet. Een model dat een Stone Island-badge natekent komt er
net naast, en dan staat er een artikel op de site dat de winkel niet
verkoopt. Dit blijven de pixels van het echte product.

| | |
|---|---|
| Verhouding | 4:5 |
| Achtergrond | `#EFEEEA`, één kleur voor alles |
| Plaatsing | product binnen het **middelste vierkant**, op 80% daarvan |
| Grootte | 1200 × 1500, kleiner als het origineel dat niet haalt |

Dat middenvierkant is de hele truc. Het menu toont vierkante
thumbnails en de etalage ronde, en bij een uitsnede uit het midden blijft
het product daardoor heel. Dat is nagerekend voor alle vijftig: geen
enkel product verliest iets.

De achtergrond is weggehaald op twee manieren. Waar de bronfoto al een
egale achtergrond had, is dat lokaal gedaan: we meten de randkleur en
halen weg wat daarvandaan te belopen is. Dat is nauwkeuriger dan een
model, want er wordt niets geraden. Alleen bij een drukke achtergrond
ging de foto naar Higgsfield.

Van de 50 beelden ging er **21** naar Higgsfield en zijn er
**29** lokaal gemaakt.

## Eén vak houdt een modelfoto

Bij **Polo's** staat een model op de foto. Alle vijftien polo's in de
winkel zijn op een model gefotografeerd, vijfenveertig foto's lang, geen
enkele los. Dat is de catalogus, niet de methode. Komt er ooit een
hangerfoto van een polo bij, dan is dat vak in één regel bij te werken.

## Negen vakken hebben een ander product gekregen

Van de bestseller in die vakken bestaat geen enkele foto zonder model.
Daarom is de best verkopende gekozen waarvan wél een productfoto bestaat.

| Vak | Was | Is nu |
|---|---|---|
| Shirts | Jil Sander Logo T-Shirt Violet Night | Moncler Classic Logo T-Shirt Navy Blue |
| Zomerjassen | Parajumper Jacket Beige | C.P. Company SoftShell Goggles Black |
| Vesten | Stone Island Knitted Vest Navy Blue | Dior Oblique Vest Light Blue |
| T-shirts | Jil Sander Logo T-Shirt Violet Night | Loro Piana Chest Logo T-Shirt Brown |
| Basics | Moncler Classic Logo T-Shirt White | Moncler Classic Logo T-Shirt Khaki |
| Jeans | Loro Piana Pantalon Black | Jacob Cohen Nick Slim Jeans Light Blue |
| Parfums | Tom Ford Tabacco Vanille Parfum | Maison Francis Kurkdijan Baccarat Rouge 540 Extrait Parfum |
| Truien & Hoodies | Alo Suit Up Trouser Regular Black | Jacquemus Gros Grain Hoodie Light Yellow |
| Dior | Dior CD Icon Cotton T-Shirt White | Dior CD Icon Sweater Black |

Bij **Truien & Hoodies (dames)** stond een broek op nummer één, de Alo
Suit Up Trouser. Dat is een verkeerde categorie-indeling in WooCommerce
zelf; de moeite waard om daar recht te zetten.

## Vier producten kregen een andere foto uit dezelfde serie

- **Canada Goose Macmillan Parka Jacket Navy** → foto #5
- **Canada Goose Rove Hoodie Tonal Disc Brown** → foto #1
- **Canada Goose Trillium Parka Black** → foto #3
- **Stone Island Logo Sweater Black** → foto #1

## Beelden die meer dan één vak vullen

Onvermijdelijk waar vakken elkaar overlappen: de bestseller van Heren
is ook de bestseller van Truien. Wil je die uit elkaar trekken, dan
pak je per vak de tweede of derde bestseller.

- `stone-island-logo-sweater-black-2` → cat/heren, cat/nieuw, cat/truien, cat/sweaters, mer/stone-island
- `fear-of-god-essentials-tracksuit-nba-black-white` → cat/dames, cat/sets, cat/kleding, cat/trainingspakken, mer/fear-of-god
- `nike-air-jordan-x-travis-scott-velvet-brown` → cat/schoenen, cat/sneakers, mer/nike
- `canada-goose-macmillan-parka-jacket-navy` → cat/jassen, cat/winterjassen, mer/canada-goose
- `essentials-fear-of-god-summerset-sycamore` → cat/sale, cat/zomersetjes
- `burberry-geruite-zwembroek-beige-2` → cat/broeken, cat/zwembroeken
- `loro-piana-logo-baseball-cap-black` → cat/petten, mer/loro-piana

## Categorieën

| Vak | Waar | Product | Link |
|---|---|---|---|
| Heren | Nav afdeling + homepage banner BREED | Stone Island Logo Sweater Black | [open](https://ryanfashionshop.com/product/stone-island-logo-sweater-black-2/) |
| Dames | Nav afdeling + homepage cirkel | Fear Of God Essentials Tracksuit NBA Black White | [open](https://ryanfashionshop.com/product/fear-of-god-essentials-tracksuit-nba-black-white/) |
| Schoenen | Nav afdeling | Nike Air Jordan X Travis Scott Velvet Brown | [open](https://ryanfashionshop.com/product/nike-air-jordan-x-travis-scott-velvet-brown/) |
| Kids | Nav afdeling | Gucci Baby Changing Bag Beige | [open](https://ryanfashionshop.com/product/gucci-baby-changing-bag-beige/) |
| Nieuw | Nav afdeling | Stone Island Logo Sweater Black | [open](https://ryanfashionshop.com/product/stone-island-logo-sweater-black-2/) |
| Sale | Nav afdeling | Essentials Fear Of God Summer Set Sycamore | [open](https://ryanfashionshop.com/product/essentials-fear-of-god-summerset-sycamore/) |
| Jassen | Nav groep + cirkel + banner | Canada Goose Macmillan Parka Jacket Navy | [open](https://ryanfashionshop.com/product/canada-goose-macmillan-parka-jacket-navy/) |
| Truien | Nav groep + cirkel | Stone Island Logo Sweater Black | [open](https://ryanfashionshop.com/product/stone-island-logo-sweater-black-2/) |
| Shirts | Nav groep | Moncler Classic Logo T-Shirt Navy Blue * | [open](https://ryanfashionshop.com/product/moncler-classic-logo-t-shirt-navy-blue-2/) |
| Broeken | Nav groep + banner | Burberry Geruite Zwembroek Beige | [open](https://ryanfashionshop.com/product/burberry-geruite-zwembroek-beige-2/) |
| Sets | Nav groep + banner | Fear Of God Essentials Tracksuit NBA Black White | [open](https://ryanfashionshop.com/product/fear-of-god-essentials-tracksuit-nba-black-white/) |
| Accessoires | Nav groep + banner | Calvin Klein 3-Pack Relaxed Boxers Icon | [open](https://ryanfashionshop.com/product/calvin-klein-3-pack-relaxed-boxers-icon/) |
| Kleding | Nav groep dames | Fear Of God Essentials Tracksuit NBA Black White | [open](https://ryanfashionshop.com/product/fear-of-god-essentials-tracksuit-nba-black-white/) |
| Dames tassen | Nav groep dames | Chanel 25 Hobo Bag Grey Suede | [open](https://ryanfashionshop.com/product/chanel-25-hobo-bag-grey-suede/) |
| Dames Accessoires | Nav groep dames | Moncler Beanie Black | [open](https://ryanfashionshop.com/product/moncler-beanie-black/) |
| Winterjassen | Nav item | Canada Goose Macmillan Parka Jacket Navy | [open](https://ryanfashionshop.com/product/canada-goose-macmillan-parka-jacket-navy/) |
| Tussenjassen | Nav item | Moncler Grimpeurs Hooded Windbreakers Black | [open](https://ryanfashionshop.com/product/moncler-grimpeurs-hooded-windbreakers-black/) |
| Zomerjassen | Nav item | C.P. Company SoftShell Goggles Black * | [open](https://ryanfashionshop.com/product/c-p-company-softshell-goggles-black/) |
| Bodywarmers | Nav item | Dior Oblique-Motief Bodywarmer Navy Blue | [open](https://ryanfashionshop.com/product/dior-oblique-motief-bodywarmer-navy-blue/) |
| Sweaters | Nav item | Stone Island Logo Sweater Black | [open](https://ryanfashionshop.com/product/stone-island-logo-sweater-black-2/) |
| Hoodies | Nav item | Canada Goose Rove Hoodie Tonal Disc Brown | [open](https://ryanfashionshop.com/product/canada-goose-rove-hoodie-tonal-disc-brown/) |
| Knitted | Nav item | Jacquemus The Pavane Knitted Sweater Beige | [open](https://ryanfashionshop.com/product/jacquemus-the-pavane-knitted-sweater-beige-2/) |
| Vesten | Nav item | Dior Oblique Vest Light Blue * | [open](https://ryanfashionshop.com/product/dior-oblique-vest-light-blue/) |
| T-shirts | Nav item + cirkel + banner | Loro Piana Chest Logo T-Shirt Brown * | [open](https://ryanfashionshop.com/product/loro-piana-chest-logo-t-shirt-brown/) |
| Polo's | Nav item | Stone Island Polo Shirt Black | [open](https://ryanfashionshop.com/product/stone-island-polo-shirt-black/) |
| Longsleeves | Nav item | Jil Sander Longsleeve White | [open](https://ryanfashionshop.com/product/jil-sander-longsleeve-white/) |
| Basics | Nav item | Moncler Classic Logo T-Shirt Khaki * | [open](https://ryanfashionshop.com/product/moncler-classic-logo-t-shirt-khaki/) |
| Jeans | Nav item | Jacob Cohen Nick Slim Jeans Light Blue * | [open](https://ryanfashionshop.com/product/jacob-cohen-nick-slim-jeans-light-blue/) |
| Cargo Pants | Nav item | Stone Island Stretch Organic Cotton Cargo Pants Black | [open](https://ryanfashionshop.com/product/stone-island-stretch-organic-cotton-cargo-pants-black/) |
| Shorts | Nav item | Balenciaga Jeans Short Blue | [open](https://ryanfashionshop.com/product/balenciaga-jeans-short-blue/) |
| Zwembroeken | Nav item | Burberry Geruite Zwembroek Beige | [open](https://ryanfashionshop.com/product/burberry-geruite-zwembroek-beige-2/) |
| Trainingspakken | Nav item + cirkel | Fear Of God Essentials Tracksuit NBA Black White | [open](https://ryanfashionshop.com/product/fear-of-god-essentials-tracksuit-nba-black-white/) |
| Zomersetjes | Nav item | Essentials Fear Of God Summer Set Sycamore | [open](https://ryanfashionshop.com/product/essentials-fear-of-god-summerset-sycamore/) |
| Petten | Nav item + cirkel | Loro Piana Logo Baseball Cap Black | [open](https://ryanfashionshop.com/product/loro-piana-logo-baseball-cap-black/) |
| Tassen | Nav item + cirkel | Goyard Bowling 25 Toiletry Bag Green | [open](https://ryanfashionshop.com/product/goyard-bowling-25-toiletry-bag-green/) |
| Riemen | Nav item | Dior Oblique Belt Navy Blue #4 | [open](https://ryanfashionshop.com/product/dior-oblique-belt-navy-blue-4/) |
| Parfums | Nav item | Maison Francis Kurkdijan Baccarat Rouge 540 Extrait Parfum * | [open](https://ryanfashionshop.com/product/maison-francis-kurkdijan-baccarat-rouge-540-extrait-parfum/) |
| Horloges | Nav item | Rolex DateJust Wimbledon 41mm | [open](https://ryanfashionshop.com/product/rolex-datejust-wimbledon-41mm/) |
| Sneakers | Nav item + cirkel + banner | Nike Air Jordan X Travis Scott Velvet Brown | [open](https://ryanfashionshop.com/product/nike-air-jordan-x-travis-scott-velvet-brown/) |
| Loafers | Nav item | Loro Piana Summer Walk Loafer Black | [open](https://ryanfashionshop.com/product/loro-piana-summer-walk-loafer-black/) |
| Slippers & Sandalen | Nav item | Hermes Izmir Sandal Mokka Blue Jean | [open](https://ryanfashionshop.com/product/hermes-izmir-sandal-brown-blue/) |
| Truien & Hoodies | Nav item dames | Jacquemus Gros Grain Hoodie Light Yellow * | [open](https://ryanfashionshop.com/product/jacquemus-gros-grain-hoodie-butter-yellow/) |
| T-Shirts & Tops | Nav item dames | Acne Studios Relaxed Fit Logo T-Shirt Blue | [open](https://ryanfashionshop.com/product/acne-studios-relaxed-fit-logo-t-shirt-blue/) |
| Dames Jassen | Nav item dames | Canada Goose Trillium Parka Black | [open](https://ryanfashionshop.com/product/canada-goose-trillium-parka-black/) |
| Zonnebrillen | Nav item dames | Dita Flight 006 Gold Black | [open](https://ryanfashionshop.com/product/dita-flight-006-gold-black/) |
| Sieraden | Nav item dames | Fred Force 10 Bracelet Blue Silver #B | [open](https://ryanfashionshop.com/product/fred-force-10-bracelet-blue-silver-b/) |
| Mutsen & Sjaals | Nav item dames | Stone Island Beanie Black | [open](https://ryanfashionshop.com/product/stone-island-beanie-black-2/) |

## Merken

| Vak | Waar | Product | Link |
|---|---|---|---|
| Stone Island |  | Stone Island Logo Sweater Black | [open](https://ryanfashionshop.com/product/stone-island-logo-sweater-black-2/) |
| Loro Piana |  | Loro Piana Logo Baseball Cap Black | [open](https://ryanfashionshop.com/product/loro-piana-logo-baseball-cap-black/) |
| Moncler |  | Moncler Logo Zwembroek Black | [open](https://ryanfashionshop.com/product/moncler-logo-zwembroek-black-2/) |
| Dior |  | Dior CD Icon Sweater Black * | [open](https://ryanfashionshop.com/product/dior-cd-icon-sweater-black/) |
| Hermes |  | Hermes Bouncing Sneaker Leather Bordeaux | [open](https://ryanfashionshop.com/product/hermes-bouncing-sneaker-leather-bordeaux/) |
| Prada |  | Prada Enameled Logo Zwembroek Khaki | [open](https://ryanfashionshop.com/product/prada-enameled-logo-zwembroek-khaki/) |
| Louis Vuitton |  | Louis Vuitton Printed Signed T-Shirt Black | [open](https://ryanfashionshop.com/product/louis-vuitton-printed-signed-t-shirt-black/) |
| Fear Of God |  | Fear Of God Essentials Tracksuit NBA Black White | [open](https://ryanfashionshop.com/product/fear-of-god-essentials-tracksuit-nba-black-white/) |
| Jacquemus |  | Jacquemus Gros Grain T-Shirt Black | [open](https://ryanfashionshop.com/product/jacquemus-gros-grain-t-shirt-black-2/) |
| Canada Goose |  | Canada Goose Macmillan Parka Jacket Navy | [open](https://ryanfashionshop.com/product/canada-goose-macmillan-parka-jacket-navy/) |
| Gucci |  | Gucci GG Canvas Baseball Cap Black | [open](https://ryanfashionshop.com/product/gucci-gg-canvas-baseball-cap-black/) |
| Loewe |  | Loewe Classic Anagram Embroidered T-Shirt Navy | [open](https://ryanfashionshop.com/product/loewe-classic-anagram-embroidered-t-shirt-navy/) |
| Chanel |  | Chanel Sneakers Silver White | [open](https://ryanfashionshop.com/product/chanel-sneakers-silver-white/) |
| Alo |  | Alo Tracksuit Accolade 1/4 Zip Pullover Black | [open](https://ryanfashionshop.com/product/alo-tracksuit-accolade-1-4-zip-pullover-black/) |
| C.P. Company |  | C.P. Company Knitted Merino Goggle Beanie Black | [open](https://ryanfashionshop.com/product/c-p-company-knitted-merino-goggle-beanie-black/) |
| Cartier |  | Cartier Panthere Zonnebril 0288S Silver Transparant | [open](https://ryanfashionshop.com/product/cartier-panthere-zonnebril-0288s-silver-transparant/) |
| Drôle De Monsieur |  | Drôle De Monsieur Slogan T-Shirt Black | [open](https://ryanfashionshop.com/product/drole-de-monsieur-slogan-t-shirt-black-2/) |
| Nike |  | Nike Air Jordan X Travis Scott Velvet Brown | [open](https://ryanfashionshop.com/product/nike-air-jordan-x-travis-scott-velvet-brown/) |

`*` = ander product dan de bestseller, zie hierboven.

