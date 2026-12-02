import Link from "next/link";
import { navCats } from "@/lib/catalog";
import { catBeeld } from "@/lib/beeld";
import { Arrow } from "@/components/icons";

export const metadata = { title: "Pagina niet gevonden", robots: { index: false } };
export const revalidate = 3600;

/* ==========================================================================
   De pagina voor wie ergens uitkomt wat er niet meer is.

   De winkel draaide jaren op WordPress en er staan links naar oude
   pagina's in Google, in nieuwsbrieven en in berichten die mensen hebben
   bewaard. De bekende daarvan leiden we om, maar je kunt ze niet allemaal
   kennen.

   Daarom is dit geen kale foutmelding maar een vertrekpunt: zoeken, de
   afdelingen, en de paar pagina's waar de meeste vragen over gaan. Iemand
   die hier terechtkomt was ergens naar op zoek.
   ========================================================================== */

const HULP = [
  ["Verzending en levering", "/verzending"],
  ["Retourneren", "/retourneren"],
  ["Veelgestelde vragen", "/veelgestelde-vragen"],
  ["Contact", "/contact"],
] as const;

export default async function NietGevonden() {
  const cats = await navCats(6).catch(() => []);

  return (
    <div className="wrap pt-[calc(var(--kop-h)+2rem)] pb-14 sm:pb-20">
      <p className="micro text-mute">Pagina niet gevonden</p>
      <h1 className="display mt-3 max-w-[18ch] text-[clamp(2rem,7vw,3.6rem)] leading-[1.0]">
        Deze pagina is er niet meer
      </h1>
      <p className="mt-4 max-w-[52ch] text-[15px] leading-relaxed text-mute">
        We hebben de winkel opnieuw opgebouwd, en een enkel oud adres is onderweg
        blijven liggen. De artikelen staan er allemaal nog; hieronder vind je ze terug.
      </p>

      <form action="/collectie" className="mt-7 flex max-w-[460px] gap-2">
        <input
          type="search"
          name="q"
          placeholder="Zoek op merk of artikel"
          aria-label="Zoeken in de collectie"
          className="h-[52px] w-full rounded-xl border border-line bg-white px-4 text-[15px] outline-none transition focus:border-bos"
        />
        <button
          type="submit"
          className="knop grid h-[52px] shrink-0 place-items-center rounded-xl bg-bos px-6 text-[15px] font-bold text-white transition hover:bg-bos-2"
        >
          Zoeken
        </button>
      </form>

      {cats.length > 0 && (
        <>
          <h2 className="mt-12 text-[15px] font-bold tracking-tight">Of begin hier</h2>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {cats.map((c) => (
              <li key={c.slug}>
                <Link href={`/collectie?cat=${c.slug}`} className="group block">
                  <span className="block overflow-hidden rounded-xl bg-surf-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={catBeeld(c.slug)}
                      alt=""
                      aria-hidden
                      className="aspect-[4/5] w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                      loading="lazy"
                    />
                  </span>
                  <span className="mt-2 block text-[14px] font-medium">{c.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}

      <div className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-2.5 border-t border-line pt-6 text-[14px]">
        <Link href="/collectie" className="inline-flex items-center gap-1.5 font-semibold">
          Alle artikelen
          <Arrow className="h-4 w-4 stroke-current" />
        </Link>
        {HULP.map(([naam, pad]) => (
          <Link key={pad} href={pad} className="text-mute hover:text-ink">
            {naam}
          </Link>
        ))}
      </div>
    </div>
  );
}
