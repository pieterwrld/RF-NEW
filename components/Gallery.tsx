"use client";

/* ==========================================================================
   Productgalerij.

   Breed scherm: een grote foto met de thumbnails rechts ernaast, onder
   elkaar gestapeld. Zo zie je in een oogopslag hoeveel beeld er is zonder
   te scrollen, en blijft het koopblok ernaast staan. De actieve thumbnail
   krijgt een lijn aan de linkerkant in plaats van een kader, dat leest
   rustiger in een kolom.

   Mobiel: vegen met snap en een balkje, want daar is geen ruimte voor een
   kolom ernaast.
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
  const baan = useRef<HTMLDivElement>(null);
  const [idx, setIdx] = useState(0);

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

  if (!pics.length) {
    return (
      <div className="shot aspect-[4/5] rounded-2xl" data-bad="1" data-label={alt} />
    );
  }

  return (
    <>
      {/* ================================================== breed scherm === */}
      <div className="hidden gap-3 lg:grid lg:grid-cols-[1fr_84px]">
        {/* hoofdfoto met vergroting onder de cursor */}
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
          className="group relative block w-full cursor-zoom-in overflow-hidden rounded-2xl"
          aria-label="Foto vergroten"
        >
          <div
            className="shot aspect-[4/5]"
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
                transition={{ duration: 0.45, ease: EASE }}
                loading={actief === 0 ? "eager" : "lazy"}
                onError={() => setBad((b) => ({ ...b, [actief]: true }))}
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

          <span className="glas absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full px-3 py-2 text-[12px] font-medium opacity-0 transition group-hover:opacity-100">
            <Zoom className="h-4 w-4 stroke-current" />
            Vergroten
          </span>
        </button>

        {/* thumbnailkolom rechts, onder elkaar */}
        <div className="no-bar flex max-h-[min(78vh,900px)] flex-col gap-2 overflow-y-auto">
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
                className={`shot block aspect-[4/5] w-full overflow-hidden rounded-lg transition-opacity ${
                  i === actief ? "opacity-100" : "opacity-55 hover:opacity-85"
                }`}
                data-bad={bad[i] ? "1" : undefined}
                data-label=""
              >
                <img
                  src={im.c || im.s}
                  alt=""
                  loading="lazy"
                  onError={() => setBad((b) => ({ ...b, [i]: true }))}
                />
              </span>
              {i === actief && (
                <motion.span
                  layoutId="thumb-streep"
                  className="absolute -left-[7px] top-1 h-[calc(100%-8px)] w-[3px] rounded-full bg-bos"
                  transition={{ duration: 0.3, ease: EASE }}
                />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* ======================================================= mobiel === */}
      <div className="lg:hidden">
        <div
          ref={baan}
          onScroll={() => {
            const el = baan.current;
            if (el) setIdx(Math.round(el.scrollLeft / el.clientWidth));
          }}
          className="no-bar -mx-[var(--gut)] flex snap-x snap-mandatory overflow-x-auto"
        >
          {pics.map((im, i) => (
            <button
              key={im.s}
              type="button"
              onClick={() => setGroot(i)}
              className="w-screen shrink-0 snap-center px-[var(--gut)]"
              aria-label={`Foto ${i + 1} vergroten`}
            >
              <span
                className="shot block aspect-[4/5] rounded-xl"
                data-bad={bad[i] ? "1" : undefined}
                data-label={alt}
              >
                <img
                  src={im.s}
                  alt={i === 0 ? alt : ""}
                  loading={i === 0 ? "eager" : "lazy"}
                  onError={() => setBad((b) => ({ ...b, [i]: true }))}
                />
              </span>
            </button>
          ))}
        </div>

        {pics.length > 1 && (
          <div className="mt-3 flex items-center gap-3">
            <div className="flex flex-1 gap-1">
              {pics.map((_, i) => (
                <span key={i} className="h-[2px] flex-1 overflow-hidden bg-line">
                  <motion.span
                    className="block h-full origin-left bg-bos"
                    animate={{ scaleX: i === idx ? 1 : 0 }}
                    transition={{ duration: 0.35 }}
                  />
                </span>
              ))}
            </div>
            <span className="tnum text-[12px] text-mute">
              {idx + 1}/{pics.length}
            </span>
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
