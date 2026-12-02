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
import {
  Bag,
  Chevron,
  Clock,
  Close,
  Lock,
  Menu,
  Retour,
  Search,
  Shield,
  Support,
  TrustStar,
  Truck,
  User,
} from "./icons";
import MegaPanel, { type NavInfo } from "./MegaPanel";

const EASE_GLAS = [0.32, 0.72, 0, 1] as const;

/* De lopende balk bovenaan. Drie beloftes, elk met een eigen icoon, zodat
   je ook aan een flard genoeg hebt. */
const ANN = [
  { Icoon: Clock, tekst: "Voor 17:00 besteld, morgen in huis" },
  { Icoon: Truck, tekst: "Verzending \u20ac9,99 met PostNL-tracking" },
  { Icoon: Shield, tekst: "Nr. 1 in merkkleding" },
];

export default function Header({
  info,
  rating,
  ratingLabel,
  customers,
  usps,
}: {
  info: NavInfo;
  rating: number;
  ratingLabel: string;
  customers: string;
  usps: { icoon: string; titel: string }[];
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
        /* Massief wit, niet doorzichtig. Het glas pakte de foto eronder op,
           waardoor de balk boven de eerste heroslide warm oranje kleurde en
           bij de volgende weer anders. Dat leest als een fout, niet als een
           effect. Een vaste ondergrond houdt het woordmerk overal gelijk. */
        className={`fixed inset-x-0 top-0 z-50 overflow-hidden bg-surf transition-shadow duration-300 ${
          toon ? "shadow-[0_8px_26px_-18px_rgba(16,18,15,0.35)]" : ""
        }`}
        animate={{
          height: uit ? "min(78vh, 700px)" : toon ? "var(--vast-h)" : "var(--kop-h)",
        }}
        transition={{ duration: 0.52, ease: EASE_GLAS }}
        style={{ height: "var(--kop-h)" }}
      >
        {/* ---------------------------------------------- aankondigingsbalk
            Loopt onafgebroken door. Vouwt weg zodra je gaat scrollen: je
            hebt hem dan gezien en de ruimte is beter besteed. */}
        <motion.div
          className="rail-hold relative overflow-hidden bg-bos text-white"
          initial={false}
          animate={{ height: toon ? 0 : "var(--ann-h)", opacity: toon ? 0 : 1 }}
          transition={{ duration: 0.42, ease: EASE_GLAS }}
        >
          <div
            className="rail items-center"
            style={{ ["--dur" as string]: "38s", height: "var(--ann-h)" }}
          >
            {[0, 1].map((helft) => (
              <div key={helft} className="flex shrink-0 items-center" aria-hidden>
                {ANN.map((a, i) => {
                  const Icoon = a.Icoon;
                  return (
                    <span
                      key={`${helft}-${i}`}
                      className="flex shrink-0 items-center gap-2 px-6 sm:px-8"
                    >
                      <Icoon className="h-[14px] w-[14px] shrink-0 stroke-current text-trust" />
                      <span className="whitespace-nowrap text-[11.5px] font-medium tracking-[0.02em]">
                        {a.tekst}
                      </span>
                    </span>
                  );
                })}
              </div>
            ))}
          </div>
          <ul className="sr-only">
            {ANN.map((a) => (
              <li key={a.tekst}>{a.tekst}</li>
            ))}
          </ul>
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

        {/* ------------------------------------------------ beoordelingsbalk
            Alleen bovenaan de pagina. Zodra je scrolt vouwt hij weg, net als
            de balk erboven: hij botste anders tegen de inhoud van een
            collectiepagina aan en de hoofdbalk moet smal blijven. */}
        <motion.a
          href="https://www.trustpilot.com/review/ryanfashionshop.com"
          target="_blank"
          rel="noreferrer noopener"
          className="flex items-center justify-center gap-2.5 overflow-hidden border-t border-line/70 bg-surf-2"
          initial={false}
          animate={{ height: toon ? 0 : "var(--trust-h)", opacity: toon ? 0 : 1 }}
          transition={{ duration: 0.4, ease: EASE_GLAS }}
        >
          <span className="flex gap-[2px]">
            {[0, 1, 2, 3, 4].map((n) => (
              <span key={n} className="grid h-[15px] w-[15px] place-items-center bg-trust">
                <TrustStar className="h-[11px] w-[11px] fill-white" />
              </span>
            ))}
          </span>
          <span className="text-[12px] font-bold uppercase tracking-[0.08em] text-ink">
            {ratingLabel}
          </span>
          <span className="tnum text-[13px] font-bold text-ink">
            {rating.toString().replace(".", ",")}
          </span>
          <span className="hidden text-[12px] text-mute sm:inline">
            op Trustpilot, beoordeeld door
          </span>
          <span className="tnum text-[12px] font-bold text-ink">{customers}</span>
          <span className="text-[12px] text-mute">klanten</span>
        </motion.a>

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
          <MobielMenu items={items} info={info} usps={usps} onSluit={() => setSheet(false)} />
        )}
      </AnimatePresence>
    </>
  );
}

/** Elk blok in het zijblad schuift van rechts binnen. Samen met de stagger
 *  van de ouder loopt het menu zo van boven naar onder vol. */
