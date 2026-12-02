"use client";

/* ==========================================================================
   Winkelwagen.

   Wat hier moet gebeuren is niet afrekenen, dat doet de backend. Wat hier
   moet gebeuren is twijfel wegnemen. Daarom staat er:

   - hoeveel er nog bij moet voor gratis verzending, met een balk
   - tot hoe laat je kunt bestellen om het morgen te hebben, echt afgeteld
   - wat je op dit moment bespaart
   - drie artikelen om het af te maken, met een maat erbij
   - waar je aan toe bent qua retour, garantie en betalen

   Geen verzonnen voorraadmeldingen en geen aflopende korting die er niet
   is. De enige klok die loopt is de echte verzendgrens van 17:00.
   ========================================================================== */

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useCart } from "@/lib/cart";
import type { CardData } from "@/lib/catalog";
import { euro, stripBrand } from "@/lib/format";
import content from "@/data/content.json";
import { Check, Clock, Close, Lock, Minus, Plus, Retour, Shield, Truck } from "./icons";

const BETAAL = [
  { src: "/betaal/ideal.png", alt: "iDEAL" },
  { src: "/betaal/bancontact.png", alt: "Bancontact" },
  { src: "/betaal/applepay.png", alt: "Apple Pay" },
  { src: "/betaal/mastercard.png", alt: "Mastercard" },
  { src: "/betaal/visa.png", alt: "Visa" },
];

const GRATIS = content.shop.freeShipping;
const VERZEND = content.shop.verzendNL;
const VERZEND_EU = content.shop.verzendEU;
const VEER = { type: "spring" as const, stiffness: 300, damping: 34 };

/** Milliseconden tot de volgende werkdag-deadline van 17:00. */
function totDeadline(nu: Date) {
  const d = new Date(nu);
  d.setHours(17, 0, 0, 0);
  if (nu >= d) d.setDate(d.getDate() + 1);
  // zaterdag en zondag overslaan
  while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + 1);
  return { ms: d.getTime() - nu.getTime(), vandaag: d.toDateString() === nu.toDateString() };
}

function Aftellen() {
  const [staat, setStaat] = useState<{ u: number; m: number; vandaag: boolean } | null>(null);

  useEffect(() => {
    const tik = () => {
      const { ms, vandaag } = totDeadline(new Date());
      setStaat({
        u: Math.floor(ms / 3600000),
        m: Math.floor((ms % 3600000) / 60000),
        vandaag,
      });
    };
    tik();
    const t = setInterval(tik, 30000);
    return () => clearInterval(t);
  }, []);

  if (!staat) return null;

  return (
    <p className="flex items-start gap-2.5 text-[13px] leading-snug">
      <Clock className="mt-[2px] h-4 w-4 shrink-0 stroke-bos" />
      {staat.vandaag ? (
        <span>
          Nog{" "}
          <span className="tnum font-semibold">
            {staat.u} uur {staat.m} min
          </span>{" "}
          om het <span className="font-semibold">morgen in huis</span> te hebben.
        </span>
      ) : (
        <span>
          Besteld na 17:00. Je pakket gaat de volgende werkdag de deur uit.
        </span>
      )}
    </p>
  );
}

