"use client";

/* ==========================================================================
   Header.

   Volle breedte, wit liquid glass, logo groot en gecentreerd. Geen pil:
   de balk loopt van rand tot rand en hangt als een glasplaat boven de
   pagina. Bij het openen van een menu groeit dezelfde plaat naar beneden
   tot de helft van het scherm, dus er klapt geen los paneel over de
   pagina heen. Het is een en hetzelfde vlak dat van vorm verandert.
   ========================================================================== */

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useCart } from "@/lib/cart";
import { Bag, Close, Menu, Search, User } from "./icons";
import MegaPanel, { type Cat, type Merk } from "./MegaPanel";

const EASE_GLAS = [0.32, 0.72, 0, 1] as const;

export type NavItem = { label: string; href: string; paneel?: "shop" | "merken" };

const NAV: NavItem[] = [
  { label: "Shop", href: "/collectie", paneel: "shop" },
  { label: "Nieuw", href: "/collectie?cat=nieuw" },
  { label: "Merken", href: "/collectie", paneel: "merken" },
  { label: "Sale", href: "/collectie?cat=sale" },
];

export default function Header({ cats, brands }: { cats: Cat[]; brands: Merk[] }) {
  const [open, setOpen] = useState<"shop" | "merken" | "zoek" | null>(null);
  const [vast, setVast] = useState(false);
  const [sheet, setSheet] = useState(false);
  const { count, setOpen: setCart } = useCart();
  const path = usePathname();
  const { scrollY } = useScroll();
  const hoofd = useRef<HTMLElement>(null);

  useMotionValueEvent(scrollY, "change", (y) => setVast(y > 24));

  const sluit = useCallback(() => setOpen(null), []);

  // Sluiten bij Escape en bij wegklikken buiten de balk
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

  // Van pagina wisselen sluit alles
  useEffect(() => {
    setOpen(null);
    setSheet(false);
  }, [path]);

  useEffect(() => {
    document.body.classList.toggle("locked", sheet);
    return () => document.body.classList.remove("locked");
  }, [sheet]);

  const uit = open !== null;

  return (
    <>
      {/* Dimmen van de pagina onder de balk, zodat het paneel voorrang krijgt */}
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
        className={`fixed inset-x-0 top-0 z-50 overflow-hidden ${vast || uit ? "glas-vast" : "glas"}`}
        animate={{ height: uit ? "min(50vh, 560px)" : "var(--bar-h)" }}
        transition={{ duration: 0.52, ease: EASE_GLAS }}
        style={{ height: "var(--bar-h)" }}
      >
        {/* ------------------------------------------------------ bovenbalk */}
        <div
          className="wrap grid items-center"
          style={{ height: "var(--bar-h)", gridTemplateColumns: "1fr auto 1fr" }}
        >
          {/* links: navigatie op breed, menuknop op mobiel */}
          <nav aria-label="Hoofdmenu" className="hidden items-center gap-1 lg:flex">
            {NAV.map((n) => {
              const actief = open === n.paneel;
              return n.paneel ? (
                <button
                  key={n.label}
                  type="button"
                  onClick={() => setOpen(actief ? null : n.paneel!)}
                  aria-expanded={actief}
                  className="relative px-3.5 py-2 text-[13px] font-medium tracking-[0.02em]"
                >
                  {actief && (
                    <motion.span
                      layoutId="nav-vlak"
                      className="absolute inset-0 rounded-full bg-ink/[0.07]"
                      transition={{ duration: 0.3, ease: EASE_GLAS }}
                    />
                  )}
                  <span className="relative">{n.label}</span>
                </button>
              ) : (
                <Link
                  key={n.label}
                  href={n.href}
                  className="relative px-3.5 py-2 text-[13px] font-medium tracking-[0.02em] hover:text-bos"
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

          {/* midden: het woordmerk, groot en gecentreerd */}
          <Link href="/" aria-label="Ryanfashion, naar de homepage" className="justify-self-center">
            <motion.span
              className="display block whitespace-nowrap text-bos"
              animate={{ fontSize: vast || uit ? "clamp(20px, 4.6vw, 27px)" : "clamp(23px, 5.6vw, 38px)" }}
              transition={{ duration: 0.4, ease: EASE_GLAS }}
              style={{ letterSpacing: "0.02em" }}
            >
              Ryanfashion
            </motion.span>
          </Link>

          {/* rechts: zoeken, account, tas */}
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
              <MegaPanel soort={open} cats={cats} brands={brands} onSluit={sluit} />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>

      {/* ----------------------------------------------- mobiel: zijblad */}
      <AnimatePresence>
        {sheet && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSheet(false)}
              className="fixed inset-0 z-[60] bg-ink/35 lg:hidden"
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.46, ease: EASE_GLAS }}
              className="fixed inset-y-0 left-0 z-[61] flex w-[min(400px,90vw)] flex-col bg-white lg:hidden"
            >
              <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-line px-5">
                <span className="display text-[22px] text-bos" style={{ letterSpacing: "0.02em" }}>
                  Ryanfashion
                </span>
                <button
                  type="button"
                  onClick={() => setSheet(false)}
                  aria-label="Menu sluiten"
                  className="grid h-10 w-10 place-items-center rounded-full hover:bg-ink/5"
                >
                  <Close />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-6">
                <ul className="space-y-1">
                  {NAV.map((n) => (
                    <li key={n.label}>
                      <Link
                        href={n.href}
                        onClick={() => setSheet(false)}
                        className="display block py-2.5 text-[30px] text-ink"
                      >
                        {n.label}
                      </Link>
                    </li>
                  ))}
                </ul>

                <p className="micro mb-3 mt-8 text-mute">Categorieen</p>
                <ul className="grid grid-cols-2 gap-2.5">
                  {cats.slice(0, 8).map((c) => (
                    <li key={c.slug}>
                      <Link
                        href={`/collectie?cat=${c.slug}`}
                        onClick={() => setSheet(false)}
                        className="flex items-center gap-2.5"
                      >
                        <span className="shot h-11 w-11 shrink-0 rounded-full" data-label={c.name}>
                          <img src={c.img} alt="" loading="lazy" />
                        </span>
                        <span className="text-[13px] leading-tight">{c.name}</span>
                      </Link>
                    </li>
                  ))}
                </ul>

                <p className="micro mb-3 mt-8 text-mute">Merken</p>
                <ul className="flex flex-wrap gap-1.5">
                  {brands.slice(0, 18).map((b) => (
                    <li key={b.name}>
                      <Link
                        href={`/collectie?brand=${encodeURIComponent(b.name)}`}
                        onClick={() => setSheet(false)}
                        className="block rounded-full border border-line px-3 py-1.5 text-[12px]"
                      >
                        {b.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <a
                href="https://wa.me/31644659393"
                className="m-5 grid h-12 shrink-0 place-items-center rounded-full bg-bos text-[14px] font-semibold text-white"
              >
                Hulp via WhatsApp
              </a>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
