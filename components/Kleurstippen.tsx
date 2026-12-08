import Link from "next/link";
import type { Kleur } from "@/lib/kleuren";

/* ==========================================================================
   De kleurstippen onder een productnaam.

   Hetzelfde als op de oude site: één stip per kleur waarin dit model er
   is, de kleur die je nu bekijkt met een ring eromheen, en klikken brengt
   je naar datzelfde model in die andere kleur.

   Twee dingen die makkelijk misgaan en hier bewust goed staan:

   - Een bijna-witte stip verdwijnt op een witte achtergrond. Daarom
     krijgt elke stip een dunne rand, en een lichte kleur een iets
     donkerdere. Zonder dat zag je bij "White" alleen een gat.

   - Dit zit in een kaart die zelf al één grote link naar het artikel is.
     Een link in een link mag niet van HTML en geeft rare sprongen. De
     stippen staan daarom buiten dat blok, onder de naam, net als op de
     oude site.
   ========================================================================== */

/** Hoe licht is deze kleur? Nul is zwart, één is wit. De gewichten zijn
 *  die van de helderheid zoals een oog hem ziet: groen telt zwaarder dan
 *  blauw. Daarmee bepalen we of een stip een donkerdere rand nodig heeft. */
function licht(hex: string): number {
  const h = hex.replace("#", "").trim();
  const vol = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  if (vol.length !== 6) return 0.5;
  const n = Number.parseInt(vol, 16);
  if (!Number.isFinite(n)) return 0.5;
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

export default function Kleurstippen({
  kleuren,
  huidig,
  totaal,
  formaat = "klein",
}: {
  kleuren: Kleur[];
  /** De slug van het artikel waar je nu naar kijkt. */
  huidig: string;
  /** Hoeveel kleuren de groep echt telt, als `kleuren` is ingekort. */
  totaal?: number;
  formaat?: "klein" | "groot";
}) {
  if (kleuren.length < 2) return null;

  const maat = formaat === "groot" ? "h-4 w-4" : "h-3 w-3";
  const meer = Math.max(0, (totaal ?? kleuren.length) - kleuren.length);

  return (
    <div className="mt-1.5 flex flex-wrap items-center gap-1.5" aria-label="Beschikbare kleuren">
      {kleuren.map((k) => {
        const actief = k.slug === huidig;
        const rand = licht(k.hex) > 0.82 ? "rgba(0,0,0,.22)" : "rgba(0,0,0,.10)";
        const stip = (
          <span
            className={`block rounded-full ${maat}`}
            style={{ background: k.hex, boxShadow: `inset 0 0 0 1px ${rand}` }}
          />
        );

        if (actief) {
          return (
            <span
              key={k.slug}
              title={k.naam}
              aria-current="true"
              aria-label={`${k.naam}, de kleur die je nu bekijkt`}
              className="grid place-items-center rounded-full p-[2px] ring-1 ring-bos"
            >
              {stip}
            </span>
          );
        }

        return (
          <Link
            key={k.slug}
            href={`/product/${k.slug}`}
            title={k.naam}
            aria-label={`Bekijk dit model in ${k.naam}`}
            className="grid place-items-center rounded-full p-[2px] ring-1 ring-transparent transition hover:ring-line"
          >
            {stip}
          </Link>
        );
      })}
      {meer > 0 && (
        <span className="tnum text-[10px] leading-none text-mute" title={`Nog ${meer} kleuren`}>
          +{meer}
        </span>
      )}
    </div>
  );
}
