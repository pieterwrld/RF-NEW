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
import Kop from "./Kop";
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

export function RondeCats({ tegels }: { tegels: Required<Tegelje>[] }) {
  return (
    <section className="pt-16 sm:pt-24">
      <div className="wrap">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="micro mb-2.5 text-mute">Shop per categorie</p>
            <Kop dun="Waar wil je" vet="heen" className="text-[clamp(1.6rem,3.6vw,2.5rem)]" />
          </div>
          <Link href="/collectie" className="pb-1 text-[13px] font-semibold text-bos">
            <span className="ul-draw">Alle categorieen</span>
          </Link>
        </div>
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

export function Banners({ items }: { items: Required<Tegelje>[] }) {
  return (
    <section className="wrap pt-16 sm:pt-24">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((b, i) => (
          <motion.div
            key={b.slug + b.label}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, ease: EASE, delay: (i % 3) * 0.07 }}
          >
            <Link
              href={`/collectie?cat=${b.slug}`}
              className="group relative block overflow-hidden rounded-2xl"
            >
              <span className="shot dark block aspect-[16/9]" data-label={b.label}>
                <img
                  src={b.img}
                  alt=""
                  loading="lazy"
                  className="transition-transform duration-[1000ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.07]"
                />
              </span>
              <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-bos/85 via-bos/15 to-transparent" />
              <span className="absolute inset-x-5 bottom-4 flex items-center justify-between gap-3">
                <span className="display text-[clamp(1rem,1.9vw,1.35rem)] text-white">
                  {b.label}
                </span>
                <span className="glas-groen grid h-10 w-10 shrink-0 place-items-center rounded-full text-white transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-x-1">
                  <Arrow className="h-[17px] w-[17px] stroke-current" />
                </span>
              </span>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- stappen
   Van kiezen tot retour, met een lijn die meeloopt terwijl je scrollt. De
   lijn is een eigen element achter de bollen: hij tekent van links naar
   rechts op breed, en van boven naar onder op een telefoon. */

export function Stappen({ stappen }: { stappen: Usp[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.85", "center 0.55"],
  });
  const schaal = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section className="mt-20 bg-zand py-16 sm:mt-28 sm:py-24">
      <div className="wrap">
        <div className="mb-12 max-w-[52ch]">
          <p className="micro mb-3 text-bos">Zo gaat het</p>
          <Kop
            dun="Van jouw maat"
            vet="naar jouw deur"
            className="text-[clamp(1.6rem,3.6vw,2.5rem)]"
          />
          <p className="mt-4 text-[15px] leading-relaxed text-mute">
            Geen voorraad die ergens anders ligt en geen levertijd van weken. Wat je hier ziet
            ligt in het magazijn en gaat vandaag nog mee.
          </p>
        </div>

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