export default function CartDrawer({ suggesties = [] }: { suggesties?: CardData[] }) {
  const { lines, count, total, saved, open, setOpen, step, remove, add, toast } = useCart();

  useEffect(() => {
    document.body.classList.toggle("locked", open);
    return () => document.body.classList.remove("locked");
  }, [open]);

  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [setOpen]);

  /* Zolang WooCommerce geen gratis-verzendregel heeft staat deze grens op
     nul, en dan laten we de balk weg in plaats van een grens te beloven
     die de kassa niet kent. Zet je die regel later wel aan, dan zet je
     `freeShipping` in het beheerpaneel en komt de balk terug. */
  const grens = GRATIS > 0;
  const togo = GRATIS - total;
  const pct = grens ? Math.min(100, (total / GRATIS) * 100) : 0;

  /* Wat we erbij laten zien.
     Niet nog meer van hetzelfde. Wie schoenen in zijn wagen heeft, heeft
     niets aan een tweede paar schoenen: dan moet er een trui of een jas
     naast. Daarom kijken we eerst naar welke hoek van de winkel er al in
     de wagen ligt, en zoeken we vooral in de andere hoeken.

     Dezelfde volgorde die de winkel aanlevert blijft gelden, en die zet
     de bestsellers vooraan. Zo krijg je iets aanvullends waarvan we ook
     weten dat het verkoopt, in plaats van steeds hetzelfde artikel. */
  const extra = useMemo(() => {
    const erin = new Set(lines.map((l) => l.id));
    const vrij = suggesties.filter((s) => !erin.has(s.id));
    if (!lines.length) return vrij.slice(0, 3);

    /* De hoek waar een artikel in valt. Een jas en een trui zitten in
       dezelfde hoek; schoenen zitten in een andere. */
    const hoekVan = (cats: string[] = []) => {
      const c = cats.join(" ");
      if (/schoen|sneaker|loafer|laars|slipper|sandal/.test(c)) return "schoenen";
      if (/tas|accessoir|sieraad|horloge|muts|sjaal|pet|riem|zonnebril|parfum/.test(c))
        return "accessoires";
      if (/jas|winterjas|tussenjas|bodywarmer/.test(c)) return "jassen";
      if (/broek|jean|short|zwembroek/.test(c)) return "broeken";
      return "kleding";
    };

    /* Welke hoeken liggen er al? De wagen kent de categorieën van een
       regel niet, dus zoeken we het artikel erbij in de voorraadkast;
       lukt dat niet, dan raden we het aan de naam. */
    const opId = new Map(suggesties.map((s) => [s.id, s.cats]));
    const bezet = new Set(
      lines.map((l) => hoekVan(opId.get(l.id) ?? [l.name.toLowerCase()]))
    );

    const anders = vrij.filter((s) => !bezet.has(hoekVan(s.cats)));
    /* Eerst wat er niet in de wagen ligt, en als dat op is de rest. Een
       lege rij is slechter dan een minder scherpe suggestie. */
    return [...anders, ...vrij.filter((s) => bezet.has(hoekVan(s.cats)))].slice(0, 3);
  }, [suggesties, lines]);

  return (
    <>
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-[70] bg-ink/40"
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={VEER}
              role="dialog"
              aria-label="Winkelwagen"
              className="fixed inset-y-0 right-0 z-[71] flex w-[min(460px,96vw)] flex-col bg-white"
            >
              {/* ------------------------------------------------------ kop */}
              <div className="flex h-[62px] shrink-0 items-center justify-between border-b border-line px-5">
                <p className="display-500 text-[19px]">
                  Winkelwagen{" "}
                  {count > 0 && <span className="tnum text-mute">({count})</span>}
                </p>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Winkelwagen sluiten"
                  className="grid h-10 w-10 place-items-center rounded-full hover:bg-ink/5"
                >
                  <Close />
                </button>
              </div>

              {/* ------------------------------------------ verzendvoortgang */}
              {lines.length > 0 && (
                <div className="shrink-0 border-b border-line bg-surf-2 px-5 py-3.5">
                  <p className="flex items-center gap-2 text-[13px] font-medium">
                    <Truck className="h-4 w-4 shrink-0 stroke-bos" />
                    {!grens ? (
                      <span>Verzending {euro(VERZEND)} met PostNL-tracking</span>
                    ) : togo > 0 ? (
                      <span>
                        Nog <span className="tnum font-semibold">{euro(togo)}</span> voor gratis
                        verzending
                      </span>
                    ) : (
                      <span className="text-bos">Je verzending is gratis</span>
                    )}
                  </p>
                  {grens && (
                    <div className="mt-2.5 h-[5px] overflow-hidden rounded-full bg-line">
                      <motion.div
                        className="h-full rounded-full bg-bos"
                        initial={false}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                      />
                    </div>
                  )}
                  <div className="mt-3">
                    <Aftellen />
                  </div>
                </div>
              )}

              {/* -------------------------------------------------- regels */}
              <div className="flex-1 overflow-y-auto overscroll-contain px-5">
                {lines.length === 0 ? (
                  <div className="py-16 text-center">
                    <span className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-full bg-surf-2">
                      <Truck className="h-7 w-7 stroke-mute" />
                    </span>
                    <p className="display-500 text-[21px]">Je winkelwagen is leeg</p>
                    <p className="mx-auto mt-2 max-w-[30ch] text-[14px] text-mute">
                      Voor 17:00 besteld is morgen in huis, met tracking van PostNL.
                    </p>
                    <Link
                      href="/collectie"
                      onClick={() => setOpen(false)}
                      className="knop mt-6 inline-grid h-12 place-items-center rounded-full bg-bos px-7 text-[14px] font-bold text-white"
                    >
                      Begin met shoppen
                    </Link>
                  </div>
                ) : (
                  <ul>
                    <AnimatePresence initial={false}>
                      {lines.map((l) => (
                        <motion.li
                          key={l.key}
                          layout
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="flex gap-3.5 border-b border-line py-4">
                            <Link
                              href={`/product/${l.slug}`}
                              onClick={() => setOpen(false)}
                              className="shot h-[98px] w-[80px] shrink-0 rounded-lg"
                              data-label={l.brand}
                            >
                              <img src={l.img} alt="" loading="lazy" />
                            </Link>
                            <div className="flex min-w-0 flex-1 flex-col">
                              <p className="micro text-mute">{l.brand}</p>
                              <Link
                                href={`/product/${l.slug}`}
                                onClick={() => setOpen(false)}
                                className="text-[13px] leading-snug hover:text-bos"
                              >
                                {l.name}
                              </Link>
                              <p className="mt-0.5 text-[12px] text-mute">Maat {l.size}</p>
                              <div className="mt-auto flex items-center justify-between pt-2">
                                <div className="flex items-center rounded-full border border-line">
                                  <button
                                    type="button"
                                    onClick={() => step(l.key, -1)}
                                    aria-label="Een minder"
                                    className="grid h-8 w-8 place-items-center rounded-full text-mute hover:text-bos"
                                  >
                                    <Minus className="h-[15px] w-[15px] stroke-current" />
                                  </button>
                                  <span className="tnum w-6 text-center text-[13px] font-medium">
                                    {l.qty}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => step(l.key, 1)}
                                    aria-label="Een meer"
                                    className="grid h-8 w-8 place-items-center rounded-full text-mute hover:text-bos"
                                  >
                                    <Plus className="h-[15px] w-[15px] stroke-current" />
                                  </button>
                                </div>
                                <p className="tnum text-[14px] font-semibold">
                                  {euro(l.price * l.qty)}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => remove(l.key)}
                                className="mt-2 self-start border-b border-line text-[12px] text-mute hover:border-bos hover:text-bos"
                              >
                                Verwijderen
                              </button>
                            </div>
                          </div>
                        </motion.li>
                      ))}
                    </AnimatePresence>
                  </ul>
                )}

                {/* ------------------------------------------- maak het af */}
                {lines.length > 0 && extra.length > 0 && (
                  <div className="py-5">
                    <p className="micro mb-3 text-mute">Vaak samen gekocht</p>
                    <ul className="space-y-2.5">
                      {extra.map((s) => {
                        const titel = stripBrand(s.name, s.brand);
                        const maat = s.sizes[Math.floor(s.sizes.length / 2)] ?? "";
                        return (
                          <li
                            key={s.id}
                            className="flex items-center gap-3 rounded-xl border border-line p-2.5"
                          >
                            <Link
                              href={`/product/${s.slug}`}
                              onClick={() => setOpen(false)}
                              className="shot h-14 w-12 shrink-0 rounded-md"
                              data-label={s.brand}
                            >
                              <img src={s.images[0]?.c} alt="" loading="lazy" />
                            </Link>
                            <div className="min-w-0 flex-1">
                              <p className="micro text-mute">{s.brand}</p>
                              <p className="truncate text-[13px]">{titel}</p>
                              <p className="tnum text-[13px] font-semibold">{euro(s.price)}</p>
                            </div>
                            {maat ? (
                              <button
                                type="button"
                                onClick={() =>
                                  add({
                                    id: s.id,
                                    slug: s.slug,
                                    name: titel,
                                    brand: s.brand,
                                    img: s.images[0]?.c ?? "",
                                    price: s.price,
                                    regular: s.regular,
                                    size: maat,
                                    variatieId: s.maatIds?.[maat.toLowerCase()] ?? null,
                                  })
                                }
                                className="knop shrink-0 rounded-full border border-bos px-3 py-1.5 text-[12px] font-bold text-bos transition hover:bg-bos hover:text-white"
                              >
                                {maat} erbij
                              </button>
                            ) : (
                              <Link
                                href={`/product/${s.slug}`}
                                onClick={() => setOpen(false)}
                                className="shrink-0 rounded-full border border-line px-3 py-1.5 text-[12px] font-medium"
                              >
                                Bekijk
                              </Link>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </div>

              {/* -------------------------------------------------- afsluiten */}
              {lines.length > 0 && (
                <div className="shrink-0 border-t border-line bg-surf-2 px-5 pb-[max(18px,env(safe-area-inset-bottom))] pt-4">
                  {saved > 0 && (
                    <p className="mb-2 flex items-baseline justify-between text-[13px] font-medium text-bos">
                      <span>Je bespaart</span>
                      <span className="tnum">{euro(saved)}</span>
                    </p>
                  )}
                  <p className="flex items-baseline justify-between text-[14px]">
                    <span>Subtotaal</span>
                    <span className="tnum display-500 text-[24px]">{euro(total)}</span>
                  </p>
                  <p className="mb-3.5 mt-1 text-[12px] text-mute">
                    {!grens
                      ? `Verzending ${euro(VERZEND)} in Nederland, ${euro(VERZEND_EU)} naar België en Duitsland.`
                      : togo > 0
                        ? `Verzending ${euro(VERZEND)}, gratis vanaf ${euro(GRATIS)}.`
                        : "Verzending is gratis."}
                  </p>

                  <Link
                    href="/afrekenen"
                    onClick={() => setOpen(false)}
                    className="knop grid h-[54px] w-full place-items-center rounded-full bg-bos text-[15px] font-bold text-white transition hover:bg-bos-2"
                  >
                    Afrekenen
                  </Link>

                  <ul className="mt-3.5 grid grid-cols-3 gap-2 text-[11px] text-mute">
                    <li className="flex items-center gap-1.5">
                      <Retour className="h-4 w-4 shrink-0 stroke-bos" />
                      14 dagen retour
                    </li>
                    <li className="flex items-center gap-1.5">
                      <Shield className="h-4 w-4 shrink-0 stroke-bos" />
                      Garantie
                    </li>
                    <li className="flex items-center gap-1.5">
                      <Lock className="h-4 w-4 shrink-0 stroke-bos" />
                      Veilig betalen
                    </li>
                  </ul>

                  <ul className="mt-3 flex flex-wrap items-center gap-1.5">
                    {BETAAL.map((b) => (
                      <li key={b.alt} className="grid h-7 w-11 place-items-center rounded border border-line bg-white px-1">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={b.src} alt={b.alt} title={b.alt} className="max-h-[16px] w-auto" />
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="mt-2.5 w-full py-2 text-[13px] text-mute hover:text-bos"
                  >
                    Verder shoppen
                  </button>
                </div>
              )}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* ------------------------------------------- bevestiging na toevoegen */}
      <AnimatePresence>
        {toast && !open && (
          <motion.button
            type="button"
            onClick={() => setOpen(true)}
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 28 }}
            transition={VEER}
            className="fixed bottom-5 left-1/2 z-[65] flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-3 rounded-full bg-bos py-3 pl-5 pr-4 text-[13px] font-medium text-white shadow-2xl"
          >
            <Check className="h-4 w-4 shrink-0 stroke-trust" />
            <span className="truncate">{toast}</span>
            <span className="shrink-0 rounded-full bg-white/15 px-3 py-1 text-[12px]">
              Bekijken
            </span>
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
