"use client";

/* ==========================================================================
   Collecties.

   Een sectie waarin meerdere afdelingen onder elkaar passen zonder dat de
   pagina drie keer zo lang wordt. Je kiest bovenin waar je naar kijkt, en
   de rij eronder wisselt mee.

   Twee ingangen, want mensen zoeken op twee manieren: de een weet welk
   soort stuk hij zoekt, de ander weet welk merk. Allebei klikbaar.

   De producten reizen een keer mee als platte lijst; de tabbladen bewaren
   alleen nummers. Anders staat hetzelfde artikel vijf keer in de pagina.
   ========================================================================== */

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { CardData } from "@/lib/catalog";
import ProductRail from "./ProductRail";
import Kop from "./Kop";
import { Arrow } from "./icons";

export type Tab = { key: string; label: string; ids: number[]; href: string };

const EASE = [0.16, 1, 0.3, 1] as const;

export default function Collecties({
  producten,
  cats,
  merken,
}: {
  producten: CardData[];
  cats: Tab[];
  merken: Tab[];
}) {
  const [modus, setModus] = useState<"cat" | "merk">("cat");
  const tabs = modus === "cat" ? cats : merken;
  const [gekozen, setGekozen] = useState(0);

  const index = useMemo(() => {
    const m = new Map<number, CardData>();
    for (const p of producten) m.set(p.id, p);
    return m;
  }, [producten]);

  const tab = tabs[Math.min(gekozen, tabs.length - 1)];
  const items = useMemo(
    () => (tab ? tab.ids.map((id) => index.get(id)).filter(Boolean) as CardData[] : []),
    [tab, index]
  );

  const wissel = (m: "cat" | "merk") => {
    setModus(m);
    setGekozen(0);
  };

  if (!tab) return null;

  return (
    <section className="wrap pt-16 sm:pt-24">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="micro mb-2.5 text-mute">De collectie</p>
          <Kop dun="Kies je" vet="ingang" className="text-[clamp(1.6rem,3.6vw,2.5rem)]" />
          <p className="mt-3 max-w-[46ch] text-[15px] leading-relaxed text-mute">
            Zoek op het soort stuk of meteen op het merk. Kies je maat op de kaart, dan ligt het
            direct in je winkelwagen.
          </p>
        </div>

        {/* schakelaar tussen de twee ingangen */}
        <div className="flex rounded-full bg-surf-2 p-1" role="tablist" aria-label="Filter op">
          {(["cat", "merk"] as const).map((m) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={modus === m}
              onClick={() => wissel(m)}
              className="relative rounded-full px-5 py-2 text-[13px] font-semibold"
            >
              {modus === m && (
                <motion.span
                  layoutId="modus-vlak"
                  className="absolute inset-0 rounded-full bg-bos"
                  transition={{ duration: 0.35, ease: EASE }}
                />
              )}
              <span className={`relative ${modus === m ? "text-white" : "text-mute"}`}>
                {m === "cat" ? "Per categorie" : "Per merk"}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* ------------------------------------------------------------ pills */}
      <div className="no-bar -mx-[var(--gut)] mb-8 flex gap-2 overflow-x-auto px-[var(--gut)] pb-1">
        {tabs.map((t, i) => {
          const aan = i === Math.min(gekozen, tabs.length - 1);
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setGekozen(i)}
              aria-pressed={aan}
              className={`relative shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-[13px] font-medium transition ${
                aan
                  ? "border-bos bg-bos text-white"
                  : "border-line text-ink hover:border-bos/45 hover:bg-surf-2"
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {/* -------------------------------------------------------------- rij */}
      <div className="min-w-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${modus}-${tab.key}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            {items.length > 0 ? (
              <ProductRail items={items} />
            ) : (
              <p className="py-10 text-[14px] text-mute">
                Hier ligt op dit moment niets op voorraad.
              </p>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <Link
        href={tab.href}
        className="mt-7 inline-flex items-center gap-2 text-[13px] font-semibold text-bos"
      >
        <span className="ul-draw">Alles van {tab.label.toLowerCase()}</span>
        <Arrow className="h-4 w-4 stroke-current" />
      </Link>
    </section>
  );
}
