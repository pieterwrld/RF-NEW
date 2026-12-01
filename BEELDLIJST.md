# Beeldlijst Ryanfashion

Eén beeld per vak in het menu, op de etalage en bij de merken. Alle
beelden staan in `public/beeld/`, de koppeling vak → beeld in
`data/beeld.json`.

## Hoe de beelden gemaakt zijn

Het uitgangspunt is altijd de **echte productfoto** van
ryanfashionshop.com. Niets is vanaf nul verzonnen: een natekende Stone
Island-badge of Gucci-monogram komt er net naast, en dan staat er een
artikel op de site dat de winkel niet verkoopt.

Van die foto blijft alleen het kledingstuk over. Hanger, haak, rek,
prijskaartje, doos, model: alles eromheen gaat eruit. Wat overblijft
wordt plat neergelegd op één vast vlak.

| | |
|---|---|
| Verhouding | 4:5 |
| Achtergrond | `#EFEEEA`, één kleur voor alles |
| Plaatsing | product binnen het **middelste vierkant**, op 80% daarvan |
| Grootte | 1200 × 1500, kleiner als het origineel dat niet haalt |

Dat middenvierkant is de hele truc. Het menu toont vierkante thumbnails
en de etalage ronde, en bij een uitsnede uit het midden blijft het
product daardoor heel. Nagerekend voor alle vijfenzestig: geen enkel
product verliest iets.

## Twee wegen naar de uitsnede

**Lokaal, gratis.** Had de bronfoto al een egale achtergrond, dan meten
we de randkleur en halen we weg wat daarvandaan te belopen is. Er wordt
niets geraden, dus dat is nauwkeuriger dan een model. Zie
`scripts/beeld/snijden.py`.

**Higgsfield, waar het niet anders kon.** Een hanger zit niet achter het
kledingstuk maar erdoorheen: de stang loopt dwars door de schouders.
Wegknippen laat een gat achter. Daar is `seedream_5_5` voor gebruikt,
met per stuk een opdracht die precies benoemt wat weg moet en wat
onveranderd moet blijven: kleur, stof, kraag, stiksel, en het logo op
dezelfde plek in dezelfde maat.

Van de 65 beelden gingen er **25** via Higgsfield; de rest is
lokaal gemaakt.

## Winter, geen zwembroeken

De merktegels van Prada en Moncler toonden een zwembroek, en die van Fear
of God een koraalkleurig zomersetje. Dat is in december geen etalage. Alle
drie staan er nu met winterkleding op. De categorie-vakken Zwembroeken,
Shorts, Zomersetjes en Slippers houden hun eigen artikel; daar hoort het.

Twee kanttekeningen bij de voorraad: de **Prada Re-Nylon Reversible
Jacket** die je koos staat op dit moment als uitverkocht in WooCommerce.
Een merktegel linkt naar het merkoverzicht en niet naar het artikel zelf,
dus er gaat niets stuk, maar iemand ziet wel een jas die hij niet kan
bestellen. Voor Fear of God heb ik daarom zelf een variant gekozen die
wél op voorraad staat.

## Elk vak een eigen product

Eerst deelden vijftien vakken hun beeld met een ander vak. In het menu
vallen die naast elkaar, en dan lijkt het alsof de winkel drie keer
dezelfde trui verkoopt. Nu heeft elk vak zijn eigen product.

De bestseller blijft staan op het vak waar hij het meest thuishoort: de
Stone Island-trui bij Sweaters, de NBA-tracksuit bij Trainingspakken, de
Macmillan-parka bij Winterjassen. De bredere vakken eromheen schuiven
door naar de volgende in hun eigen verkooplijst.

