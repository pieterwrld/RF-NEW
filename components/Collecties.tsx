"use client";

/* ==========================================================================
   De collectie.

   Twee filters die tegelijk aanstaan, niet twee standen van dezelfde knop.
   Bovenin kies je de afdeling, daaronder het merk, en de rij past zich aan
   allebei aan. Dat is hoe mensen werkelijk zoeken: een jas van Stone Island,
   niet eerst het een en dan het ander.

   De merkknoppen volgen de gekozen afdeling. Zit er in Dames geen Prada, dan
   staat Prada er niet bij. Zo loop je nooit tegen een lege rij aan, en hoeft
   er geen melding te komen dat er niets gevonden is.
   ========================================================================== */

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import type { CardData } from "@/lib/catalog";
import ProductCard from "./ProductCard";
import Reveal from "./Reveal";
import SectieKop from "./SectieKop";
import { Arrow, Close } from "./icons";

export type PoolItem = CardData & { cats: string[] };
export type CatTab = { slug: string; label: string };

const EASE = [0.16, 1, 0.3, 1] as const;
const ALLES = "alles";

export default function Collecties({
  pool,
  cats,
  beelden,
  eyebrow,
  kop,
  lead,
}: {
  pool: PoolItem[];
  cats: CatTab[];
  /** merknaam -> foto, voor de merkkaarten */
  beelden: Record<string, string>;
  eyebrow: string;
  kop: string;
  lead: string;
}) {
  const [cat, setCat] = useState(ALLES);
  const [merk, setMerk] = useState<string | null>(null);
  const merkBaan = useRef<HTMLDivElement>(null);

  const schuif = (dir: 1 | -1) => {
    const el = merkBaan.current;
    if (!el) return;
    const kaart = el.firstElementChild as HTMLElement | null;
    el.scrollBy({ left: (kaart ? kaart.offsetWidth + 10 : 280) * 3 * dir, behavior: "smooth" });
  };

  /* Eerst op afdeling, want dat bepaalt welke merken er nog toe doen. */
  const inCat = useMemo(
    () => (cat === ALLES ? pool : pool.filter((p) => p.cats.includes(cat))),
    [pool, cat]
  );

  const merken = useMemo(() => {
    const n = new Map<string, number>();
    for (const p of inCat) if (p.brand) n.set(p.brand, (n.get(p.brand) ?? 0) + 1);
    return [...n.entries()]
      .map(([naam, aantal]) => ({ naam, aantal }))
      .sort((a, b) => b.aantal - a.aantal || a.naam.localeCompare(b.naam))
      .slice(0, 14);
  }, [inCat]);

  /* Acht past op elk formaat netjes uit: vier bij twee op breed, twee bij
     vier op een telefoon. */
  const items = useMemo(
    () => (merk ? inCat.filter((p) => p.brand === merk) : inCat).slice(0, 8),
    [inCat, merk]
  );

  /* Een merk dat door de nieuwe afdeling niets meer oplevert, laten we los. */
  const kiesCat = (slug: string) => {
    setCat(slug);
    if (merk) {
      const nog = (slug === ALLES ? pool : pool.filter((p) => p.cats.includes(slug))).some(
        (p) => p.brand === merk
      );
      if (!nog) setMerk(null);
    }
  };

  const catLabel = cats.find((c) => c.slug === cat)?.label;
  const href =
    `/collectie?` +
    [cat !== ALLES ? `cat=${cat}` : "", merk ? `brand=${encodeURIComponent(merk)}` : ""]
      .filter(Boolean)
      .join("&");

  return (
    <section className="wrap pt-16 sm:pt-24">
      <SectieKop eyebrow={eyebrow} kop={kop} lead={lead} className="mb-7" />

      {/* ------------------------------------------------------- afdelingen */}
      <Reveal>
        <div className="no-bar -mx-[var(--gut)] flex gap-2 overflow-x-auto px-[var(--gut)] pb-1">
          {[{ slug: ALLES, label: "Alles" }, ...cats].map((c) => {
            const aan = c.slug === cat;
            return (
              <button
                key={c.slug}
                type="button"
                onClick={() => kiesCat(c.slug)}
                aria-pressed={aan}
                className="knop relative shrink-0 whitespace-nowrap rounded-full px-4 py-2.5 text-[13px] font-bold transition"
              >
                {aan && (
                  <motion.span
                    layoutId="cat-vlak"
                    className="absolute inset-0 rounded-full bg-bos"
                    transition={{ duration: 0.4, ease: EASE }}
                  />
                )}
                <span className={`relative ${aan ? "text-white" : "text-ink hover:text-bos"}`}>
                  {c.label}
                </span>
              </button>
            );
          })}
        </div>
      </Reveal>

      {/* ------------------------------------------------------------ merken
          Een eigen blok met een schuifbare rij merkkaarten. Een merk kiezen
          is daarmee een even grote stap als een afdeling kiezen, en je ziet
          meteen waar het merk voor staat in plaats van alleen de naam. */}
      <Reveal className="mt-4 rounded-2xl bg-surf-2/70 p-4 sm:p-5">
        <div className="mb-3.5 flex items-center justify-between gap-4">
          {/* Bewust geen kapitalen met wijde spatiëring: dit is een label
              binnen een sectie, geen tweede sectiekop. */}
          <p className="text-[13px] font-semibold text-ink">
            Merken <span className="tnum font-normal text-mute">({merken.length})</span>
          </p>
          <AnimatePresence>
            {merk && (
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                type="button"
                onClick={() => setMerk(null)}
                className="flex items-center gap-1.5 text-[12.5px] font-medium text-mute hover:text-ink"
              >
                <Close className="h-3.5 w-3.5 stroke-current" />
                Filter wissen
              </motion.button>
            )}
          </AnimatePresence>
        </div>

        <div className="relative">
          <div
            ref={merkBaan}
            className="no-bar -mx-1 flex gap-2.5 overflow-x-auto scroll-pl-1 px-1 pb-1"
          >
            <AnimatePresence mode="popLayout" initial={false}>
              {merken.map((m) => {
                const aan = m.naam === merk;
                return (
                  <motion.button
                    key={m.naam}
                    layout
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.92 }}
                    transition={{ duration: 0.32, ease: EASE }}
                    type="button"
                    onClick={() => setMerk(aan ? null : m.naam)}
                    aria-pressed={aan}
                    className="group w-[116px] shrink-0 text-left sm:w-[132px]"
                  >
                    <span
                      className={`shot block aspect-square overflow-hidden rounded-xl transition duration-300 ${
                        aan ? "ring-2 ring-bos ring-offset-2 ring-offset-surf-2" : ""
                      }`}
                      data-label={m.naam}
                    >
                      {beelden[m.naam] && (
                        <img
                          src={beelden[m.naam]}
                          alt=""
                          loading="lazy"
                          className="transition-transform duration-[900ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.07]"
                        />
                      )}
                    </span>
                    <span
                      className={`display-500 mt-2 block truncate text-[13px] ${
                        aan ? "text-bos" : "text-ink"
                      }`}
                    >
                      {m.naam}
                    </span>
                    <span className="tnum block text-[11.5px] text-mute">
                      {m.aantal} {m.aantal === 1 ? "artikel" : "artikelen"}
                    </span>
                  </motion.button>
                );
              })}
            </AnimatePresence>
          </div>

          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => schuif(-1)}
              aria-label="Vorige merken"
              className="grid h-9 w-9 place-items-center rounded-full border border-line transition hover:border-bos"
            >
              <Arrow className="h-4 w-4 rotate-180 stroke-current" />
            </button>
            <button
              type="button"
              onClick={() => schuif(1)}
              aria-label="Volgende merken"
              className="grid h-9 w-9 place-items-center rounded-full border border-line transition hover:border-bos"
            >
              <Arrow className="h-4 w-4 stroke-current" />
            </button>
          </div>
        </div>
      </Reveal>

      {/* -------------------------------------------------------------- rij */}
      <div className="mt-8 min-w-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${cat}-${merk ?? ""}`}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4, ease: EASE }}
          >
            {items.length > 0 ? (
              /* Raster in plaats van een schuifbare rij. In een rij zag je
                 op een telefoon maar twee artikelen, en de rest moest je
                 raden. Zo staan er meteen zes. */
              <ul className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 xl:grid-cols-4">
                {items.map((it, n) => (
                  <motion.li
                    key={it.id}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, ease: EASE, delay: Math.min(n, 7) * 0.04 }}
                  >
                    <ProductCard p={it} priority={n < 2} />
                  </motion.li>
                ))}
              </ul>
            ) : (
              <p className="py-12 text-[14px] text-mute">
                Hier ligt nu niets. Kies een andere afdeling of een ander merk.
              </p>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {items.length > 0 && (
        <Link
          href={href}
          className="mt-7 inline-flex items-center gap-2 text-[13px] font-semibold text-bos"
        >
          <span className="ul-draw">
            {merk && catLabel
              ? `Alle ${merk} in ${catLabel.toLowerCase()}`
              : merk
                ? `Alles van ${merk}`
                : catLabel
                  ? `Alles uit ${catLabel.toLowerCase()}`
                  : "Alles in de collectie"}
          </span>
          <Arrow className="h-4 w-4 stroke-current" />
        </Link>
      )}
    </section>
  );
}