const SCHUIF = {
  uit: { opacity: 0, x: 26 },
  aan: { opacity: 1, x: 0, transition: { duration: 0.5, ease: EASE_GLAS } },
};

/** De iconen die de beloftes onderin het zijblad bij naam oproepen. */
const USP_ICOON: Record<string, (p: { className?: string }) => React.ReactElement> = {
  truck: Truck,
  lock: Lock,
  retour: Retour,
  support: Support,
  clock: Clock,
};

/* ====================================================== mobiele navigatie
   Dezelfde boom als op breed, maar uitklapbaar. Geen aparte korte lijst,
   want dan mist de bezoeker op een telefoon juist de diepte. */

function MobielMenu({
  items,
  info,
  usps,
  onSluit,
}: {
  items: NavTop[];
  info: NavInfo;
  usps: { icoon: string; titel: string }[];
  onSluit: () => void;
}) {
  const [uit, setUit] = useState<string | null>(null);

  /* De ingangen waar de meeste mensen heen gaan: de afdelingen zelf plus hun
     hoofdcategorieen, voor zover er een foto bij hoort. */
  const snel = [
    ...new Set(
      items.flatMap((n) => [n.slug, ...(n.groepen ?? []).map((g) => g.slug)].filter(Boolean))
    ),
  ]
    .filter((s): s is string => Boolean(s && info.beeld[s] && info.bestaat[s]))
    .slice(0, 10)
    .map((slug) => ({ slug }));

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

        <motion.div
          className="flex-1 overflow-y-auto overscroll-contain px-5 py-4"
          initial="uit"
          animate="aan"
          variants={{ aan: { transition: { staggerChildren: 0.055, delayChildren: 0.12 } } }}
        >
          <ul className="divide-y divide-line">
            {items.map((n) => {
              const groepen = (n.groepen ?? []).filter((g) =>
                g.items.some((i) => info.bestaat[i.slug])
              );
              const open = uit === n.label;

              if (!groepen.length) {
                return (
                  <motion.li key={n.label} variants={SCHUIF}>
                    <Link
                      href={n.slug ? catHref(n.slug) : (n.href ?? "/collectie")}
                      onClick={onSluit}
                      className="display block py-3.5 text-[22px]"
                    >
                      {n.label}
                    </Link>
                  </motion.li>
                );
              }

              return (
                <motion.li key={n.label} variants={SCHUIF}>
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
                </motion.li>
              );
            })}
          </ul>

          {/* ------------------------------------------- snel naar
              Onder de lijst bleef een leeg wit vlak over. Hier staat nu
              waar de meeste mensen heen gaan, in een oogopslag. */}
          {snel.length > 0 && (
            <motion.div variants={SCHUIF} className="mt-7">
              <p className="micro mb-3 text-mute">Snel naar jouw categorie</p>
              <div className="no-bar -mx-5 flex gap-4 overflow-x-auto px-5 pb-1">
                {snel.map((s) => (
                  <Link
                    key={s.slug}
                    href={catHref(s.slug)}
                    onClick={onSluit}
                    className="flex w-[72px] shrink-0 flex-col items-center text-center"
                  >
                    <span
                      className="shot block aspect-square w-[66px] overflow-hidden rounded-full"
                      data-label=""
                    >
                      <img src={info.beeld[s.slug]} alt="" loading="lazy" />
                    </span>
                    <span className="display-500 mt-2 block w-full truncate text-[11px]">
                      {info.bestaat[s.slug]}
                    </span>
                  </Link>
                ))}
              </div>
            </motion.div>
          )}

          {/* --------------------------------------------- shop op merk */}
          {info.merken.length > 0 && (
            <motion.div variants={SCHUIF} className="mt-7">
              <p className="micro mb-3 text-mute">Shop op merk</p>
              <div className="no-bar -mx-5 flex gap-2.5 overflow-x-auto px-5 pb-1">
                {info.merken.map((m) => (
                  <Link
                    key={m.name}
                    href={`/collectie?brand=${encodeURIComponent(m.name)}`}
                    onClick={onSluit}
                    className="w-[96px] shrink-0"
                  >
                    <span
                      className="shot block aspect-square overflow-hidden rounded-lg"
                      data-label={m.name}
                    >
                      <img src={m.img} alt="" loading="lazy" />
                    </span>
                    <span className="display-500 mt-1.5 block truncate text-[11px]">
                      {m.name}
                    </span>
                  </Link>
                ))}
              </div>
            </motion.div>
          )}

          {/* --------------------------------------------- drie beloftes */}
          <motion.ul variants={SCHUIF} className="mt-7 space-y-3 border-t border-line pt-6">
            {usps.slice(0, 3).map((u) => {
              const Icoon = USP_ICOON[u.icoon] ?? Truck;
              return (
                <li key={u.titel} className="flex items-center gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-bos/[0.07] text-bos">
                    <Icoon className="h-[17px] w-[17px] stroke-current" />
                  </span>
                  <span className="text-[13.5px] font-medium">{u.titel}</span>
                </li>
              );
            })}
          </motion.ul>
        </motion.div>
      </motion.div>
    </>
  );
}
