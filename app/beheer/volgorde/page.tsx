import Link from "next/link";
import { redirect } from "next/navigation";
import { isIngelogd } from "@/lib/beheer-auth";
import { getBeheerd } from "@/lib/inhoud";
import { getCatalog } from "@/lib/catalog";
import { Bewaar } from "@/components/beheer/Velden";
import VolgordeKiezer, { type Artikel } from "@/components/beheer/VolgordeKiezer";
import { bewaarVolgorde } from "../acties";

export const dynamic = "force-dynamic";

/* ==========================================================================
   Volgorde van de artikelen binnen een afdeling.

   Alle afdelingen staan hier, opgedeeld zoals in het menu van de winkel:
   eerst de hoofdafdelingen, daaronder waar je echt op klikt. Dat is
   dezelfde indeling die een bezoeker ziet, dus je hoeft niet te vertalen
   tussen wat jij ordent en wat hij vindt.
   ========================================================================== */

/* De hoofdafdelingen, in de volgorde van het menu. */
const AFDELINGEN: [string, string[]][] = [
  ["Heren", ["heren"]],
  ["Dames", ["dames"]],
  ["Kids", ["kids"]],
  ["Schoenen", ["schoenen"]],
  ["Uitgelicht", ["nieuw", "sale", "bestsellers"]],
];

export default async function Volgorde({
  searchParams,
}: {
  searchParams: Promise<{ cat?: string }>;
}) {
  if (!(await isIngelogd())) redirect("/beheer/inloggen");

  const [{ cat }, beheerd, { products, facets }] = await Promise.all([
    searchParams,
    getBeheerd(),
    getCatalog(),
  ]);

  /* Elke categorie waar echt iets in ligt, met het aantal erbij. Een
     afdeling zonder artikelen hoeft niet geordend te worden. */
  const alle = facets.cats.filter((c) => c.count > 0);
  const gekozen = cat ?? "heren";
  const ingesteld = beheerd.volgorde ?? {};

  /* De groepjes: wat onder een hoofdafdeling valt herkennen we aan de
     artikelen zelf, want die dragen hun afdeling met zich mee. */
  const groepen: { kop: string; cats: typeof alle }[] = [];
  const gehad = new Set<string>();
  for (const [kop, hoofd] of AFDELINGEN) {
    const inGroep = alle.filter((c) => {
      if (gehad.has(c.slug)) return false;
      if (hoofd.includes(c.slug)) return true;
      /* Onderafdeling: de meeste artikelen in deze categorie horen ook
         bij de hoofdafdeling. */
      const inCat = products.filter((p) => p.cats.includes(c.slug));
      if (!inCat.length) return false;
      const raak = inCat.filter((p) => hoofd.some((h) => p.cats.includes(h))).length;
      return raak / inCat.length > 0.6;
    });
    inGroep.forEach((c) => gehad.add(c.slug));
    if (inGroep.length) groepen.push({ kop, cats: inGroep });
  }
  const overig = alle.filter((c) => !gehad.has(c.slug));
  if (overig.length) groepen.push({ kop: "Overig", cats: overig });

  const inCat = products.filter((p) => p.cats.includes(gekozen));
  const artikelen: Artikel[] = inCat.map((p) => ({
    slug: p.slug,
    naam: p.name,
    merk: p.brand,
    foto: p.images[0]?.c ?? "",
    opVoorraad: p.inStock,
  }));
  const naam = alle.find((c) => c.slug === gekozen)?.name ?? gekozen;

  return (
    <div className="space-y-7">
      <div>
        <h1 className="text-[24px] font-bold tracking-tight">Volgorde</h1>
        <p className="mt-2 max-w-[66ch] text-[14px] leading-relaxed text-mute">
          Kies per afdeling welke artikelen vooraan staan. Wat je niet aanwijst komt daarachter
          in de volgorde van de winkel zelf, nieuwste voorop. Je hoeft dus nooit een hele
          afdeling te ordenen om één artikel bovenaan te krijgen.
        </p>
      </div>

      {/* ------------------------------------------------- de afdelingen */}
      <div className="space-y-4 rounded-xl border border-line p-5">
        {groepen.map((g) => (
          <div key={g.kop}>
            <p className="micro mb-2 text-mute">{g.kop}</p>
            <div className="flex flex-wrap gap-1.5">
              {g.cats.map((c) => {
                const aan = c.slug === gekozen;
                const heeft = (ingesteld[c.slug] ?? []).length;
                return (
                  <Link
                    key={c.slug}
                    href={`/beheer/volgorde?cat=${c.slug}`}
                    className={`flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium transition ${
                      aan ? "border-bos bg-bos text-white" : "border-line hover:border-bos/45"
                    }`}
                  >
                    {c.name}
                    <span className={aan ? "text-white/60" : "text-mute-2"}>{c.count}</span>
                    {heeft > 0 && (
                      <span
                        className={`grid h-[18px] min-w-[18px] place-items-center rounded-full px-1 text-[10px] font-bold ${
                          aan ? "bg-white/25 text-white" : "bg-bos text-white"
                        }`}
                        title={`${heeft} vooraan gezet`}
                      >
                        {heeft}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* ---------------------------------------------------- de kiezer */}
      <form action={bewaarVolgorde} className="space-y-5 rounded-xl border border-line p-5">
        <input type="hidden" name="cat" value={gekozen} />
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-[17px] font-bold tracking-tight">{naam}</h2>
          <span className="text-[13px] text-mute">
            {artikelen.length} {artikelen.length === 1 ? "artikel" : "artikelen"}
          </span>
        </div>

        {artikelen.length === 0 ? (
          <p className="text-[13px] text-mute">
            In deze afdeling ligt op dit moment niets. Zodra er een artikel bij komt staat het
            hier vanzelf.
          </p>
        ) : (
          <>
            <VolgordeKiezer artikelen={artikelen} begin={ingesteld[gekozen] ?? []} />
            <div className="flex flex-wrap items-center gap-4 border-t border-line pt-4">
              <Bewaar label="Volgorde opslaan" />
              <Link
                href={`/collectie?cat=${gekozen}`}
                target="_blank"
                className="text-[13px] font-medium underline"
              >
                Bekijk deze afdeling in de winkel
              </Link>
            </div>
          </>
        )}
      </form>
    </div>
  );
}
