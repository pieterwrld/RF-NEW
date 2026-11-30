"use client";

/* ==========================================================================
   Inhoud van het geopende headerpaneel.

   Drie varianten in hetzelfde vlak: categorieen met beeld, merken met
   beeld, en zoeken. De zoekindex komt pas binnen zodra iemand het veld
   opent, dus hij reist niet mee met elke paginalading.
   ========================================================================== */

import { motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { euroShort } from "@/lib/format";
import { Arrow, Search } from "./icons";

export type Cat = { slug: string; name: string; count: number; img: string };
export type Merk = { name: string; img: string };

const EASE = [0.16, 1, 0.3, 1] as const;
const MEDIA = "https://ryanfashionshop.com/wp-content/uploads/";

type Treffer = { s: string; n: string; b: string; i: string; p: number };

export default function MegaPanel({
  soort,
  cats,
  brands,
  onSluit,
}: {
  soort: "shop" | "merken" | "zoek";
  cats: Cat[];
  brands: Merk[];
  onSluit: () => void;
}) {
  if (soort === "zoek") return <ZoekPaneel onSluit={onSluit} />;
  if (soort === "merken") return <MerkPaneel brands={brands} onSluit={onSluit} />;
  return <ShopPaneel cats={cats} onSluit={onSluit} />;
}

/* ------------------------------------------------------------------- shop */

const SNEL = [
  { label: "Nieuw binnen", href: "/collectie?cat=nieuw" },
  { label: "Bestsellers", href: "/collectie?cat=bestsellers" },
  { label: "Hoogste korting", href: "/collectie?sort=korting" },
  { label: "Onder 100 euro", href: "/collectie?max=100" },
  { label: "Alles bekijken", href: "/collectie" },
];

function ShopPaneel({ cats, onSluit }: { cats: Cat[]; onSluit: () => void }) {
  const tegels = cats.slice(0, 6);

  return (
    <div className="wrap h-full overflow-y-auto overscroll-contain py-7">
      <div className="grid h-full gap-8 lg:grid-cols-[220px_1fr]">
        <div>
          <p className="micro mb-4 text-mute">Snel naar</p>
          <ul className="space-y-0.5">
            {SNEL.map((s) => (
              <li key={s.label}>
                <Link
                  href={s.href}
                  onClick={onSluit}
                  className="group flex items-center justify-between gap-3 py-1.5 text-[15px] font-medium hover:text-bos"
                >
                  {s.label}
                  <Arrow className="h-4 w-4 -translate-x-1 stroke-current opacity-0 transition group-hover:translate-x-0 group-hover:opacity-60" />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="micro mb-4 text-mute">Categorieen</p>
          <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {tegels.map((c, i) => (
              <motion.li
                key={c.slug}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: EASE, delay: i * 0.04 }}
              >
                <Link href={`/collectie?cat=${c.slug}`} onClick={onSluit} className="group block">
                  <span
                    className="shot block aspect-[3/4] overflow-hidden rounded-xl"
                    data-label={c.name}
                  >
                    <img
                      src={c.img}
                      alt=""
                      loading="lazy"
                      className="transition-transform duration-[900ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.07]"
                    />
                  </span>
                  <span className="display-500 mt-2 block text-[15px] group-hover:text-bos">
                    {c.name}
                  </span>
                </Link>
              </motion.li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ merken
   Bewust zonder aantallen: een merk met drie artikelen ziet er met een
   cijfertje erachter mager uit, terwijl het assortiment dat niet is. */

function MerkPaneel({ brands, onSluit }: { brands: Merk[]; onSluit: () => void }) {
  const metBeeld = brands.filter((b) => b.img).slice(0, 4);
  const lijst = brands.slice(0, 32);

  return (
    <div className="wrap h-full overflow-y-auto overscroll-contain py-7">
      <div className="grid h-full gap-8 lg:grid-cols-[1fr_380px]">
        <div>
          <p className="micro mb-4 text-mute">Alle merken</p>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-0.5 sm:grid-cols-3 xl:grid-cols-4">
            {lijst.map((b) => (
              <li key={b.name}>
                <Link
                  href={`/collectie?brand=${encodeURIComponent(b.name)}`}
                  onClick={onSluit}
                  className="block py-1.5 text-[14px] hover:text-bos"
                >
                  <span className="ul-draw">{b.name}</span>
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href="/collectie"
            onClick={onSluit}
            className="mt-5 inline-flex items-center gap-2 text-[13px] font-semibold text-bos"
          >
            Alle artikelen
            <Arrow className="h-4 w-4 stroke-current" />
          </Link>
        </div>

        <div className="hidden lg:block">
          <p className="micro mb-4 text-mute">Uitgelicht</p>
          <ul className="grid grid-cols-2 gap-3">
            {metBeeld.map((b, i) => (
              <motion.li
                key={b.name}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: EASE, delay: i * 0.05 }}
              >
                <Link
                  href={`/collectie?brand=${encodeURIComponent(b.name)}`}
                  onClick={onSluit}
                  className="group relative block overflow-hidden rounded-xl"
                >
                  <span className="shot dark block aspect-[4/5]" data-label={b.name}>
                    <img
                      src={b.img}
                      alt=""
                      loading="lazy"
                      className="transition-transform duration-[900ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.07]"
                    />
                  </span>
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-bos/85 to-transparent p-3">
                    <span className="display-500 text-[15px] text-white">{b.name}</span>
                  </span>
                </Link>
              </motion.li>
            ))}
          </ul>
        </div>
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
                href={`/collectie`}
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
