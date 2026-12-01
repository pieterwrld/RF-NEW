import { redirect } from "next/navigation";
import { isIngelogd } from "@/lib/beheer-auth";
import { getBeheerd } from "@/lib/inhoud";
import { getCatalog, navCats } from "@/lib/catalog";
import { Bewaar, Blok, Veld } from "@/components/beheer/Velden";
import { bewaarVolgorde } from "../acties";

export const dynamic = "force-dynamic";

/* ==========================================================================
   Volgorde van producten binnen een categorie.

   Je geeft een lijstje productslugs op; die komen in die volgorde vooraan.
   Alles wat je niet noemt volgt daarachter zoals het nu al gaat. Zo hoef je
   nooit een hele categorie over te typen om één artikel vooraan te zetten.
   ========================================================================== */

export default async function Volgorde({
  searchParams,
}: {
  searchParams: Promise<{ cat?: string }>;
}) {
  if (!(await isIngelogd())) redirect("/beheer/inloggen");

  const [{ cat }, beheerd, cats, { products }] = await Promise.all([
    searchParams,
    getBeheerd(),
    navCats(40),
    getCatalog(),
  ]);

  const gekozen = cat ?? cats[0]?.slug ?? "";
  const huidig = (beheerd.volgorde ?? {})[gekozen] ?? [];
  const inCat = products.filter((p) => p.cats.includes(gekozen)).slice(0, 40);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-[24px] font-bold tracking-tight">Volgorde</h1>
        <p className="mt-2 max-w-[66ch] text-[14px] leading-relaxed text-mute">
          Zet de artikelen die je vooraan wilt hebben bovenaan de lijst. Wat je niet noemt komt
          er in de gewone volgorde achteraan, dus je hoeft nooit alles op te schrijven.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {cats.map((c) => (
          <a
            key={c.slug}
            href={`/beheer/volgorde?cat=${c.slug}`}
            className={`rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium transition ${
              c.slug === gekozen
                ? "border-bos bg-bos text-white"
                : "border-line hover:border-bos/45"
            }`}
          >
            {c.name}
          </a>
        ))}
      </div>

      <form action={bewaarVolgorde} className="space-y-4">
        <input type="hidden" name="cat" value={gekozen} />
        <Blok titel={`Volgorde voor ${gekozen}`}>
          <label className="block">
            <span className="text-[13px] font-medium">Productslugs, één per regel</span>
            <textarea
              name="slugs"
              rows={8}
              defaultValue={huidig.join("\n")}
              className="mt-1.5 w-full rounded-lg border border-line bg-surf px-3 py-2 font-mono text-[13px] outline-none focus:border-bos"
            />
            <span className="mt-1 block text-[12px] text-mute">
              Leeg laten zet de volgorde terug naar normaal.
            </span>
          </label>
          <Bewaar label="Volgorde opslaan" />
        </Blok>
      </form>

      <Blok
        titel={`Artikelen in ${gekozen}`}
        uitleg="Klik een slug aan om hem te kopiëren naar het veld hierboven."
      >
        <ul className="grid gap-x-6 gap-y-1.5 text-[13px] sm:grid-cols-2">
          {inCat.map((p) => (
            <li key={p.id} className="flex items-baseline gap-2">
              <code className="shrink-0 rounded bg-surf-2 px-1.5 text-[12px]">{p.slug}</code>
              <span className="min-w-0 truncate text-mute">{p.name}</span>
            </li>
          ))}
          {inCat.length === 0 && (
            <li className="text-mute">Deze categorie heeft op dit moment geen artikelen.</li>
          )}
        </ul>
      </Blok>
    </div>
  );
}
