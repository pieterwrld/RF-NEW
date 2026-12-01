"use client";

/* ==========================================================================
   Productgalerij.

   Eén opmaak voor elk scherm: de hoofdfoto links, de thumbnails in een
   kolom rechts ernaast. Ook op een telefoon, want daar wordt het meeste
   gekocht en daar wil je in één oogopslag zien hoeveel beeld er is.

   Hiervoor stonden hier twee aparte versies: een kolom op breed en een
   veegbare rij op smal. Op een telefoon zag je dus alleen een grote foto
   met een streepje eronder, en moest je gokken wat er nog meer was.

   De kolom schuift mee als er meer foto's zijn dan er passen. Vegen over de
   hoofdfoto werkt gewoon, en aantikken vergroot hem.
   ========================================================================== */

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import type { Img } from "@/lib/catalog";
import { Arrow, Close, Zoom } from "./icons";

const EASE = [0.16, 1, 0.3, 1] as const;

export default function Gallery({ images, alt }: { images: Img[]; alt: string }) {
  const [actief, setActief] = useState(0);
  const [bad, setBad] = useState<Record<number, boolean>>({});
  const [groot, setGroot] = useState<number | null>(null);
  const [lens, setLens] = useState<{ x: number; y: number } | null>(null);
  const kolom = useRef<HTMLDivElement>(null);
  const raak = useRef<number | null>(null);

  const pics = images.filter((im) => im.s);

  useEffect(() => {
    if (groot === null) return;
    document.body.classList.add("locked");
    const toets = (e: KeyboardEvent) => {
      if (e.key === "Escape") setGroot(null);
      if (e.key === "ArrowRight") setGroot((b) => (b === null ? b : (b + 1) % pics.length));
      if (e.key === "ArrowLeft")
        setGroot((b) => (b === null ? b : (b - 1 + pics.length) % pics.length));
    };
    window.addEventListener("keydown", toets);
    return () => {
      document.body.classList.remove("locked");
      window.removeEventListener("keydown", toets);
    };
  }, [groot, pics.length]);

  /* De actieve thumbnail in beeld houden als je met pijlen of vegen door de
     reeks loopt. */
  useEffect(() => {
    const el = kolom.current?.children[actief] as HTMLElement | undefined;
    el?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [actief]);

  const ga = (dir: 1 | -1) =>
    setActief((i) => (i + dir + pics.length) % pics.length);

  if (!pics.length) {
    return <div className="shot aspect-[3/4] rounded-2xl" data-bad="1" data-label={alt} />;
  }

  return (
    <>
      <div>
        <div className="grid grid-cols-[1fr_62px] gap-2 sm:grid-cols-[1fr_84px] sm:gap-3">
          <button
            type="button"
            onClick={() => setGroot(actief)}
            onMouseMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              setLens({
                x: ((e.clientX - r.left) / r.width) * 100,
                y: ((e.clientY - r.top) / r.height) * 100,
              });
            }}
            onMouseLeave={() => setLens(null)}
            onTouchStart={(e) => {
              raak.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              const begin = raak.current;
              const eind = e.changedTouches[0]?.clientX;
              if (begin == null || eind == null) return;
              const d = begin - eind;
              if (Math.abs(d) > 44) {
                e.preventDefault();
                ga(d > 0 ? 1 : -1);
              }
              raak.current = null;
            }}
            className="group relative block w-full cursor-zoom-in overflow-hidden rounded-xl sm:rounded-2xl"
            aria-label="Foto vergroten"
          >
            {/* Hoger vlak, en de foto er heel in. Van een steekproef van
                220 productfoto's is de helft 3:4, een vijfde 4:5 en een
                vijfde vierkant. In een vast vlak van 4:5 met object-cover
                werd bijna de helft verticaal afgesneden, en een vierkante
                foto juist aan de zijkanten. Op de productpagina is dat het
                hoofdbeeld, dus daar weegt een afgesneden zoom het zwaarst.
                3:4 is de meest voorkomende verhouding; object-contain laat
                de rest heel. */}
            <div
              className="shot aspect-[3/4]"
              data-bad={bad[actief] ? "1" : undefined}
              data-label={alt}
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.img
                  key={actief}
                  src={pics[actief].s}
                  alt={alt}
                  initial={{ opacity: 0, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4, ease: EASE }}
                  loading={actief === 0 ? "eager" : "lazy"}
                  onError={() => setBad((b) => ({ ...b, [actief]: true }))}
                  className="absolute inset-3 h-[calc(100%-1.5rem)] w-[calc(100%-1.5rem)] object-contain sm:inset-5 sm:h-[calc(100%-2.5rem)] sm:w-[calc(100%-2.5rem)]"
                  style={{
                    transform: lens ? "scale(1.85)" : "scale(1)",
                    transformOrigin: lens ? `${lens.x}% ${lens.y}%` : "center",
                    transition: lens
                      ? "transform .16s ease-out"
                      : "transform .55s cubic-bezier(.16,1,.3,1)",
                  }}
                />
              </AnimatePresence>
            </div>

            <span className="glas absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full">
              <Zoom className="h-[18px] w-[18px] stroke-current" />
            </span>
          </button>

          {/* ------------------------------------------------ thumbnailkolom
              De kolom staat absoluut binnen een vak dat meegroeit met de
              hoofdfoto. Zonder dat trucje bepaalt de kolom de hoogte van de
              rij en steekt hij onder de foto uit zodra er veel beeld is. */}
          <div className="relative">
            <div
              ref={kolom}
              className="no-bar absolute inset-0 flex flex-col gap-2 overflow-y-auto"
            >
              {pics.map((im, i) => (
                <button
                  key={im.s}
                  type="button"
                  onMouseEnter={() => setActief(i)}
                  onFocus={() => setActief(i)}
                  onClick={() => setActief(i)}
                  aria-label={`Foto ${i + 1} van ${pics.length}`}
                  aria-current={i === actief}
                  className="relative shrink-0"
                >
                  <span
                    className={`shot block aspect-[3/4] w-full overflow-hidden rounded-md p-1 transition-all duration-300 sm:rounded-lg ${
                      i === actief
                        ? "opacity-100 ring-2 ring-bos"
                        : "opacity-60 hover:opacity-90"
                    }`}
                    data-bad={bad[i] ? "1" : undefined}
                    data-label=""
                  >
                    <img
                      src={im.c || im.s}
                      alt=""
                      className="object-contain"
                      loading="lazy"
                      onError={() => setBad((b) => ({ ...b, [i]: true }))}
                    />
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* teller en pijlen, onder de hele galerij */}
        {pics.length > 1 && (
          <div className="mt-3 flex items-center gap-3">
              <span className="tnum shrink-0 text-[12.5px] text-mute">
                <span className="text-ink">{actief + 1}</span> / {pics.length}
              </span>
              <div className="flex min-w-0 flex-1 gap-1">
                {pics.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setActief(i)}
                    aria-label={`Naar foto ${i + 1}`}
                    className="h-[2px] min-w-0 flex-1 overflow-hidden bg-line"
                  >
                    <motion.span
                      className="block h-full origin-left bg-bos"
                      initial={false}
                      animate={{ scaleX: i === actief ? 1 : 0 }}
                      transition={{ duration: 0.35, ease: EASE }}
                    />
                  </button>
                ))}
              </div>
              <div className="flex shrink-0 gap-1.5">
                <button
                  type="button"
                  onClick={() => ga(-1)}
                  aria-label="Vorige foto"
                  className="grid h-9 w-9 place-items-center rounded-full border border-line transition hover:border-bos"
                >
                  <Arrow className="h-4 w-4 rotate-180 stroke-current" />
                </button>
                <button
                  type="button"
                  onClick={() => ga(1)}
                  aria-label="Volgende foto"
                  className="grid h-9 w-9 place-items-center rounded-full border border-line transition hover:border-bos"
                >
                  <Arrow className="h-4 w-4 stroke-current" />
                </button>
              </div>
            </div>
          )}
      </div>

      {/* ======================================================== lichtbak */}
      <AnimatePresence>
        {groot !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="on-dark fixed inset-0 z-[90] flex flex-col bg-bos"
          >
            <div className="flex shrink-0 items-center justify-between p-4">
              <p className="tnum text-[13px] text-white/60">
                {groot + 1} / {pics.length}
              </p>
              <button
                type="button"
                onClick={() => setGroot(null)}
                aria-label="Sluiten"
                className="glas-groen grid h-11 w-11 place-items-center rounded-full text-white"
              >
                <Close />
              </button>
            </div>

            <div className="flex flex-1 items-center justify-center overflow-hidden p-4 pt-0">
              <motion.img
                key={groot}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.35, ease: EASE }}
                src={pics[groot].s}
                alt=""
                className="max-h-full max-w-full object-contain"
              />
            </div>

            {pics.length > 1 && (
              <div className="flex shrink-0 justify-center gap-2 p-4">
                <button
                  type="button"
                  onClick={() => setGroot((b) => (b! - 1 + pics.length) % pics.length)}
                  aria-label="Vorige foto"
                  className="glas-groen grid h-12 w-12 place-items-center rounded-full text-white"
                >
                  <Arrow className="h-[18px] w-[18px] rotate-180 stroke-current" />
                </button>
                <button
                  type="button"
                  onClick={() => setGroot((b) => (b! + 1) % pics.length)}
                  aria-label="Volgende foto"
                  className="glas-groen grid h-12 w-12 place-items-center rounded-full text-white"
                >
                  <Arrow className="h-[18px] w-[18px] stroke-current" />
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