| Vak | Bestseller | Getoond product |
|---|---|---|
| Heren | Stone Island Logo Sweater Black | Jil Sander Longsleeve Black |
| Dames | Fear Of God Essentials Tracksuit NBA Black White | Fear Of God Essentials Tracksuit Light Oatmeal |
| Schoenen | Nike Air Jordan X Travis Scott Velvet Brown | Loro Piana Week end Walk Black Leather |
| Nieuw | Stone Island Logo Sweater Black | Nike Air Jordan X Travis Scott Reverse Mocha |
| Sale | Essentials Fear Of God Summer Set Sycamore | Stone Island Knitted Vest Navy Blue |
| Jassen | Moncler Maya 70 Hooded Short Down Jacket Black | Parajumper Jacket Beige |
| Truien | Stone Island Logo Sweater Black | Stone Island Logo Sweater Beige |
| Shirts | Jil Sander Logo T-Shirt Violet Night | Moncler Classic Logo T-Shirt Navy Blue |
| Broeken | Burberry Geruite Zwembroek Beige | Loro Piana Pantalon Black |
| Sets | Fear Of God Essentials Tracksuit NBA Black White | Fear Of God Essentials 1977 Summer Set Iron |
| Accessoires | Calvin Klein 3-Pack Relaxed Boxers Icon | Gucci GG Canvas Baseball Cap Beige |
| Kleding | Fear Of God Essentials Tracksuit NBA Black White | Fear Of God Essentials Tracksuit Desert Taupe |
| Zomerjassen | Parajumper Jacket Beige | C.P. Company SoftShell Goggles Black |
| Vesten | Stone Island Knitted Vest Navy Blue | Dior Oblique Vest Light Blue |
| T-shirts | Jil Sander Logo T-Shirt Violet Night | Loro Piana Chest Logo T-Shirt Brown |
| Basics | Moncler Classic Logo T-Shirt White | Moncler Classic Logo T-Shirt Khaki |
| Jeans | Loro Piana Pantalon Black | Jacob Cohen Nick Slim Jeans Light Blue |
| Parfums | Tom Ford Tabacco Vanille Parfum | Maison Francis Kurkdijan Baccarat Rouge 540 Extrait Parfum |
| Truien & Hoodies | Alo Suit Up Trouser Regular Black | Jacquemus Gros Grain Hoodie Light Yellow |
| Stone Island | Stone Island Logo Sweater Black | Stone Island Half Zipped Sweater Black |
| Loro Piana | Loro Piana Logo Baseball Cap Black | Loro Piana Side Printed T-Shirt Navy Blue |
| Moncler | Moncler Logo Zwembroek Black | Moncler Maya 70 Hooded Short Down Jacket Brown |
| Dior | Dior CD Icon Cotton T-Shirt White | Dior CD Icon Sweater Black |
| Prada | Prada Enameled Logo Zwembroek Khaki | Prada Re-Nylon Reversible Jacket Black Navy Blue |
| Fear Of God | Essentials Fear Of God Summer Set Coral | Fear Of God Essentials SS25 Tracksuit Homestead Heather |
| Canada Goose | Canada Goose Macmillan Parka Jacket Navy | Canada Goose Rove Hoodie Tonal Disc Black |
| Nike | Nike Air Jordan X Travis Scott Velvet Brown | Nike Air Jordan X Travis Scott Red Black Olive |

Bij **Truien & Hoodies (dames)** stond een broek op nummer één, de Alo
Suit Up Trouser. Dat is een verkeerde categorie-indeling in WooCommerce
zelf; de moeite waard om daar recht te zetten.

## Categorieën

