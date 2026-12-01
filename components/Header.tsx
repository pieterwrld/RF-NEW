"use client";

/* ==========================================================================
   Header.

   Drie lagen in een vlak. Bovenaan de beoordelingsbalk, daaronder de balk
   met het woordmerk, en daaronder klapt het paneel open. Het is steeds
   dezelfde glasplaat die van vorm verandert, er schuift niets los overheen.

   Zodra je gaat scrollen vouwt de bovenste balk dicht. De beoordeling heb
   je dan gezien, en de ruimte is beter besteed aan de pagina zelf.
   ========================================================================== */

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useCart } from "@/lib/cart";
import { NAV, href as catHref, type NavTop } from "@/lib/nav";
import Logo from "./Logo";
import { Bag, Chevron, Close, Menu, Search, TrustStar, User } from "./icons";
import MegaPanel, { type NavInfo } from "./MegaPanel";

const EASE_GLAS = [0.32, 0.72, 0, 1] as const;

export default function Header({
  info,
  rating,
  ratingLabel,
}: {
  info: NavInfo;
  rating: number;
  ratingLabel: string;
}) {
  const [open, setOpen] = useState<string | null>(null);
  const [vast, setVast] = useState(false);
  const [sheet, setSheet] = useState(false);
  const { count, setOpen: setCart } = useCart();
  const path = usePathname();
  const { scrollY } = useScroll();
  const hoofd = useRef<HTMLElement>(null);

  useMotionValueEvent(scrollY, "change", (y) => setVast(y > 24));

  const sluit = useCallback(() => setOpen(null), []);

  useEffect(() => {
    if (!open) return;
    const toets = (e: KeyboardEvent) => e.key === "Escape" && sluit();
    const buiten = (e: MouseEvent) => {
      if (hoofd.current && !hoofd.current.contains(e.target as Node)) sluit();
    };
    window.addEventListener("keydown", toets);
    window.addEventListener("mousedown", buiten);
    return () => {
      window.removeEventListener("keydown", toets);
      window.removeEventListener("mousedown", buiten);
    };
  }, [open, sluit]);

  useEffect(() => {
    setOpen(null);
    setSheet(false);
  }, [path]);

  useEffect(() => {
    document.body.classList.toggle("locked", sheet);
    return () => document.body.classList.remove("locked");
  }, [sheet]);

  const uit = open !== null;
  // Alleen items die echt iets te tonen hebben krijgen een paneel.
  const items = NAV.filter((n) => !n.slug || info.bestaat[n.slug] || n.groepen);
  const actief = uit ? (items.find((n) => n.label === open) ?? null) : null;
  const toon = vast || uit;

  return (
    <>
      <AnimatePresence>
        {uit && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={sluit}
            className="fixed inset-0 z-40 bg-ink/25"
          />
        )}
      </AnimatePresence>

      <motion.header
        ref={hoofd}
        className={`fixed inset-x-0 top-0 z-50 overflow-hidden ${toon ? "glas-vast" : "glas"}`}
        animate={{
          height: uit ? "min(74vh, 660px)" : toon ? "var(--bar-h)" : "var(--kop-h)",
        }}
        transition={{ duration: 0.52, ease: EASE_GLAS }}
        style={{ height: "var(--kop-h)" }}
      >
        {/* -------------------------------------------- beoordelingsbalk */}
        <motion.div
          className="overflow-hidden bg-bos text-white"
          initial={false}
          animate={{ height: toon ? 0 : "var(--top-h)", opacity: toon ? 0 : 1 }}
          transition={{ duration: 0.42, ease: EASE_GLAS }}
        >
          <div
            className="wrap flex items-center justify-between gap-4"
            style={{ height: "var(--top-h)" }}
          >
            <p className="hidden text-[11.5px] text-white/60 lg:block">
              Voor 17:00 besteld, morgen in huis
            </p>

            <a
              href="https://www.trustpilot.com/review/ryanfashionshop.com"
              target="_blank"
              rel="noreferrer noopener"
              className="mx-auto flex items-center gap-2 text-[11.5px]"
            >
              <span className="flex gap-[2px]">
                {[0, 1, 2, 3, 4].map((n) => (
                  <span key={n} className="grid h-[15px] w-[15px] place-items-center bg-trust">
                    <TrustStar className="h-[11px] w-[11px] fill-white" />
                  </span>
                ))}
              </span>
              <span className="font-semibold uppercase tracking-[0.1em]">{ratingLabel}</span>
              <span className="hidden text-white/60 sm:inline">
                beoordeeld met{" "}
                <span className="tnum text-white/85">
                  {rating.toString().replace(".", ",")}/5
                </span>{" "}
                op
              </span>
              {/* Op een telefoon valt de zin ertussenuit, maar de naam niet:
                  zonder Trustpilot erbij zegt het keurmerk niets. */}
              <span className="tnum text-white/85 sm:hidden">
                {rating.toString().replace(".", ",")}
              </span>
              <span className="display-500 text-[13px]">Trustpilot</span>
            </a>

            <p className="hidden text-[11.5px] text-white/60 lg:block">
              Gratis verzending vanaf {"€"}250
            </p>
          </div>
        </motion.div>

        {/* ------------------------------------------------------ hoofdbalk */}
        <div
          className="wrap grid items-center"
          style={{ height: "var(--bar-h)", gridTemplateColumns: "1fr auto 1fr" }}
        >
          <nav aria-label="Hoofdmenu" className="hidden items-center gap-0.5 lg:flex">
            {items.map((n) => {
              const aan = open === n.label;
              return n.groepen ? (
                <button
                  key={n.label}
                  type="button"
                  onClick={() => setOpen(aan ? null : n.label)}
                  onMouseEnter={() => uit && setOpen(n.label)}
                  aria-expanded={aan}
                  className="relative flex items-center gap-1 px-3.5 py-2 text-[13px] font-medium tracking-[0.02em]"
                >
                  {aan && (
                    <motion.span
                      layoutId="nav-vlak"
                      className="absolute inset-0 rounded-full bg-ink/[0.07]"
                      transition={{ duration: 0.3, ease: EASE_GLAS }}
                    />
                  )}
                  <span className="relative">{n.label}</span>
                  <Chevron
                    className={`relative h-3.5 w-3.5 stroke-current transition-transform duration-300 ${
                      aan ? "rotate-180" : ""
                    }`}
                  />
                </button>
              ) : (
                <Link
                  key={n.label}
                  href={n.slug ? catHref(n.slug) : (n.href ?? "/collectie")}
                  className={`px-3.5 py-2 text-[13px] font-medium tracking-[0.02em] hover:text-bos ${
                    n.label === "Sale" ? "text-bos" : ""
                  }`}
                >
                  {n.label}
                </Link>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => setSheet(true)}
            aria-label="Menu openen"
            className="grid h-11 w-11 place-items-center justify-self-start rounded-full hover:bg-ink/5 lg:hidden"
          >
            <Menu className="h-[22px] w-[22px] stroke-current" />
          </button>

          {/* midden: het woordmerk */}
          <Link href="/" aria-label="Ryanfashion, naar de homepage" className="justify-self-center">
            <motion.span
              className="block text-bos"
              animate={{ scale: toon ? 0.84 : 1 }}
              transition={{ duration: 0.4, ease: EASE_GLAS }}
              style={{ transformOrigin: "center" }}
            >
              <span className="hidden sm:block">
                <Logo size={31} tagline />
              </span>
              <span className="block sm:hidden">
                <Logo size={25} />
              </span>
            </motion.span>
          </Link>

          <div className="flex items-center justify-end gap-0.5">
            <button
              type="button"
              onClick={() => setOpen(open === "zoek" ? null : "zoek")}
              aria-label="Zoeken"
              aria-expanded={open === "zoek"}
              className="grid h-11 w-11 place-items-center rounded-full hover:bg-ink/5"
            >
              {open === "zoek" ? <Close /> : <Search />}
            </button>
            <Link
              href="/collectie"
              aria-label="Account"
              className="hidden h-11 w-11 place-items-center rounded-full hover:bg-ink/5 sm:grid"
            >
              <User />
            </Link>
            <button
              type="button"
              onClick={() => setCart(true)}
              aria-label={`Winkelwagen, ${count} artikelen`}
              className="relative grid h-11 w-11 place-items-center rounded-full hover:bg-ink/5"
            >
              <Bag />
              <AnimatePresence>
                {count > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    transition={{ type: "spring", stiffness: 520, damping: 26 }}
                    className="tnum absolute right-1 top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-bos px-1 text-[10px] font-semibold text-white"
                  >
                    {count}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>

        {/* --------------------------------------------------------- paneel */}
        <AnimatePresence mode="wait">
          {uit && (
            <motion.div
              key={open}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.34, ease: EASE_GLAS, delay: 0.08 }}
              className="border-t border-line/70"
              style={{ height: "calc(100% - var(--bar-h))" }}
            >
              <MegaPanel top={actief} zoek={open === "zoek"} info={info} onSluit={sluit} />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>

      {/* ----------------------------------------------- mobiel: zijblad */}
      <AnimatePresence>
        {sheet && (
          <MobielMenu items={items} info={info} onSluit={() => setSheet(false)} />
        )}
      </AnimatePresence>
    </>
  );
}

/* ====================================================== mobiele navigatie
   Dezelfde boom als op breed, maar uitklapbaar. Geen aparte korte lijst,
   want dan mist de bezoeker op een telefoon juist de diepte. */

function MobielMenu({
  items,
  info,
  onSluit,
}: {
  items: NavTop[];
  info: NavInfo;
  onSluit: () => void;
}) {
  const [uit, setUit] = useState<string | null>(null);

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onSluit}
        className="fixed inset-0 z-[60] bg-ink/35 lg:hidden"
      />
      <motion.div
        initial={{ x: "-100%" }}
        animate={{ x: 0 }}
        exit={{ x: "-100%" }}
        transition={{ duration: 0.46, ease: EASE_GLAS }}
        className="fixed inset-y-0 left-0 z-[61] flex w-[min(420px,92vw)] flex-col bg-white lg:hidden"
      >
        <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-line px-5">
          <span className="text-bos">
            <Logo size={24} />
          </span>
          <button
            type="button"
            onClick={onSluit}
            aria-label="Menu sluiten"
            className="grid h-10 w-10 place-items-center rounded-full hover:bg-ink/5"
          >
            <Close />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4">
          <ul className="divide-y divide-line">
            {items.map((n) => {
              const groepen = (n.groepen ?? []).filter((g) =>
                g.items.some((i) => info.bestaat[i.slug])
              );
              const open = uit === n.label;

              if (!groepen.length) {
                return (
                  <li key={n.label}>
                    <Link
                      href={n.slug ? catHref(n.slug) : (n.href ?? "/collectie")}
                      onClick={onSluit}
                      className="display block py-3.5 text-[22px]"
                    >
                      {n.label}
                    </Link>
                  </li>
                );
              }

              return (
                <li key={n.label}>
                  <button
                    type="button"
                    onClick={() => setUit(open ? null : n.label)}
                    aria-expanded={open}
                    className="flex w-full items-center justify-between py-3.5 text-left"
                  >
                    <span className="display text-[22px]">{n.label}</span>
                    <Chevron
                      className={`h-5 w-5 stroke-current transition-transform duration-300 ${
                        open ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.32, ease: EASE_GLAS }}
                        className="overflow-hidden"
                      >
                        <div className="pb-4">
                          <Link
                            href={catHref(n.slug!)}
                            onClick={onSluit}
                            className="mb-3 inline-block text-[13px] font-semibold text-bos"
                          >
                            <span className="ul-draw">Alles van {n.label.toLowerCase()}</span>
                          </Link>
                          {/* Ronde tegels voor de hoofdingangen, net als in
                              het paneel op breed. */}
                          {groepen.filter((g) => info.beeld[g.slug]).length > 1 && (
                            <div className="no-bar -mx-5 mb-5 flex gap-4 overflow-x-auto px-5 pb-1">
                              {groepen
                                .filter((g) => info.beeld[g.slug])
                                .map((g) => (
                                  <Link
                                    key={g.slug}
                                    href={catHref(g.slug)}
                                    onClick={onSluit}
                                    className="flex w-[66px] shrink-0 flex-col items-center text-center"
                                  >
                                    <span
                                      className="shot block aspect-square w-[60px] overflow-hidden rounded-full"
                                      data-label=""
                                    >
                                      <img src={info.beeld[g.slug]} alt="" loading="lazy" />
                                    </span>
                                    <span className="display-500 mt-1.5 block w-full truncate text-[11px]">
                                      {info.bestaat[g.slug] ?? g.label}
                                    </span>
                                  </Link>
                                ))}
                            </div>
                          )}

                          {/* Ook hier met beeld erbij: op een telefoon kies
                              je nog sneller op een foto dan op een woord. */}
                          {groepen.map((g) => (
                            <div key={g.label} className="mb-5">
                              <p className="micro mb-2 text-mute">{g.label}</p>
                              <ul className="grid grid-cols-2 gap-x-3 gap-y-1">
                                {g.items
                                  .filter((i) => info.bestaat[i.slug])
                                  .map((i) => (
                                    <li key={i.slug}>
                                      <Link
                                        href={catHref(i.slug)}
                                        onClick={onSluit}
                                        className="flex items-center gap-2.5 py-1"
                                      >
                                        <span
                                          className="shot block h-10 w-10 shrink-0 overflow-hidden rounded-md"
                                          data-label=""
                                        >
                                          {info.beeld[i.slug] && (
                                            <img src={info.beeld[i.slug]} alt="" loading="lazy" />
                                          )}
                                        </span>
                                        <span className="min-w-0 flex-1 truncate text-[13px]">
                                          {i.label}
                                        </span>
                                      </Link>
                                    </li>
                                  ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ul>
        </div>
      </motion.div>
    </>
  );
}
