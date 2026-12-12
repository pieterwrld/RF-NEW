"use client";

/* ==========================================================================
   De filterbalk.

   Zelfde vormtaal als de header: pillen die opengaan. De balk plakt onder
   de header zodat je tijdens het scrollen door 799 artikelen altijd kunt
   bijsturen. Alles staat in de URL, dus een filterselectie is deelbaar en
   de terugknop werkt zoals je verwacht.
   ========================================================================== */

import { AnimatePresence, motion } from "framer-motion";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { hooiberg, zoekWoorden } from "@/lib/format";
import { Check, Chevron, Close, Filter } from "./icons";

const SPRING = { type: "spring" as const, stiffness: 420, damping: 38 };

export type Sizes = { kleding: string[]; schoenen: string[] };

export default function FilterBar({
  cats,
  brands,
  sizes,
  total,
  shown,
}: {
  cats: { slug: string; name: string; count: number }[];
  brands: { name: string; count: number }[];
  sizes: Sizes;
  total: number;
  shown: number;
}) {
  const router = useRouter();
  const path = usePathname();
  const sp = useSearchParams();
  const [pending, start] = useTransition();
  const [open, setOpen] = useState<string | null>(null);
  const [sheet, setSheet] = useState(false);
  const [brandQ, setBrandQ] = useState("");
  const boxRef = useRef<HTMLDivElement>(null);

  const cat = sp.get("cat") ?? "";
  const picked = {
    brand: sp.getAll("brand"),
    size: sp.getAll("size"),
  };
  const sort = sp.get("sort") ?? "";
  const maxP = sp.get("max") ?? "";

  const activeCount = picked.brand.length + picked.size.length + (cat ? 1 : 0) + (maxP ? 1 : 0);

  useEffect(() => {
    const away = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(null);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && (setOpen(null), setSheet(false));
    document.addEventListener("mousedown", away);
    window.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", away);
      window.removeEventListener("keydown", esc);
    };
  }, []);

  useEffect(() => {
    document.body.classList.toggle("locked", sheet);
    return () => document.body.classList.remove("locked");
  }, [sheet]);

  function push(next: URLSearchParams) {
    next.delete("n"); // bij een nieuwe selectie weer bovenaan beginnen
    start(() => {
      router.push(`${path}?${next.toString()}`, { scroll: false });
    });
  }

  function toggle(key: "brand" | "size", value: string) {
    const next = new URLSearchParams(sp.toString());
    const have = next.getAll(key);
    next.delete(key);
    const after = have.includes(value) ? have.filter((v) => v !== value) : [...have, value];
    after.forEach((v) => next.append(key, v));
    push(next);
  }

  function setOne(key: string, value: string) {
    const next = new URLSearchParams(sp.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    push(next);
  }

  function clearAll() {
    start(() => router.push(path, { scroll: false }));
  }

  const sorts = [
    { v: "", label: "Winkelvolgorde" },
    { v: "voorraad", label: "Op voorraad eerst" },
    { v: "nieuw", label: "Nieuwste eerst" },
    { v: "prijs-op", label: "Prijs laag naar hoog" },
    { v: "prijs-af", label: "Prijs hoog naar laag" },
    { v: "korting", label: "Hoogste korting" },
    { v: "naam", label: "Naam A tot Z" },
  ];

  /* Op losse woorden en zonder accenten, net als het zoeken zelf. Anders
     vindt "drole" niets bij Drôle De Monsieur, "cohen" niets bij Jacob
     Cöhen, "off white" niets bij Off-White en "cp company" niets bij
     C.P. Company. */
  const merkWoorden = zoekWoorden(brandQ);
  const brandList = merkWoorden.length
    ? brands.filter((b) => {
        const naam = hooiberg(b.name);
        return merkWoorden.every((w) => naam.includes(w));
      })
    : brands;

  return (
    <>
      <div className="sticky top-[calc(var(--bar-h)+6px)] z-30 -mx-[var(--gut)] px-[var(--gut)] py-3">
        <div
          ref={boxRef}
          className="rounded-[26px] border border-black/[0.08] bg-white/85 backdrop-blur-xl backdrop-saturate-150"
          style={{ boxShadow: "0 16px 40px -30px rgba(0,0,0,.5)" }}
        >
          <div className="flex items-center gap-2 p-2">
            {/* mobiel: één knop */}
            <button
              type="button"
              onClick={() => setSheet(true)}
              className="flex h-10 items-center gap-2 rounded-full border border-line px-4 text-[13px] font-medium lg:hidden"
            >
              <Filter className="h-4 w-4 stroke-current" />
              Filters
              {activeCount > 0 && (
                <span className="knop tnum grid h-[18px] min-w-[18px] place-items-center rounded-full bg-bos px-1 text-[10px] font-bold text-white">
                  {activeCount}
                </span>
              )}
            </button>

            {/* desktop: losse pillen */}
            <div className="hidden items-center gap-1.5 lg:flex">
              <Pill
                label="Categorie"
                value={cats.find((c) => c.slug === cat)?.name}
                on={open === "cat"}
                onClick={() => setOpen(open === "cat" ? null : "cat")}
              />
              <Pill
                label="Merk"
                value={picked.brand.length ? `${picked.brand.length} gekozen` : undefined}
                on={open === "brand"}
                onClick={() => setOpen(open === "brand" ? null : "brand")}
              />
              <Pill
                label="Maat"
                value={picked.size.length ? picked.size.join(", ") : undefined}
                on={open === "size"}
                onClick={() => setOpen(open === "size" ? null : "size")}
              />
              <Pill
                label="Prijs"
                value={maxP ? `tot €${maxP}` : undefined}
                on={open === "price"}
                onClick={() => setOpen(open === "price" ? null : "price")}
              />
            </div>

            <div className="ml-auto flex items-center gap-3">
              <p className="tnum hidden text-[12px] text-mute sm:block">
                {pending ? "Bezig…" : `${shown} van ${total}`}
              </p>
              <div className="hidden lg:block">
                <Pill
                  label="Sorteren"
                  value={sorts.find((s) => s.v === sort)?.label}
                  on={open === "sort"}
                  onClick={() => setOpen(open === "sort" ? null : "sort")}
                />
              </div>
              <select
                aria-label="Sorteren"
                value={sort}
                onChange={(e) => setOne("sort", e.target.value)}
                className="h-10 rounded-full border border-line bg-transparent px-3 text-[13px] lg:hidden"
              >
                {sorts.map((s) => (
                  <option key={s.v} value={s.v}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* uitklappanelen */}
          <AnimatePresence initial={false}>
            {open && (
              <motion.div
                key={open}
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ height: SPRING, opacity: { duration: 0.15 } }}
                className="hidden overflow-hidden lg:block"
              >
                <div className="border-t border-black/[0.07] p-5">
                  {open === "cat" && (
                    <div className="flex flex-wrap gap-1.5">
                      <Chip on={!cat} onClick={() => setOne("cat", "")}>
                        Alles
                      </Chip>
                      {cats.map((c) => (
                        <Chip
                          key={c.slug}
                          on={cat === c.slug}
                          onClick={() => setOne("cat", cat === c.slug ? "" : c.slug)}
                        >
                          {c.name}
                          <span className="tnum ml-1.5 text-[11px] opacity-50">{c.count}</span>
                        </Chip>
                      ))}
                    </div>
                  )}

                  {open === "brand" && (
                    <div>
                      <input
                        value={brandQ}
                        onChange={(e) => setBrandQ(e.target.value)}
                        placeholder="Zoek een merk"
                        className="mb-3 h-10 w-full max-w-xs rounded-full border border-line px-4 text-[13px] outline-none focus:border-ink"
                      />
                      <div className="no-bar flex max-h-[240px] flex-wrap gap-1.5 overflow-y-auto">
                        {brandList.map((b) => (
                          <Chip
                            key={b.name}
                            on={picked.brand.includes(b.name)}
                            onClick={() => toggle("brand", b.name)}
                          >
                            {b.name}
                            <span className="tnum ml-1.5 text-[11px] opacity-50">{b.count}</span>
                          </Chip>
                        ))}
                        {!brandList.length && (
                          <p className="text-[13px] text-mute">Geen merk gevonden.</p>
                        )}
                      </div>
                    </div>
                  )}

                  {open === "size" && (
                    <div className="space-y-4">
                      <div>
                        <p className="micro mb-2 text-mute">Kleding</p>
                        <div className="flex flex-wrap gap-1.5">
                          {sizes.kleding.map((s) => (
                            <Chip
                              key={s}
                              on={picked.size.includes(s)}
                              onClick={() => toggle("size", s)}
                            >
                              {s}
                            </Chip>
                          ))}
                        </div>
                      </div>
                      <div>
                        <p className="micro mb-2 text-mute">Schoenen</p>
                        <div className="flex flex-wrap gap-1.5">
                          {sizes.schoenen.map((s) => (
                            <Chip
                              key={s}
                              on={picked.size.includes(s)}
                              onClick={() => toggle("size", s)}
                            >
                              {s}
                            </Chip>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {open === "price" && (
                    <div className="flex flex-wrap gap-1.5">
                      {["50", "100", "150", "200", "300"].map((v) => (
                        <Chip key={v} on={maxP === v} onClick={() => setOne("max", maxP === v ? "" : v)}>
                          tot {"€"}
                          {v}
                        </Chip>
                      ))}
                    </div>
                  )}

                  {open === "sort" && (
                    <div className="flex flex-wrap gap-1.5">
                      {sorts.map((s) => (
                        <Chip key={s.v} on={sort === s.v} onClick={() => setOne("sort", s.v)}>
                          {s.label}
                        </Chip>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Gekozen filters horen binnen dezelfde pill, anders zweven ze los
              over de producten zodra de balk blijft plakken. */}
          <AnimatePresence>
            {activeCount > 0 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="flex flex-wrap items-center gap-1.5 border-t border-black/[0.07] px-3 py-2.5">
                {cat && (
                  <Tag onClear={() => setOne("cat", "")}>
                    {cats.find((c) => c.slug === cat)?.name ?? cat}
                  </Tag>
                )}
                {picked.brand.map((b) => (
                  <Tag key={b} onClear={() => toggle("brand", b)}>
                    {b}
                  </Tag>
                ))}
                {picked.size.map((s) => (
                  <Tag key={s} onClear={() => toggle("size", s)}>
                    Maat {s}
                  </Tag>
                ))}
                {maxP && (
                  <Tag onClear={() => setOne("max", "")}>
                    tot {"€"}
                    {maxP}
                  </Tag>
                )}
                  <button
                    type="button"
                    onClick={clearAll}
                    className="ml-1 text-[12px] text-mute underline underline-offset-2 hover:text-ink"
                  >
                    Alles wissen
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* ---------------- mobiele filterlade ---------------- */}
      <AnimatePresence>
        {sheet && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSheet(false)}
              className="fixed inset-0 z-[70] bg-black/35 lg:hidden"
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={SPRING}
              className="fixed inset-x-0 bottom-0 z-[71] flex max-h-[86svh] flex-col rounded-t-[28px] bg-white lg:hidden"
            >
              <div className="flex shrink-0 items-center justify-between border-b border-line px-5 py-4">
                <p className="text-[15px] font-semibold">Filters</p>
                <button
                  type="button"
                  onClick={() => setSheet(false)}
                  aria-label="Filters sluiten"
                  className="grid h-10 w-10 place-items-center rounded-full hover:bg-black/5"
                >
                  <Close />
                </button>
              </div>

              <div className="flex-1 space-y-7 overflow-y-auto overscroll-contain px-5 py-5">
                <div>
                  <p className="micro mb-2.5 text-mute">Categorie</p>
                  <div className="flex flex-wrap gap-1.5">
                    <Chip on={!cat} onClick={() => setOne("cat", "")}>
                      Alles
                    </Chip>
                    {cats.map((c) => (
                      <Chip
                        key={c.slug}
                        on={cat === c.slug}
                        onClick={() => setOne("cat", cat === c.slug ? "" : c.slug)}
                      >
                        {c.name}
                      </Chip>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="micro mb-2.5 text-mute">Maat</p>
                  <div className="flex flex-wrap gap-1.5">
                    {[...sizes.kleding, ...sizes.schoenen].map((s) => (
                      <Chip key={s} on={picked.size.includes(s)} onClick={() => toggle("size", s)}>
                        {s}
                      </Chip>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="micro mb-2.5 text-mute">Prijs</p>
                  <div className="flex flex-wrap gap-1.5">
                    {["50", "100", "150", "200", "300"].map((v) => (
                      <Chip key={v} on={maxP === v} onClick={() => setOne("max", maxP === v ? "" : v)}>
                        tot {"€"}
                        {v}
                      </Chip>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="micro mb-2.5 text-mute">Merk</p>
                  <div className="flex flex-wrap gap-1.5">
                    {brands.slice(0, 30).map((b) => (
                      <Chip
                        key={b.name}
                        on={picked.brand.includes(b.name)}
                        onClick={() => toggle("brand", b.name)}
                      >
                        {b.name}
                      </Chip>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 gap-2 border-t border-line px-5 pb-[max(16px,env(safe-area-inset-bottom))] pt-4">
                <button
                  type="button"
                  onClick={clearAll}
                  className="h-12 flex-1 rounded-full border border-line text-[14px] font-medium"
                >
                  Wissen
                </button>
                <button
                  type="button"
                  onClick={() => setSheet(false)}
                  className="knop h-12 flex-[2] rounded-full bg-bos text-[14px] font-bold text-white"
                >
                  Toon {shown} artikelen
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

/* ------------------------------------------------------------- bouwstenen */

function Pill({
  label,
  value,
  on,
  onClick,
}: {
  label: string;
  value?: string;
  on: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={on}
      className={`flex h-10 items-center gap-1.5 rounded-full border px-4 text-[13px] transition ${
        value || on ? "border-bos bg-bos text-white" : "border-line hover:border-bos"
      }`}
    >
      <span className={value ? "opacity-60" : ""}>{label}</span>
      {value && <span className="max-w-[16ch] truncate font-medium">{value}</span>}
      <Chevron
        className={`h-4 w-4 stroke-current transition-transform ${on ? "rotate-180" : ""}`}
      />
    </button>
  );
}

function Chip({
  children,
  on,
  onClick,
}: {
  children: React.ReactNode;
  on: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={`flex items-center rounded-full border px-3.5 py-2 text-[13px] transition ${
        on ? "border-bos bg-bos text-white" : "border-line hover:border-bos"
      }`}
    >
      {on && <Check className="mr-1.5 h-3.5 w-3.5 stroke-current" />}
      {children}
    </button>
  );
}

function Tag({ children, onClear }: { children: React.ReactNode; onClear: () => void }) {
  return (
    <span className="flex items-center gap-1 rounded-full bg-surf-2 py-1.5 pl-3 pr-1.5 text-[12px]">
      {children}
      <button
        type="button"
        onClick={onClear}
        aria-label="Filter verwijderen"
        className="grid h-5 w-5 place-items-center rounded-full hover:bg-black/10"
      >
        <Close className="h-3 w-3 stroke-current" />
      </button>
    </span>
  );
}