| Vak | Waar | Product | Link |
|---|---|---|---|
| Heren | Nav afdeling + homepage banner BREED | Jil Sander Longsleeve Black * | [open](https://ryanfashionshop.com/product/jil-sander-longsleeve-black/) |
| Dames | Nav afdeling + homepage cirkel | Fear Of God Essentials Tracksuit Light Oatmeal * | [open](https://ryanfashionshop.com/product/fear-of-god-essentials-tracksuit-light-oatmeal-2/) |
| Schoenen | Nav afdeling | Loro Piana Week end Walk Black Leather * | [open](https://ryanfashionshop.com/product/loro-piana-week-end-walk-black/) |
| Kids | Nav afdeling | Gucci Baby Changing Bag Beige | [open](https://ryanfashionshop.com/product/gucci-baby-changing-bag-beige/) |
| Nieuw | Nav afdeling | Nike Air Jordan X Travis Scott Reverse Mocha * | [open](https://ryanfashionshop.com/product/nike-air-jordan-x-travis-scott-reverse-mocha-2/) |
| Sale | Nav afdeling | Stone Island Knitted Vest Navy Blue * | [open](https://ryanfashionshop.com/product/stone-island-knitted-vest-navy-blue/) |
| Jassen | Nav groep + cirkel + banner | Parajumper Jacket Beige * | [open](https://ryanfashionshop.com/product/parajumper-jacket-beige/) |
| Truien | Nav groep + cirkel | Stone Island Logo Sweater Beige * | [open](https://ryanfashionshop.com/product/stone-island-logo-sweater-beige-2/) |
| Shirts | Nav groep | Moncler Classic Logo T-Shirt Navy Blue * | [open](https://ryanfashionshop.com/product/moncler-classic-logo-t-shirt-navy-blue-2/) |
| Broeken | Nav groep + banner | Loro Piana Pantalon Black * | [open](https://ryanfashionshop.com/product/loro-piana-pantalon-black-2/) |
| Sets | Nav groep + banner | Fear Of God Essentials 1977 Summer Set Iron * | [open](https://ryanfashionshop.com/product/fear-of-god-essentials-1977-summer-set-iron-copy/) |
| Accessoires | Nav groep + banner | Gucci GG Canvas Baseball Cap Beige * | [open](https://ryanfashionshop.com/product/gucci-gg-canvas-baseball-cap-beige/) |
| Kleding | Nav groep dames | Fear Of God Essentials Tracksuit Desert Taupe * | [open](https://ryanfashionshop.com/product/fear-of-god-essentials-tracksuit-desert-taupe/) |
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
| Stone Island |  | Stone Island Half Zipped Sweater Black * | [open](https://ryanfashionshop.com/product/stone-island-half-zipped-sweater-black-2/) |
| Loro Piana |  | Loro Piana Side Printed T-Shirt Navy Blue * | [open](https://ryanfashionshop.com/product/loro-piana-side-printed-t-shirt-navy-blue/) |
| Moncler |  | Moncler Maya 70 Hooded Short Down Jacket Brown * | [open](https://ryanfashionshop.com/product/moncler-maya-70-hooded-short-down-jacket-brown-2/) |
| Dior |  | Dior CD Icon Sweater Black * | [open](https://ryanfashionshop.com/product/dior-cd-icon-sweater-black/) |
| Hermes |  | Hermes Bouncing Sneaker Leather Bordeaux | [open](https://ryanfashionshop.com/product/hermes-bouncing-sneaker-leather-bordeaux/) |
| Prada |  | Prada Re-Nylon Reversible Jacket Black Navy Blue * | [open](https://ryanfashionshop.com/product/prada-re-nylon-reversible-jacket-black-navy-blue/) |
| Louis Vuitton |  | Louis Vuitton Printed Signed T-Shirt Black | [open](https://ryanfashionshop.com/product/louis-vuitton-printed-signed-t-shirt-black/) |
| Fear Of God |  | Fear Of God Essentials SS25 Tracksuit Homestead Heather * | [open](https://ryanfashionshop.com/product/fear-of-god-essentials-ss25-tracksuit-homestead-heather/) |
| Jacquemus |  | Jacquemus Gros Grain T-Shirt Black | [open](https://ryanfashionshop.com/product/jacquemus-gros-grain-t-shirt-black-2/) |
| Canada Goose |  | Canada Goose Rove Hoodie Tonal Disc Black * | [open](https://ryanfashionshop.com/product/canada-goose-rove-hoodie-tonal-disc-black/) |
| Gucci |  | Gucci GG Canvas Baseball Cap Black | [open](https://ryanfashionshop.com/product/gucci-gg-canvas-baseball-cap-black/) |
| Loewe |  | Loewe Classic Anagram Embroidered T-Shirt Navy | [open](https://ryanfashionshop.com/product/loewe-classic-anagram-embroidered-t-shirt-navy/) |
| Chanel |  | Chanel Sneakers Silver White | [open](https://ryanfashionshop.com/product/chanel-sneakers-silver-white/) |
| Alo |  | Alo Tracksuit Accolade 1/4 Zip Pullover Black | [open](https://ryanfashionshop.com/product/alo-tracksuit-accolade-1-4-zip-pullover-black/) |
| C.P. Company |  | C.P. Company Knitted Merino Goggle Beanie Black | [open](https://ryanfashionshop.com/product/c-p-company-knitted-merino-goggle-beanie-black/) |
| Cartier |  | Cartier Panthere Zonnebril 0288S Silver Transparant | [open](https://ryanfashionshop.com/product/cartier-panthere-zonnebril-0288s-silver-transparant/) |
| Drôle De Monsieur |  | Drôle De Monsieur Slogan T-Shirt Black | [open](https://ryanfashionshop.com/product/drole-de-monsieur-slogan-t-shirt-black-2/) |
| Nike |  | Nike Air Jordan X Travis Scott Red Black Olive * | [open](https://ryanfashionshop.com/product/nike-air-jordan-x-travis-scott-red-black-olive/) |

`*` = niet de bestseller van dat vak, zie hierboven.

