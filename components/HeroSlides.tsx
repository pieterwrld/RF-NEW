"use client";

/* ==========================================================================
   Hero.

   De foto's van de winkel zijn staand, 1600 bij 2395. Dat is precies de
   reden dat de vorige versie niet werkte: een staand beeld dat je over de
   volle breedte uitrekt wordt tot een streep bijgesneden, en op een telefoon
   bleef er niets van over.

   Nu volgt de vorm het beeld. Op een breed scherm staat de foto rechts in
   zijn eigen kolom, op de verhouding waarvoor hij geschoten is, en staat de
   tekst links op groen. Op een telefoon vult diezelfde staande foto het hele
   vak, met de tekst eronder in de verloop. Geen aparte mobiele versie, een
   vorm die meebuigt.
   ========================================================================== */

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Arrow } from "./icons";

const EASE = [0.16, 1, 0.3, 1] as const;
const HOUD = 6400;

export type Slide = {
  img: string;
  eyebrow: string;
  titel: string;
  sub: string;
  cta: string;
  href: string;
  /** Het kleine label dat zachtjes ademt. Weglaten mag. */
  label?: string;
  /** Het slotwoord van de kop dat oplicht en iets scheef staat. Moet
   *  letterlijk het einde van de titel zijn, anders slaan we het over. */
  glans?: string;
  /** Een tweede knop ernaast. Weglaten mag. */
  cta2?: string;
  href2?: string;
};

