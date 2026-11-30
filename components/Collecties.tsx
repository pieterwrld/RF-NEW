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
import { useMemo, useState } from "react";
import type { CardData } from "@/lib/catalog";
import ProductRail from "./ProductRail";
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
  eyebrow,
  kop,
  lead,
}: {
  pool: PoolItem[];
  cats: CatTab[];
  eyebrow: string;
  kop: string;
  lead: string;
}) {
  const [cat, setCat] = useState(ALLES);
  const [merk, setMerk] = useState<string | null>(null);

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

  const items = useMemo(
    () => (merk ? inCat.filter((p) => p.brand === merk) : inCat).slice(0, 16),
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
                className="relative shrink-0 whitespace-nowrap rounded-full px-4 py-2.5 text-[13px] font-semibold transition"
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
          Dunner vormgegeven dan de afdelingen, zodat je ziet dat dit de
          tweede stap is en niet een tweede keuze van hetzelfde soort. */}
      <Reveal className="mt-3 border-t border-line pt-3">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-2">
          <span className="micro mr-1 text-mute-2">Merk</span>

          <AnimatePresence mode="popLayout">
            {merken.map((m) => {
              const aan = m.naam === merk;
              return (
                <motion.button
                  key={m.naam}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.3, ease: EASE }}
                  type="button"
                  onClick={() => setMerk(aan ? null : m.naam)}
                  aria-pressed={aan}
                  className={`shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-[12.5px] transition ${
                    aan
                      ? "border-bos bg-bos/[0.07] font-semibold text-bos"
                      : "border-line text-mute hover:border-bos/40 hover:text-ink"
                  }`}
                >
                  {m.naam}
                  <span className="tnum ml-1.5 text-[11px] opacity-45">{m.aantal}</span>
                </motion.button>
              );
            })}
          </AnimatePresence>

          <AnimatePresence>
            {merk && (
              <motion.button
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: "auto" }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.25, ease: EASE }}
                type="button"
                onClick={() => setMerk(null)}
                className="ml-1 flex shrink-0 items-center gap-1 overflow-hidden whitespace-nowrap text-[12px] font-medium text-mute hover:text-ink"
              >
                <Close className="h-3.5 w-3.5 stroke-current" />
                wissen
              </motion.button>
            )}
          </AnimatePresence>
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
              <ProductRail items={items} />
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
