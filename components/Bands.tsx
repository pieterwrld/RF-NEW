/* ==========================================================================
   Vaste banden op de homepage. Alles zonder client-code: de beweging komt
   uit CSS en de hover ook, dus hier reist geen JavaScript mee.
   ========================================================================== */

import Link from "next/link";
import { Clock, Retour, Ruler, Truck } from "./icons";

/* ------------------------------------------------------------- marquee ---
   Donkergroene band die onder de hero door loopt. Twee identieke helften
   achter elkaar, de animatie schuift exact de helft op, dus de naad valt
   nooit in beeld. */

export function Marquee({ regels }: { regels: string[] }) {
  const helft = (
    <div className="flex shrink-0 items-center">
      {regels.map((r, i) => (
        <span key={`${r}-${i}`} className="flex shrink-0 items-center">
          <span className="display-500 whitespace-nowrap px-6 text-[17px] text-white/90 sm:px-9 sm:text-[21px]">
            {r}
          </span>
          <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-trust" />
        </span>
      ))}
    </div>
  );

  return (
    <section aria-label="Onze beloftes" className="rail-hold relative overflow-hidden bg-bos py-4">
      <div className="rail" style={{ ["--dur" as string]: "52s" }}>
        {helft}
        {helft}
      </div>
    </section>
  );
}

/* ------------------------------------------------- ronde categorietegels */

export type Tegel = { slug: string; name: string; count: number; img: string };

export function RondeCats({ tegels }: { tegels: Tegel[] }) {
  return (
    <section className="pt-16 sm:pt-20">
      <div className="wrap">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <h2 className="display text-[clamp(1.9rem,4.6vw,3.1rem)]">Waar wil je heen</h2>
          <Link href="/collectie" className="pb-1 text-[13px] font-semibold text-bos">
            <span className="ul-draw">Alle categorieen</span>
          </Link>
        </div>
      </div>

      {/* Schuift op mobiel, staat als rij op breed. Geen losse mobiele versie. */}
      <div className="no-bar flex gap-5 overflow-x-auto px-[var(--gut)] pb-2 sm:gap-7 lg:justify-center">
        {tegels.map((t) => (
          <Link
            key={t.slug}
            href={`/collectie?cat=${t.slug}`}
            className="group flex w-[104px] shrink-0 flex-col items-center text-center sm:w-[132px]"
          >
            <span className="relative block">
              {/* De ring groeit bij hover naar buiten, de foto blijft staan */}
              <span
                aria-hidden
                className="absolute -inset-1 rounded-full border border-bos/0 transition-all duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:-inset-[7px] group-hover:border-bos/35"
              />
              <span
                className="shot block aspect-square w-[104px] rounded-full sm:w-[132px]"
                data-label={t.name}
              >
                <img
                  src={t.img}
                  alt=""
                  loading="lazy"
                  className="transition-transform duration-[900ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.08]"
                />
              </span>
            </span>
            <span className="display-500 mt-3.5 block text-[15px] group-hover:text-bos sm:text-[17px]">
              {t.name}
            </span>
            <span className="tnum mt-0.5 block text-[12px] text-mute">
              {t.count} {t.count === 1 ? "artikel" : "artikelen"}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------- zo werkt het */

const STAPPEN = [
  {
    icoon: Clock,
    titel: "Voor 17:00 besteld",
    tekst: "Op werkdagen gaat je pakket dezelfde dag de deur uit.",
  },
  {
    icoon: Truck,
    titel: "Morgen in huis",
    tekst: "Met track en trace, zodat je weet waar het blijft.",
  },
  {
    icoon: Ruler,
    titel: "Twijfel over de maat",
    tekst: "Stuur je lengte en gewicht via WhatsApp, dan denken we mee.",
  },
  {
    icoon: Retour,
    titel: "14 dagen bedenktijd",
    tekst: "Past het niet, dan stuur je het ongedragen terug.",
  },
];

export function ZoWerktHet() {
  return (
    <section className="mt-20 bg-zand py-16 sm:mt-28 sm:py-20">
      <div className="wrap">
        <h2 className="display mb-10 max-w-[22ch] text-[clamp(1.9rem,4.6vw,3.1rem)]">
          Besteld bij een winkel die opneemt
        </h2>
        <ul className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {STAPPEN.map((s, i) => {
            const Icoon = s.icoon;
            return (
              <li key={s.titel}>
                <span className="mb-5 flex items-center gap-3">
                  <span className="grid h-12 w-12 place-items-center rounded-full bg-bos text-white">
                    <Icoon className="h-[22px] w-[22px] stroke-current" />
                  </span>
                  <span className="tnum display text-[22px] text-bos/25">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </span>
                <p className="display-500 text-[19px]">{s.titel}</p>
                <p className="mt-1.5 max-w-[34ch] text-[14px] leading-relaxed text-mute">
                  {s.tekst}
                </p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
