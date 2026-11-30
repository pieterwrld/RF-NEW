"use client";

/* ==========================================================================
   De vaste banden op de homepage.

   Drie stuks: de lopende belofteband, de ronde categorieen, en de stappen
   van bestellen tot retour. De eerste twee bewegen op CSS, de derde tekent
   een lijn mee met het scrollen.
   ========================================================================== */

import { motion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import { useRef } from "react";
import type { Tegelje, Usp } from "@/lib/catalog";
import SectieKop from "./SectieKop";
import {
  Arrow,
  Clock,
  Hanger,
  Lock,
  Package,
  Retour,
  Support,
  TrustStar,
  Truck,
} from "./icons";

const EASE = [0.16, 1, 0.3, 1] as const;

/** De iconen die vanuit de inhoud bij naam worden aangeroepen. */
const ICOON: Record<string, (p: { className?: string }) => React.ReactElement> = {
  clock: Clock,
  truck: Truck,
  lock: Lock,
  retour: Retour,
  doos: Package,
  ster: TrustStar,
  support: Support,
  hanger: Hanger,
};

/* ------------------------------------------------------------- marquee ---
   Donkergroene band die onder de hero door loopt. Twee identieke helften
   achter elkaar, de animatie schuift exact de helft op, dus de naad valt
   nooit in beeld. Elke belofte heeft nu zijn eigen icoon, zodat je de band
   ook leest als je maar een flard ziet. */

export function Marquee({ regels }: { regels: { icoon: string; tekst: string }[] }) {
  const helft = (
    <div className="flex shrink-0 items-center" aria-hidden>
      {regels.map((r, i) => {
        const Icoon = ICOON[r.icoon] ?? TrustStar;
        return (
          <span key={`${r.tekst}-${i}`} className="flex shrink-0 items-center gap-3 px-6 sm:px-9">
            <Icoon className="h-[19px] w-[19px] shrink-0 stroke-current text-trust" />
            <span className="display-500 whitespace-nowrap text-[16px] text-white/90 sm:text-[19px]">
              {r.tekst}
            </span>
          </span>
        );
      })}
    </div>
  );

  return (
    <section aria-label="Onze beloftes" className="rail-hold relative overflow-hidden bg-bos py-4">
      <div className="rail" style={{ ["--dur" as string]: "58s" }}>
        {helft}
        {helft}
      </div>
      {/* Zachte randen, zodat de band niet hard tegen het scherm botst */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-bos to-transparent"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-bos to-transparent"
      />
      {/* Voor wie het niet ziet staat het er gewoon een keer */}
      <ul className="sr-only">
        {regels.map((r) => (
          <li key={r.tekst}>{r.tekst}</li>
        ))}
      </ul>
    </section>
  );
}

/* ------------------------------------------------- ronde categorietegels */

export function RondeCats({
  tegels,
  eyebrow,
  kop,
}: {
  tegels: Required<Tegelje>[];
  eyebrow: string;
  kop: string;
}) {
  return (
    <section className="pt-16 sm:pt-24">
      <div className="wrap">
        <SectieKop
          eyebrow={eyebrow}
          kop={kop}
          className="mb-8"
          actie={
            <Link href="/collectie" className="pb-1 text-[13px] font-semibold text-bos">
              <span className="ul-draw">Alle categorieën</span>
            </Link>
          }
        />
      </div>

      <div className="no-bar flex gap-5 overflow-x-auto px-[var(--gut)] pb-2 sm:gap-7 lg:justify-center">
        {tegels.map((t) => (
          <Link
            key={t.slug}
            href={`/collectie?cat=${t.slug}`}
            className="group flex w-[104px] shrink-0 flex-col items-center text-center sm:w-[136px]"
          >
            <span className="relative block">
              <span
                aria-hidden
                className="absolute -inset-1 rounded-full border border-bos/0 transition-all duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:-inset-[7px] group-hover:border-bos/35"
              />
              <span
                className="shot block aspect-square w-[104px] rounded-full sm:w-[136px]"
                data-label={t.label}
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
              {t.label}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

/* ----------------------------------------------------------- bannerbalken
   De brede beelden die de winkel zelf per afdeling gebruikt. Twee op een
   rij op breed, onder elkaar op een telefoon. */

/** Eén tegel van het bento-raster. De foto staat ruimer dan het vak en
 *  schuift mee met het scrollen; daardoor leeft het beeld zonder dat er iets
 *  springt. */
function Tegel({
  b,
  breed,
  i,
}: {
  b: Required<Tegelje>;
  breed?: boolean;
  i: number;
}) {
  const ref = useRef<HTMLAnchorElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-7%", "7%"]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.8, ease: EASE, delay: i * 0.08 }}
      className={breed ? "sm:col-span-2" : ""}
    >
      <Link
        ref={ref}
        href={`/collectie?cat=${b.slug}`}
        className="group relative block overflow-hidden rounded-2xl"
      >
        <span
          className={`shot dark block ${breed ? "aspect-[16/9] sm:aspect-[21/8]" : "aspect-[4/5] sm:aspect-[3/2]"}`}
          data-label={b.label}
        >
          <motion.img
            src={b.img}
            alt=""
            loading="lazy"
            style={{ y }}
            className="!h-[116%] transition-transform duration-[1100ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.06]"
          />
        </span>

        <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-bos/90 via-bos/20 to-transparent" />

        <span className="absolute inset-x-5 bottom-4 flex items-end justify-between gap-3 sm:inset-x-6 sm:bottom-5">
          <span>
            <span
              className="display block text-white"
              style={{
                fontSize: breed
                  ? "clamp(1.35rem,3.2vw,2.6rem)"
                  : "clamp(1.05rem,1.9vw,1.5rem)",
              }}
            >
              {b.label}
            </span>
            {/* De pijl schuift bij hover vooruit, de streep tekent mee */}
            <span className="mt-1.5 block h-px w-0 bg-white/70 transition-all duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:w-14" />
          </span>
          <span className="glas-groen grid h-10 w-10 shrink-0 place-items-center rounded-full text-white transition-all duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-x-1 group-hover:bg-white group-hover:text-bos sm:h-12 sm:w-12">
            <Arrow className="h-[17px] w-[17px] stroke-current" />
          </span>
        </span>
      </Link>
    </motion.div>
  );
}

/** De afdelingen als bento: de belangrijkste over de volle breedte, de rest
 *  eronder in een raster van twee bij twee. Zo valt meteen op waar de winkel
 *  het zwaartepunt legt, in plaats van zes even grote vakken naast elkaar. */
export function Afdelingen({
  items,
  eyebrow,
  kop,
}: {
  items: Required<Tegelje>[];
  eyebrow: string;
  kop: string;
}) {
  const [breed, ...rest] = items;
  if (!breed) return null;

  return (
    <section className="wrap pt-16 sm:pt-24">
      <SectieKop eyebrow={eyebrow} kop={kop} className="mb-7" />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Tegel b={breed} breed i={0} />
        {rest.slice(0, 4).map((b, n) => (
          <Tegel key={b.slug + b.label} b={b} i={n + 1} />
        ))}
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- stappen
   Van kiezen tot retour, met een lijn die meeloopt terwijl je scrollt. De
   lijn is een eigen element achter de bollen: hij tekent van links naar
   rechts op breed, en van boven naar onder op een telefoon. */

export function Stappen({
  stappen,
  eyebrow,
  kop,
  lead,
}: {
  stappen: Usp[];
  eyebrow: string;
  kop: string;
  lead: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.85", "center 0.55"],
  });
  const schaal = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section className="mt-20 bg-zand py-16 sm:mt-28 sm:py-24">
      <div className="wrap">
        <SectieKop eyebrow={eyebrow} kop={kop} lead={lead} className="mb-12" />

        <div ref={ref} className="relative">
          {/* de lijn: horizontaal op breed, verticaal op smal */}
          <div
            aria-hidden
            className="absolute left-6 top-0 h-full w-px bg-bos/12 sm:left-0 sm:top-6 sm:h-px sm:w-full"
          >
            <motion.span
              className="block h-full w-full origin-top bg-bos/55 sm:origin-left"
              style={{ scaleY: schaal, scaleX: schaal }}
            />
          </div>

          <ol className="relative grid gap-y-10 sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-4">
            {stappen.map((s, i) => {
              const Icoon = ICOON[s.icoon] ?? Package;
              return (
                <motion.li
                  key={s.titel}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 0.6, ease: EASE, delay: i * 0.09 }}
                  className="relative pl-[4.5rem] sm:pl-0"
                >
                  <span className="absolute left-0 top-0 grid h-12 w-12 place-items-center rounded-full bg-bos text-white ring-8 ring-zand sm:relative sm:mb-5">
                    <Icoon className="h-[22px] w-[22px] stroke-current" />
                  </span>
                  <p className="tnum display mb-1.5 text-[15px] text-bos/30">
                    {String(i + 1).padStart(2, "0")}
                  </p>
                  <p className="display-500 text-[19px]">{s.titel}</p>
                  <p className="mt-1.5 max-w-[34ch] text-[14px] leading-relaxed text-mute">
                    {s.tekst}
                  </p>
                </motion.li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