export default function HeroSlides({ slides }: { slides: Slide[] }) {
  const [i, setI] = useState(0);
  const [richting, setRichting] = useState(1);
  const [bad, setBad] = useState<Record<number, boolean>>({});
  const [pauze, setPauze] = useState(false);
  const raak = useRef<number | null>(null);

  const ga = useCallback(
    (naar: number, dir: number) => {
      setRichting(dir);
      setI(((naar % slides.length) + slides.length) % slides.length);
    },
    [slides.length]
  );

  useEffect(() => {
    if (pauze || slides.length < 2) return;
    const t = setTimeout(() => ga(i + 1, 1), HOUD);
    return () => clearTimeout(t);
  }, [i, pauze, ga, slides.length]);

  const s = slides[i];
  if (!s) return null;

  /* De kop in twee stukken: het gewone deel, en het slotwoord dat
     oplicht. Dat laatste krijgt een lichte schuine stand en een glans
     die er traag overheen loopt. */
  const glans = s.glans?.trim() ?? "";
  const kaal =
    glans && s.titel.toLowerCase().trim().endsWith(glans.toLowerCase())
      ? s.titel.trim().slice(0, s.titel.trim().length - glans.length).trim()
      : s.titel;
  const woorden = kaal ? kaal.split(" ") : [];

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Uitgelicht"
      className="on-dark relative isolate grid overflow-hidden bg-bos lg:grid-cols-[minmax(0,47%)_minmax(0,53%)]"
      style={{ minHeight: "min(calc(100svh - var(--kop-h)), 740px)" }}
      onMouseEnter={() => setPauze(true)}
      onMouseLeave={() => setPauze(false)}
      onTouchStart={(e) => {
        raak.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        const begin = raak.current;
        const eind = e.changedTouches[0]?.clientX;
        if (begin == null || eind == null) return;
        const d = begin - eind;
        if (Math.abs(d) > 48) ga(i + (d > 0 ? 1 : -1), d > 0 ? 1 : -1);
        raak.current = null;
      }}
    >
      {/* De foto's van de andere slides alvast ophalen. Zonder dit begint de
          browser pas te laden op het moment dat een slide aan de beurt is,
          en kijk je tijdens de veeg tegen een leeg vlak aan. */}
      <div aria-hidden className="pointer-events-none absolute h-0 w-0 overflow-hidden opacity-0">
        {slides.slice(1).map((sl) => (
          <img key={sl.img} src={sl.img} alt="" />
        ))}
      </div>

      {/* ------------------------------------------------------------ beeld
          Op mobiel ligt de foto achter alles, op breed staat hij rechts in
          zijn eigen kolom. Eén element, twee plekken. */}
      <div className="absolute inset-0 lg:relative lg:order-2 lg:col-start-2">
        <AnimatePresence initial={false} custom={richting}>
          <motion.div
            key={i}
            custom={richting}
            initial={{ clipPath: richting > 0 ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)" }}
            animate={{ clipPath: "inset(0 0% 0 0%)" }}
            /* De vorige foto blijft staan zolang de nieuwe eroverheen veegt.
               Zonder dit valt hij meteen weg en kijk je een seconde lang
               tegen een leeg groen vlak aan. */
            exit={{ opacity: 1, transition: { duration: 1.05 } }}
            className="absolute inset-0"
          >
            <motion.div
              initial={{ scale: 1.08 }}
              animate={{ scale: 1 }}
              transition={{ duration: 8, ease: "linear" }}
              className="h-full w-full"
            >
              <div
                className="shot dark h-full w-full"
                data-bad={bad[i] ? "1" : undefined}
                data-label="Ryanfashion"
              >
                <img
                  src={s.img}
                  alt=""
                  fetchPriority={i === 0 ? "high" : "auto"}
                  className="object-top"
                  onError={() => setBad((b) => ({ ...b, [i]: true }))}
                />
              </div>
            </motion.div>
          </motion.div>
        </AnimatePresence>

        {/* Op mobiel verloopt het beeld naar groen zodat de tekst leest.
            Op breed alleen een zachte naad aan de linkerrand. */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-bos via-bos/45 to-bos/5 lg:hidden" />
        <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-28 bg-gradient-to-r from-bos to-transparent lg:block" />
      </div>

      {/* ------------------------------------------------------------ tekst */}
      <div className="relative z-10 flex flex-col justify-end px-[var(--gut)] pb-12 pt-[calc(var(--kop-h)+2rem)] lg:order-1 lg:col-start-1 lg:justify-center lg:pb-16 lg:pl-[var(--gut)] lg:pr-10 lg:pt-[calc(var(--kop-h)+2rem)]">
        <div className="w-full max-w-[640px] lg:ml-auto">
          {/* Bewust zonder AnimatePresence: die wacht eerst tot het oude
              weg is, en dan staat er een halve seconde niets. Door de key
              te wisselen vervangt React het blok in een keer en loopt de
              nieuwe tekst meteen in. */}
          {s.label && (
            <motion.span
              key={`l-${i}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE }}
              className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.08] px-3 py-1.5 backdrop-blur-sm"
            >
              {/* Een stip die ademt in plaats van knippert. Knipperen
                  trekt de aandacht wég van de kop. */}
              <span className="relative grid h-2 w-2 place-items-center">
                <span className="absolute h-2 w-2 animate-ping rounded-full bg-trust/70" />
                <span className="relative h-2 w-2 rounded-full bg-trust" />
              </span>
              <span className="micro text-white/85">{s.label}</span>
            </motion.span>
          )}

          <motion.p
            key={`e-${i}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE, delay: 0.06 }}
            className="micro mb-4 text-trust"
          >
            {s.eyebrow}
          </motion.p>

          <h1
            className="display text-white"
            style={{ fontSize: "clamp(1.95rem, 4.4vw, 3.5rem)" }}
            aria-live="polite"
          >
            {woorden.map((w, n) => (
              <span key={`${i}-${w}-${n}`} className="inline-block overflow-hidden align-bottom">
                <motion.span
                  className="inline-block"
                  initial={{ y: "108%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.9, ease: EASE, delay: 0.14 + n * 0.07 }}
                >
                  {w}&nbsp;
                </motion.span>
              </span>
            ))}
            {glans && (
              /* Op een eigen regel, recht. Schuin zetten gaf de kop een
                 knik die niet bij de rest van de winkel past. */
              <span className="block overflow-hidden">
                <motion.span
                  className="glans inline-block"
                  initial={{ y: "108%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.95, ease: EASE, delay: 0.18 + woorden.length * 0.07 }}
                >
                  {glans}
                </motion.span>
              </span>
            )}
          </h1>

          <motion.div
            key={`b-${i}`}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE, delay: 0.28 }}
          >
            <p className="mt-5 max-w-[42ch] text-[15px] leading-relaxed text-white/75 sm:text-[16.5px]">
              {s.sub}
            </p>
            {/* Naast elkaar, ook op een telefoon. Ze braken eerder in
                tweeën omdat de letters in hoofdletters breed zijn; met
                een kleiner formaat en strakkere ruimte passen ze samen
                op één regel, en dat leest als één keuze in plaats van
                twee losse stappen. */}
            <div className="mt-7 flex flex-nowrap items-center gap-2">
              <Link
                href={s.href}
                className="knop grid h-[50px] min-w-0 shrink place-items-center whitespace-nowrap rounded-full bg-white px-4 text-[11px] font-bold text-bos transition hover:bg-white/88 sm:h-[54px] sm:px-7 sm:text-[13px]"
              >
                {s.cta}
              </Link>
              <Link
                href={s.href2 ?? "/collectie"}
                className="knop glas-groen grid h-[50px] min-w-0 shrink place-items-center whitespace-nowrap rounded-full px-4 text-[11px] font-bold text-white transition hover:bg-white/20 sm:h-[54px] sm:px-7 sm:text-[13px]"
              >
                {s.cta2 ?? "Alles bekijken"}
              </Link>
            </div>
          </motion.div>

          {/* --------------------------------------------------- besturing */}
          {slides.length > 1 && (
            <div className="mt-10 flex items-center gap-5">
              <div className="flex min-w-0 flex-1 gap-1.5">
                {slides.map((_, n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => ga(n, n > i ? 1 : -1)}
                    aria-label={`Naar slide ${n + 1}`}
                    aria-current={n === i}
                    className="h-[3px] min-w-0 flex-1 overflow-hidden rounded-full bg-white/25"
                  >
                    <motion.span
                      className="block h-full origin-left bg-white"
                      initial={false}
                      animate={{ scaleX: n === i ? 1 : n < i ? 1 : 0 }}
                      transition={
                        n === i && !pauze
                          ? { duration: HOUD / 1000, ease: "linear" }
                          : { duration: 0.3 }
                      }
                    />
                  </button>
                ))}
              </div>

              <span className="tnum shrink-0 text-[12.5px] text-white/55">
                <span className="text-white">{String(i + 1).padStart(2, "0")}</span>
                {" / "}
                {String(slides.length).padStart(2, "0")}
              </span>

              <div className="hidden shrink-0 gap-2 sm:flex">
                <button
                  type="button"
                  onClick={() => ga(i - 1, -1)}
                  aria-label="Vorige slide"
                  className="glas-groen grid h-11 w-11 place-items-center rounded-full text-white transition hover:bg-white/20"
                >
                  <Arrow className="h-[17px] w-[17px] rotate-180 stroke-current" />
                </button>
                <button
                  type="button"
                  onClick={() => ga(i + 1, 1)}
                  aria-label="Volgende slide"
                  className="glas-groen grid h-11 w-11 place-items-center rounded-full text-white transition hover:bg-white/20"
                >
                  <Arrow className="h-[17px] w-[17px] stroke-current" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
