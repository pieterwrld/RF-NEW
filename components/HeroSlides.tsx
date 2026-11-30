"use client";

/* ==========================================================================
   Hero met echte slides.

   Het moet te zien zijn dat er geschoven wordt, dus geen kruisende fade.
   De nieuwe foto komt met een veeg over de oude heen, de tekst wisselt per
   woord, en onderaan loopt een balkje mee dat aftelt naar de volgende.
   Pijlen en een teller erbij, zodat je ook kunt sturen in plaats van
   alleen toekijken.
   ========================================================================== */

import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Arrow, Star } from "./icons";

const EASE = [0.16, 1, 0.3, 1] as const;
const HOUD = 6200;

export type Slide = {
  img: string;
  eyebrow: string;
  titel: string;
  sub: string;
  cta: string;
  href: string;
};

export default function HeroSlides({
  slides,
  rating,
  customers,
}: {
  slides: Slide[];
  rating: number;
  customers: string;
}) {
  const [i, setI] = useState(0);
  const [richting, setRichting] = useState(1);
  const [bad, setBad] = useState<Record<number, boolean>>({});
  const [pauze, setPauze] = useState(false);
  const ref = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const beeldY = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);
  const tekstY = useTransform(scrollYProgress, [0, 1], [0, -64]);
  const doof = useTransform(scrollYProgress, [0, 0.75], [1, 0]);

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

  const woorden = s.titel.split(" ");

  return (
    <section
      ref={ref}
      aria-roledescription="carousel"
      aria-label="Uitgelicht"
      className="on-dark relative isolate h-[calc(100svh-var(--bar-h))] min-h-[560px] overflow-hidden bg-bos"
      onMouseEnter={() => setPauze(true)}
      onMouseLeave={() => setPauze(false)}
    >
      {/* ----------------------------------------------------------- beeld */}
      <motion.div style={{ y: beeldY }} className="absolute inset-[-7%_0_0_0]">
        <AnimatePresence initial={false} custom={richting}>
          <motion.div
            key={i}
            custom={richting}
            initial={{ clipPath: richting > 0 ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)" }}
            animate={{ clipPath: "inset(0 0% 0 0%)" }}
            transition={{ duration: 1.05, ease: EASE }}
            className="absolute inset-0"
          >
            <motion.div
              initial={{ scale: 1.1 }}
              animate={{ scale: 1 }}
              transition={{ duration: 7, ease: "linear" }}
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
                  onError={() => setBad((b) => ({ ...b, [i]: true }))}
                />
              </div>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </motion.div>

      <div className="absolute inset-0 bg-gradient-to-t from-bos/92 via-bos/35 to-bos/45" />

      {/* ------------------------------------------- beoordeling in glas */}
      <div className="absolute right-[var(--gut)] top-6 z-10">
        <div className="glas-groen flex items-center gap-2.5 rounded-full px-4 py-2.5">
          <span className="flex gap-0.5 text-trust">
            {[0, 1, 2, 3, 4].map((n) => (
              <Star key={n} className="h-[13px] w-[13px] fill-current" />
            ))}
          </span>
          <span className="tnum text-[12px] font-semibold text-white">
            {rating.toString().replace(".", ",")}
          </span>
          <span className="hidden text-[12px] text-white/70 sm:inline">
            {customers} klanten
          </span>
        </div>
      </div>

      {/* ------------------------------------------------------------ tekst */}
      <motion.div
        style={{ y: tekstY, opacity: doof }}
        className="relative flex h-full flex-col justify-end pb-[108px] sm:pb-[116px]"
      >
        <div className="wrap">
          <AnimatePresence mode="wait">
            <motion.p
              key={`e-${i}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, ease: EASE }}
              className="micro mb-4 text-white/60"
            >
              {s.eyebrow}
            </motion.p>
          </AnimatePresence>

          <h1
            className="display text-white"
            style={{ fontSize: "clamp(3.4rem, 13vw, 11rem)" }}
            aria-live="polite"
          >
            {woorden.map((w, n) => (
              <span key={`${i}-${w}-${n}`} className="inline-block overflow-hidden align-bottom">
                <motion.span
                  className="inline-block"
                  initial={{ y: "108%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.92, ease: EASE, delay: 0.16 + n * 0.075 }}
                >
                  {w}
                  {n < woorden.length - 1 ? " " : ""}
                </motion.span>
              </span>
            ))}
          </h1>

          <AnimatePresence mode="wait">
            <motion.div
              key={`b-${i}`}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: EASE, delay: 0.3 }}
              className="mt-6 flex flex-wrap items-end justify-between gap-6"
            >
              <div>
                <p className="max-w-[40ch] text-[15px] leading-relaxed text-white/75 sm:text-[17px]">
                  {s.sub}
                </p>
                <div className="mt-7 flex flex-wrap gap-2.5">
                  <Link
                    href={s.href}
                    className="grid h-[54px] place-items-center rounded-full bg-white px-8 text-[14px] font-semibold text-bos transition hover:bg-white/88"
                  >
                    {s.cta}
                  </Link>
                  <Link
                    href="/collectie"
                    className="glas-groen grid h-[54px] place-items-center rounded-full px-8 text-[14px] font-semibold text-white transition hover:bg-white/20"
                  >
                    Alles bekijken
                  </Link>
                </div>
              </div>

              {/* ----------------------------------------------- besturing */}
              {slides.length > 1 && (
                <div className="flex items-center gap-4">
                  <span className="tnum text-[13px] text-white/60">
                    <span className="text-white">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {" / "}
                    {String(slides.length).padStart(2, "0")}
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => ga(i - 1, -1)}
                      aria-label="Vorige slide"
                      className="glas-groen grid h-12 w-12 place-items-center rounded-full text-white transition hover:bg-white/20"
                    >
                      <Arrow className="h-[18px] w-[18px] rotate-180 stroke-current" />
                    </button>
                    <button
                      type="button"
                      onClick={() => ga(i + 1, 1)}
                      aria-label="Volgende slide"
                      className="glas-groen grid h-12 w-12 place-items-center rounded-full text-white transition hover:bg-white/20"
                    >
                      <Arrow className="h-[18px] w-[18px] stroke-current" />
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>

      {/* -------------------------------------------------- voortgangsbalk */}
      {slides.length > 1 && (
        <div className="absolute inset-x-[var(--gut)] bottom-[76px] z-10 flex gap-1.5">
          {slides.map((_, n) => (
            <button
              key={n}
              type="button"
              onClick={() => ga(n, n > i ? 1 : -1)}
              aria-label={`Naar slide ${n + 1}`}
              aria-current={n === i}
              className="group h-[3px] flex-1 overflow-hidden rounded-full bg-white/25"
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
      )}
    </section>
  );
}
