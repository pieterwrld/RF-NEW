"use client";

import { useRouter } from "next/navigation";
import { UPLOADS } from "@/lib/wp";

/* ==========================================================================
   Inhoud van het geopende headerpaneel.

   Twee varianten in hetzelfde vlak: de categorieboom van de gekozen afdeling
   met een uitgelicht beeld ernaast, en zoeken. De zoekindex komt pas binnen
   zodra iemand het veld opent, dus hij reist niet mee met elke paginalading.
   ========================================================================== */

import { AnimatePresence, motion } from "framer-motion";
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
  /** merken met een beeld, voor de slider onderin het paneel */
  merken: { name: string; img: string }[];
};

const EASE = [0.16, 1, 0.3, 1] as const;
const MEDIA = UPLOADS;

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

  /* Welke foto staat er rechts. Standaard de uitgelichte categorie van deze
     afdeling; zodra je ergens overheen gaat, die van dat item. */
  const standaard =
    (top.uitgelicht && info.beeld[top.uitgelicht] ? top.uitgelicht : null) ??
    (top.slug && info.beeld[top.slug] ? top.slug : null) ??
    groepen.flatMap((g) => g.items).find((i) => info.beeld[i.slug])?.slug ??
    null;

  const [actief, setActief] = useState<string | null>(null);
  const toon = actief ?? standaard;

  /* De hoofdingangen van deze afdeling die een beeld hebben, voor de rij
     ronde tegels bovenaan. */
  const rondjes = groepen
    .filter((g) => info.bestaat[g.slug] && info.beeld[g.slug])
    .map((g) => ({ slug: g.slug }));

  return (
    <div className="wrap h-full overflow-y-auto overscroll-contain py-8">
      <div className="grid h-full gap-10 lg:grid-cols-[1fr_minmax(0,330px)]">
        <div className="min-w-0" onMouseLeave={() => setActief(null)}>
          <Link
            href={catHref(top.slug!)}
            onClick={onSluit}
            className="group mb-7 inline-flex items-baseline gap-3 text-bos"
          >
            <span className="display text-[clamp(1.25rem,2.2vw,1.75rem)]">
              Alles van {top.label.toLowerCase()}
            </span>
            <Arrow className="h-5 w-5 shrink-0 stroke-current transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-x-1.5" />
          </Link>

          {/* ------------------------------------------------- de cirkels ---
              De hoofdingangen van deze afdeling als ronde tegels. Dat leest
              in een halve seconde, waar een kolom met woorden gelezen moet
              worden. */}
          {rondjes.length > 1 && (
            <div className="no-bar mb-7 flex gap-5 overflow-x-auto pb-1">
              {rondjes.map((g, n) => (
                <motion.div
                  key={g.slug}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, ease: EASE, delay: n * 0.03 }}
                >
                  <Link
                    href={catHref(g.slug)}
                    onClick={onSluit}
                    onMouseEnter={() => setActief(g.slug)}
                    className="group flex w-[74px] shrink-0 flex-col items-center text-center"
                  >
                    <span
                      className={`shot block aspect-square w-[66px] overflow-hidden rounded-full transition duration-300 ${
                        toon === g.slug ? "ring-2 ring-bos ring-offset-2" : ""
                      }`}
                      data-label=""
                    >
                      <img
                        src={info.beeld[g.slug]}
                        alt=""
                        loading="lazy"
                        className="transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-110"
                      />
                    </span>
                    <span className="display-500 mt-2 block w-full truncate text-[11.5px]">
                      {info.bestaat[g.slug]}
                    </span>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}

          <div
            className="grid gap-x-7 gap-y-7"
            style={{ gridTemplateColumns: "repeat(auto-fit, minmax(0, 186px))" }}
          >
            {groepen.map((g, n) => (
              <motion.div
                key={g.label}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: EASE, delay: n * 0.04 }}
                className="min-w-0"
              >
                {info.bestaat[g.slug] ? (
                  <Link
                    href={catHref(g.slug)}
                    onClick={onSluit}
                    onMouseEnter={() => info.beeld[g.slug] && setActief(g.slug)}
                    className="display-500 mb-3 block text-[14px] text-bos"
                  >
                    {g.label}
                  </Link>
                ) : (
                  <p className="display-500 mb-3 text-[14px] text-bos">{g.label}</p>
                )}

                {/* Elk item met zijn eigen thumbnail. Dat is wat een menu van
                    een kledingwinkel onderscheidt van een lijst met woorden. */}
                <ul className="space-y-1">
                  {g.items.map((i) => {
                    const aan = toon === i.slug;
                    return (
                      <li key={i.slug}>
                        <Link
                          href={catHref(i.slug)}
                          onClick={onSluit}
                          onMouseEnter={() => info.beeld[i.slug] && setActief(i.slug)}
                          className="group/item flex items-center gap-2.5 rounded-lg py-1 pr-2 transition-colors hover:bg-ink/[0.04]"
                        >
                          <span
                            className={`shot block h-9 w-9 shrink-0 overflow-hidden rounded-md transition duration-500 ${
                              aan ? "ring-2 ring-bos/35" : ""
                            }`}
                            data-label=""
                          >
                            {info.beeld[i.slug] && (
                              <img
                                src={info.beeld[i.slug]}
                                alt=""
                                loading="lazy"
                                className="transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover/item:scale-110"
                              />
                            )}
                          </span>
                          <span
                            className={`min-w-0 flex-1 truncate text-[13.5px] transition-colors ${
                              aan ? "text-ink" : "text-mute group-hover/item:text-ink"
                            }`}
                          >
                            {i.label}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>

        {/* ------------------------------------------------- merkslider ---
            Onderaan het paneel, over de volle breedte van de kolom. Wie op
            merk zoekt hoeft zo niet eerst een afdeling te kiezen. */}
        {info.merken.length > 0 && (
          <div className="order-last lg:col-span-2">
            <p className="mb-3 text-[13px] font-semibold">Shop op merk</p>
            <div className="no-bar flex gap-2.5 overflow-x-auto pb-1">
              {info.merken.map((m, n) => (
                <motion.div
                  key={m.name}
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, ease: EASE, delay: Math.min(n, 10) * 0.025 }}
                >
                  <Link
                    href={`/collectie?brand=${encodeURIComponent(m.name)}`}
                    onClick={onSluit}
                    className="group flex w-[104px] shrink-0 flex-col"
                  >
                    <span
                      className="shot block aspect-square overflow-hidden rounded-lg"
                      data-label={m.name}
                    >
                      <img
                        src={m.img}
                        alt=""
                        loading="lazy"
                        className="transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.08]"
                      />
                    </span>
                    <span className="display-500 mt-1.5 block truncate text-[11.5px] group-hover:text-bos">
                      {m.name}
                    </span>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* -------------------------------------------------- het podium ---
            Eén groot vlak dat meeloopt met waar je muis is. De foto wisselt
            met een veeg, zodat je ziet dat hij hoort bij wat je aanwijst. */}
        <div className="hidden lg:block">
          <div className="sticky top-0">
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-bos">
              <AnimatePresence mode="popLayout">
                {toon && info.beeld[toon] && (
                  <motion.div
                    key={toon}
                    initial={{ opacity: 0, scale: 1.05 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.55, ease: EASE }}
                    className="absolute inset-0"
                  >
                    <span className="shot dark block h-full w-full" data-label="">
                      <img src={info.beeld[toon]} alt="" />
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Een scherm om het label leesbaar te houden, en niet hoger
                  dan daarvoor nodig is. Het beeld erachter staat op
                  lichtgrijs; een verloop dat tot halverwege doorloopt legt
                  daar een groene waas over het product. */}
              <span
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "linear-gradient(to top, rgba(12,43,32,.94) 0%, rgba(12,43,32,.7) 10%, rgba(12,43,32,.25) 22%, rgba(12,43,32,0) 34%)",
                }}
              />

              <div className="absolute inset-x-5 bottom-5">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={toon ?? "leeg"}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.3, ease: EASE }}
                  >
                    <p className="micro text-white/55">
                      {actief ? "Je kijkt naar" : "Uitgelicht"}
                    </p>
                    <p className="display mt-1.5 text-[22px] text-white">
                      {toon ? info.bestaat[toon] : top.label}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ zoeken */

function ZoekPaneel({ onSluit }: { onSluit: () => void }) {
  const router = useRouter();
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

  /* De hele collectie, maar dan met deze zoekterm. */
  const alles = `/collectie?q=${encodeURIComponent(term.trim())}`;

  return (
    <div className="wrap h-full overflow-y-auto overscroll-contain py-7">
      <div className="mx-auto max-w-[760px]">
        <div className="flex items-center gap-3 border-b-2 border-ink pb-3">
          <Search className="h-6 w-6 shrink-0 stroke-current text-mute" />
          <input
            ref={veld}
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            onKeyDown={(e) => {
              /* Enter hoort te zoeken. Dat is wat iedereen verwacht en
                 wat op een telefoon de enige knop is die er staat. */
              if (e.key !== "Enter" || !term.trim()) return;
              e.preventDefault();
              onSluit();
              router.push(alles);
            }}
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
              /* Met de zoekterm erin. Stond hier eerst een kale
                 /collectie, en dan kwam je uit op de hele winkel zonder
                 dat er iets van je zoekopdracht overbleef. */
              <Link
                href={alles}
                onClick={onSluit}
                className="mt-4 inline-flex items-center gap-2 text-[13px] font-semibold text-bos"
              >
                Alles voor {'"'}{term.trim()}{'"'}
                <Arrow className="h-4 w-4 stroke-current" />
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
