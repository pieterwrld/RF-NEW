"use client";

import { useMemo, useState } from "react";
import { Arrow, Check, Close } from "@/components/icons";
import { plat, zoekWoorden } from "@/lib/format";

/* ==========================================================================
   De volgorde van een categorie, met de artikelen zelf voor je neus.

   Eerder was dit een tekstvak waar je productslugs in moest typen. Dat
   werkt alleen als je die slugs uit je hoofd kent, en niemand kent ze uit
   zijn hoofd. Nu klik je een artikel aan en staat hij vooraan; met de
   pijlen schuif je hem naar links of rechts.

   Wat je niet aanwijst blijft achteraan staan in de volgorde van de
   winkel zelf. Je hoeft dus nooit een hele categorie te ordenen om één
   artikel vooraan te zetten.
   ========================================================================== */

export type Artikel = {
  slug: string;
  naam: string;
  merk: string;
  foto: string;
  opVoorraad: boolean;
};

export default function VolgordeKiezer({
  artikelen,
  begin,
}: {
  artikelen: Artikel[];
  begin: string[];
}) {
  /* Alleen slugs bewaren die er ook echt nog zijn: een artikel dat uit de
     winkel is gehaald hoort niet als lege plek in de lijst te blijven
     staan. */
  const bestaat = useMemo(() => new Set(artikelen.map((a) => a.slug)), [artikelen]);
  const [vooraan, setVooraan] = useState<string[]>(() => begin.filter((s) => bestaat.has(s)));
  const [zoek, setZoek] = useState("");

  const opSlug = useMemo(() => new Map(artikelen.map((a) => [a.slug, a])), [artikelen]);

  const rest = useMemo(() => {
    const gekozen = new Set(vooraan);
    const woorden = zoekWoorden(zoek);
    return artikelen.filter((a) => {
      if (gekozen.has(a.slug)) return false;
      if (!woorden.length) return true;
      const hooiberg = plat(`${a.merk} ${a.naam}`);
      return woorden.every((w) => hooiberg.includes(w));
    });
  }, [artikelen, vooraan, zoek]);

  const schuif = (i: number, naar: number) => {
    setVooraan((v) => {
      const j = i + naar;
      if (j < 0 || j >= v.length) return v;
      const uit = [...v];
      [uit[i], uit[j]] = [uit[j], uit[i]];
      return uit;
    });
  };

  return (
    <div className="space-y-7">
      <input type="hidden" name="slugs" value={vooraan.join("\n")} />

      {/* ------------------------------------------------------- vooraan */}
      <section>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-[14px] font-bold tracking-tight">
            Staat vooraan{" "}
            <span className="font-normal text-mute">
              ({vooraan.length} {vooraan.length === 1 ? "artikel" : "artikelen"})
            </span>
          </h3>
          {vooraan.length > 0 && (
            <button
              type="button"
              onClick={() => setVooraan([])}
              className="text-[12.5px] text-mute underline hover:text-ink"
            >
              Alles loslaten
            </button>
          )}
        </div>

        {vooraan.length === 0 ? (
          <p className="mt-2 rounded-lg border border-dashed border-line px-4 py-5 text-[13px] text-mute">
            Nog niets gekozen. Deze categorie staat in de volgorde van de winkel zelf, nieuwste
            voorop. Klik hieronder een artikel aan om het vooraan te zetten.
          </p>
        ) : (
          <ol className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
            {vooraan.map((slug, i) => {
              const a = opSlug.get(slug);
              if (!a) return null;
              return (
                <li key={slug} className="rounded-xl border border-bos/40 bg-surf-2 p-2">
                  <div className="relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={a.foto}
                      alt=""
                      aria-hidden
                      className="aspect-[3/4] w-full rounded-lg bg-white object-cover"
                    />
                    <span className="tnum absolute left-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full bg-bos text-[11px] font-bold text-white">
                      {i + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => setVooraan((v) => v.filter((s) => s !== slug))}
                      aria-label={`${a.naam} niet meer vooraan`}
                      className="absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full bg-white/90 transition hover:bg-white"
                    >
                      <Close className="h-3 w-3 stroke-ink" />
                    </button>
                  </div>
                  <p className="mt-1.5 truncate text-[11.5px] font-medium">{a.merk}</p>
                  <p className="truncate text-[11.5px] text-mute">{a.naam}</p>
                  <div className="mt-1.5 flex gap-1">
                    <button
                      type="button"
                      onClick={() => schuif(i, -1)}
                      disabled={i === 0}
                      aria-label="Naar voren"
                      className="grid h-7 flex-1 place-items-center rounded border border-line transition hover:border-bos disabled:opacity-30"
                    >
                      <Arrow className="h-3.5 w-3.5 rotate-180 stroke-ink" />
                    </button>
                    <button
                      type="button"
                      onClick={() => schuif(i, 1)}
                      disabled={i === vooraan.length - 1}
                      aria-label="Naar achteren"
                      className="grid h-7 flex-1 place-items-center rounded border border-line transition hover:border-bos disabled:opacity-30"
                    >
                      <Arrow className="h-3.5 w-3.5 stroke-ink" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      {/* ---------------------------------------------------- de rest */}
      <section>
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h3 className="text-[14px] font-bold tracking-tight">
            De rest <span className="font-normal text-mute">({rest.length})</span>
          </h3>
          <input
            value={zoek}
            onChange={(e) => setZoek(e.target.value)}
            placeholder="Zoek op naam of merk"
            className="h-9 w-full max-w-[260px] rounded-lg border border-line bg-white px-3 text-[13px] outline-none focus:border-bos"
          />
        </div>

        <ul className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {rest.slice(0, 60).map((a) => (
            <li key={a.slug}>
              <button
                type="button"
                onClick={() => setVooraan((v) => [...v, a.slug])}
                className="group block w-full rounded-xl border border-line p-2 text-left transition hover:border-bos"
              >
                <span className="relative block">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={a.foto}
                    alt=""
                    aria-hidden
                    className="aspect-[3/4] w-full rounded-lg bg-surf-2 object-cover"
                  />
                  <span className="absolute inset-0 grid place-items-center rounded-lg bg-bos/0 opacity-0 transition group-hover:bg-bos/70 group-hover:opacity-100">
                    <Check className="h-6 w-6 stroke-white" />
                  </span>
                  {!a.opVoorraad && (
                    <span className="absolute inset-x-1.5 bottom-1.5 rounded bg-white/90 py-0.5 text-center text-[10px] font-semibold uppercase tracking-wide">
                      Uitverkocht
                    </span>
                  )}
                </span>
                <span className="mt-1.5 block truncate text-[11.5px] font-medium">{a.merk}</span>
                <span className="block truncate text-[11.5px] text-mute">{a.naam}</span>
              </button>
            </li>
          ))}
        </ul>
        {rest.length > 60 && (
          <p className="mt-3 text-[12.5px] text-mute">
            Er zijn er meer dan zestig. Zoek op naam of merk om de rest te vinden.
          </p>
        )}
        {rest.length === 0 && (
          <p className="mt-2 text-[13px] text-mute">
            {zoek ? "Niets gevonden met die zoekterm." : "Alles staat al vooraan."}
          </p>
        )}
      </section>
    </div>
  );
}
