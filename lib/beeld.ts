import beeldRaw from "@/data/beeld.json";
import { wpUrl } from "./wp";

/* ==========================================================================
   De vaste beelden.

   Voor de navigatie, de ronde tegels en de merkenrij ligt per vak één beeld
   klaar: de echte productfoto, achtergrond weg, op #EFEEEA, 4:5, met het
   product binnen het middelste vierkant. Zie BEELDLIJST.md en
   scripts/beeld/LEESMIJ.md.

   Waarom niet gewoon de productfoto uit WooCommerce, zoals hiervoor:

   - Die foto's zijn gemaakt om op een productpagina te staan, niet om naast
     elkaar in een raster te liggen. De ene is een uitgezoomde logo, de
     andere een schoentje op een houten rek. Naast elkaar wordt dat rommel.

   - Een tegel is klein. Een hanger, een rek of een prijskaartje is op
     ware grootte een detail, maar in een tegel van 60 pixels is het
     precies wat je ziet.

   Het blijft een voorkeur, geen vervanging. Staat een vak hier niet in,
   dan pakt lib/catalog.ts gewoon weer de beste foto uit de voorraad. Zo
   blijft het menu ook werken als er morgen een categorie bijkomt.
   ========================================================================== */

type Vak = {
  beeld: string;
  product: string;
  productnaam: string;
  link: string;
  vaknaam?: string;
  merknaam?: string;
};

const data = beeldRaw as unknown as {
  achtergrond: string;
  verhouding: string;
  categorieen: Record<string, Vak>;
  merken: Record<string, Vak>;
};

/** Het vaste beeld voor een categorie, of niets als er geen klaarligt. */
export function catBeeld(slug: string): string {
  return wpUrl(data.categorieen[slug]?.beeld ?? "");
}

/* Merktegels komen uit WooCommerce met hun naam, niet met hun slug, dus
   die sleutel leggen we hier één keer om in plaats van bij elke aanroep. */
const opMerknaam = new Map<string, string>();
for (const vak of Object.values(data.merken)) {
  if (vak.merknaam) opMerknaam.set(vak.merknaam.toLowerCase(), vak.beeld);
}

/** Het vaste beeld voor een merk, op naam zoals WooCommerce hem levert. */
export function merkBeeld(naam: string): string {
  return wpUrl(opMerknaam.get(naam.trim().toLowerCase()) ?? "");
}

export const BEELD_ACHTERGROND = data.achtergrond;
