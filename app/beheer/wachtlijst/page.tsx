import Link from "next/link";
import { redirect } from "next/navigation";
import { isIngelogd } from "@/lib/beheer-auth";
import { getWachtlijst } from "@/lib/wachtlijst";
import { schrapAanmelding } from "../acties";

export const dynamic = "force-dynamic";

/* ==========================================================================
   De wachtlijst.

   Wie zich op de productpagina heeft gemeld voor een uitverkochte maat
   staat hier. Nieuwste bovenaan, en gegroepeerd per artikel, want wat je
   wil weten is niet "wie heeft zich gemeld" maar "welke maat moet ik
   bijbestellen".
   ========================================================================== */

export default async function Wachtlijst() {
  if (!(await isIngelogd())) redirect("/beheer/inloggen");
  const lijst = await getWachtlijst();

  /* Per artikel, en daarbinnen per maat. Wat je wil weten is niet "wie
     heeft zich gemeld" maar "welke maat moet ik bijbestellen, en voor wie
     is hij". */
  type Wachtende = { klant: string; email: string };
  const perArtikel = new Map<
    string,
    { artikel: string; product: string; maten: Map<string, Wachtende[]>; laatst: string }
  >();
  for (const a of lijst) {
    const g =
      perArtikel.get(a.product) ??
      { artikel: a.artikel || a.product, product: a.product, maten: new Map(), laatst: a.op };
    const bij: Wachtende[] = g.maten.get(a.maat) ?? [];
    if (!bij.some((w) => w.email === a.email)) bij.push({ klant: a.klant, email: a.email });
    g.maten.set(a.maat, bij);
    if (a.op > g.laatst) g.laatst = a.op;
    perArtikel.set(a.product, g);
  }
  const groepen = [...perArtikel.values()].sort((a, b) => b.laatst.localeCompare(a.laatst));

  const datum = (s: string) =>
    new Date(s).toLocaleString("nl-NL", { dateStyle: "long", timeStyle: "short" });

  return (
    <div>
      <h1 className="text-[24px] font-bold tracking-tight">Wachtlijst</h1>
      <p className="mt-2 max-w-[62ch] text-[14px] text-mute">
        Bezoekers die gemaild willen worden zodra een uitverkochte maat terug
        is. Het aantal naast een maat is het aantal mensen dat erop wacht;
        dat is meteen je bestelhoeveelheid.
      </p>

      {groepen.length === 0 ? (
        <p className="mt-8 rounded-xl border border-line p-5 text-[14px] text-mute">
          Nog niemand op de lijst.
        </p>
      ) : (
        <div className="mt-7 space-y-4">
          {groepen.map((g) => (
            <div key={g.product} className="rounded-xl border border-line p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <Link
                  href={`/product/${g.product}`}
                  className="text-[15px] font-semibold underline-offset-4 hover:underline"
                >
                  {g.artikel}
                </Link>
                <span className="text-[12px] text-mute">laatste aanmelding {datum(g.laatst)}</span>
              </div>
              <div className="mt-3 space-y-2">
                {[...g.maten.entries()]
                  .sort((a, b) => b[1].length - a[1].length)
                  .map(([maat, wachtenden]) => (
                    <div key={maat || "-"} className="flex flex-wrap items-start gap-x-3 gap-y-1">
                      <span className="tnum min-w-[54px] rounded-lg border border-line px-2 py-1 text-center text-[13px] font-medium">
                        {maat || "alles"}
                      </span>
                      <span className="tnum pt-1 text-[13px] font-semibold">
                        {wachtenden.length}×
                      </span>
                      <span className="flex min-w-0 flex-1 flex-wrap gap-x-3 gap-y-1 pt-1 text-[13px] text-mute">
                        {wachtenden.map((w) => (
                          <span key={w.email} className="inline-flex items-baseline gap-1.5">
                            {w.klant && <span className="text-ink">{w.klant}</span>}
                            <a
                              href={`mailto:${w.email}?subject=${encodeURIComponent(
                                `${g.artikel}${maat ? ` (maat ${maat})` : ""} is weer op voorraad`
                              )}`}
                              className="underline-offset-2 hover:underline"
                            >
                              {w.email}
                            </a>
                            {/* Afstrepen zodra je hem gemaild hebt. De lijst
                                is een werklijst, geen archief. */}
                            <form action={schrapAanmelding} className="inline">
                              <input type="hidden" name="email" value={w.email} />
                              <input type="hidden" name="product" value={g.product} />
                              <input type="hidden" name="maat" value={maat} />
                              <button
                                type="submit"
                                aria-label={`${w.email} van de lijst halen`}
                                className="text-[12px] text-mute-2 underline-offset-2 hover:text-ink hover:underline"
                              >
                                afstrepen
                              </button>
                            </form>
                          </span>
                        ))}
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
