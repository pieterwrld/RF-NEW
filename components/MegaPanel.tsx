"use client";

/* ==========================================================================
   Inhoud van het geopende headerpaneel.

   Twee varianten in hetzelfde vlak: de categorieboom van de gekozen afdeling
   met een uitgelicht beeld ernaast, en zoeken. De zoekindex komt pas binnen
   zodra iemand het veld opent, dus hij reist niet mee met elke paginalading.
   ========================================================================== */

import { motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { euroShort } from "@/lib/format";
import { href as catHref, type NavTop } from "@/lib/nav";
import { Arrow, Search } from "./icons";

export type NavInfo = {
  /** slug -> naam, alleen voor categorieen die echt voorraad hebben */
  bestaat: Record<string, string>;
  /** slug -> beeld */
  beeld: Record<string, string>;
};

const EASE = [0.16, 1, 0.3, 1] as const;
const MEDIA = "https://ryanfashionshop.com/wp-content/uploads/";

type Treffer = { s: string; n: string; b: string; i: string; p: number };

export default function MegaPanel({
  top,
  zoek,
  info,
  onSluit,
}: {
  top: NavTop | null;
  zoek: boolean;
  info: NavInfo;
  onSluit: () => void;
}) {
  if (zoek) return <ZoekPaneel onSluit={onSluit} />;
  if (!top) return null;
  return <ShopPaneel top={top} info={info} onSluit={onSluit} />;
}

/* ------------------------------------------------------------------- shop */

function ShopPaneel({
  top,
  info,
  onSluit,
}: {
  top: NavTop;
  info: NavInfo;
  onSluit: () => void;
}) {
  const groepen = (top.groepen ?? [])
    .map((g) => ({ ...g, items: g.items.filter((i) => info.bestaat[i.slug]) }))
    .filter((g) => g.items.length > 0);

  const uitSlug = top.uitgelicht && info.beeld[top.uitgelicht] ? top.uitgelicht : null;

  return (
    <div className="wrap h-full overflow-y-auto overscroll-contain py-8">
      <div className="grid h-full gap-10 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0">
          <div className="mb-6 flex items-baseline gap-4">
            <Link
              href={catHref(top.slug!)}
              onClick={onSluit}
              className="display text-[clamp(1.25rem,2.2vw,1.75rem)] text-bos"
            >
              Alles van {top.label.toLowerCase()}
            </Link>
            <Arrow className="h-5 w-5 shrink-0 stroke-bos" />
          </div>

          <div
            className="grid gap-x-8 gap-y-7"
            style={{ gridTemplateColumns: "repeat(auto-fit, minmax(0, 150px))" }}
          >
            {groepen.map((g, n) => (
              <motion.div
                key={g.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.42, ease: EASE, delay: n * 0.035 }}
                className="min-w-0"
              >
                {info.bestaat[g.slug] ? (
                  <Link
                    href={catHref(g.slug)}
                    onClick={onSluit}
                    className="display-500 mb-2.5 block text-[15px] hover:text-bos"
                  >
                    {g.label}
                  </Link>
                ) : (
                  <p className="display-500 mb-2.5 text-[15px]">{g.label}</p>
                )}
                <ul className="space-y-[3px]">
                  {g.items.map((i) => (
                    <li key={i.slug}>
                      <Link
                        href={catHref(i.slug)}
                        onClick={onSluit}
                        className="block py-[3px] text-[13.5px] text-mute hover:text-ink"
                      >
                        <span className="ul-draw">{i.label}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>

        {/* uitgelicht beeld, alleen als er een echte foto bij hoort */}
        {uitSlug && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="hidden lg:block"
          >
            <Link
              href={catHref(uitSlug)}
              onClick={onSluit}
              className="group relative block overflow-hidden rounded-2xl"
            >
              <span className="shot dark block aspect-[4/5]" data-label={info.bestaat[uitSlug]}>
                <img
                  src={info.beeld[uitSlug]}
                  alt=""
                  loading="lazy"
                  className="transition-transform duration-[900ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.06]"
                />
              </span>
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-bos/90 to-transparent p-4">
                <span className="micro block text-white/60">Uitgelicht</span>
                <span className="display-500 mt-1 block text-[19px] text-white">
                  {info.bestaat[uitSlug]}
                </span>
              </span>
            </Link>
          </motion.div>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ zoeken */

function ZoekPaneel({ onSluit }: { onSluit: () => void }) {
  const [term, setTerm] = useState("");
  const [index, setIndex] = useState<Treffer[] | null>(null);
  const [bezig, setBezig] = useState(false);
  const veld = useRef<HTMLInputElement>(null);

  useEffect(() => {
    veld.current?.focus();
    if (index) return;
    setBezig(true);
    fetch("/api/zoek")
      .then((r) => r.json())
      .then((d: Treffer[]) => setIndex(d))
      .catch(() => setIndex([]))
      .finally(() => setBezig(false));
  }, [index]);

  const treffers = useMemo(() => {
    const q = term.toLowerCase().trim();
    if (!q || !index) return [];
    const woorden = q.split(/\s+/);
    return index
      .filter((r) => {
        const hooi = (r.n + " " + r.b).toLowerCase();
        return woorden.every((w) => hooi.includes(w));
      })
      .slice(0, 8);
  }, [term, index]);

  return (
    <div className="wrap h-full overflow-y-auto overscroll-contain py-7">
      <div className="mx-auto max-w-[760px]">
        <div className="flex items-center gap-3 border-b-2 border-ink pb-3">
          <Search className="h-6 w-6 shrink-0 stroke-current text-mute" />
          <input
            ref={veld}
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="Zoek op merk, model of categorie"
            className="display-500 w-full bg-transparent text-[clamp(20px,3.4vw,30px)] outline-none placeholder:text-mute-2"
            aria-label="Zoeken in de collectie"
          />
        </div>

        {!term && (
          <div className="mt-6">
            <p className="micro mb-3 text-mute">Veel gezocht</p>
            <ul className="flex flex-wrap gap-2">
              {["Stone Island", "Prada", "Moncler", "Sneakers", "Jassen", "Truien"].map((s) => (
                <li key={s}>
                  <button
                    type="button"
                    onClick={() => setTerm(s)}
                    className="rounded-full border border-line px-4 py-2 text-[13px] transition hover:border-bos hover:bg-bos hover:text-white"
                  >
                    {s}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {term && (
          <div className="mt-5">
            {bezig && <p className="text-[14px] text-mute">Collectie wordt geladen...</p>}
            {!bezig && treffers.length === 0 && (
              <p className="text-[14px] text-mute">
                Niets gevonden voor {'"'}
                {term}
                {'"'}. Probeer een merknaam of een categorie.
              </p>
            )}
            <ul>
              {treffers.map((r) => (
                <li key={r.s}>
                  <Link
                    href={`/product/${r.s}`}
                    onClick={onSluit}
                    className="flex items-center gap-3.5 border-b border-line py-2.5 hover:bg-surf-2"
                  >
                    <span className="shot h-14 w-12 shrink-0 rounded-md" data-label={r.b}>
                      <img src={MEDIA + r.i} alt="" loading="lazy" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="micro block text-mute">{r.b}</span>
                      <span className="block truncate text-[14px]">{r.n}</span>
                    </span>
                    <span className="tnum shrink-0 text-[14px] font-semibold">
                      {euroShort(r.p)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            {treffers.length > 0 && (
              <Link
                href="/collectie"
                onClick={onSluit}
                className="mt-4 inline-flex items-center gap-2 text-[13px] font-semibold text-bos"
              >
                Alles in de collectie
                <Arrow className="h-4 w-4 stroke-current" />
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
