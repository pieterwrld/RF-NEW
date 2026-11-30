"use client";

/* ==========================================================================
   TikTok-rij.

   Verticale kaarten op 9:16, dezelfde verhouding als de app, zodat het
   meteen leest als video en niet als een fotogalerij. De rij schuift met
   snap, de kaart die je aanwijst komt naar voren en de rest zakt iets weg.

   De beelden hieronder zijn de eigen lifestylefotos van de winkel. Zodra
   er echte videoposters zijn, gaan die in dezelfde vorm mee en hoeft er
   niets aan deze sectie te veranderen.
   ========================================================================== */

import { motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { Arrow, Noot, Play } from "./icons";

export default function TikTok({
  shots,
  url,
  handle,
}: {
  shots: string[];
  url?: string;
  handle?: string;
}) {
  const baan = useRef<HTMLDivElement>(null);
  const [actief, setActief] = useState<number | null>(null);
  const [bad, setBad] = useState<Record<number, boolean>>({});
  const [rand, setRand] = useState({ begin: true, eind: false });

  const meet = useCallback(() => {
    const el = baan.current;
    if (!el) return;
    setRand({
      begin: el.scrollLeft < 8,
      eind: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8,
    });
  }, []);

  useEffect(() => {
    meet();
    const el = baan.current;
    if (!el) return;
    el.addEventListener("scroll", meet, { passive: true });
    window.addEventListener("resize", meet);
    return () => {
      el.removeEventListener("scroll", meet);
      window.removeEventListener("resize", meet);
    };
  }, [meet]);

  const stap = (dir: 1 | -1) => {
    const el = baan.current;
    if (!el) return;
    const kaart = el.firstElementChild as HTMLElement | null;
    el.scrollBy({ left: (kaart ? kaart.offsetWidth + 14 : 300) * dir, behavior: "smooth" });
  };

  return (
    <section className="mt-20 sm:mt-28">
      <div className="wrap">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="micro mb-3 flex items-center gap-2 text-mute">
              <Noot className="h-[15px] w-[15px] stroke-current" />
              TikTok
            </p>
            <h2 className="display max-w-[20ch] text-[clamp(1.9rem,4.6vw,3.1rem)]">
              Zo zit het in het echt
            </h2>
            <p className="mt-3 max-w-[44ch] text-[15px] leading-relaxed text-mute">
              Elke drop komt eerst op TikTok. Daar zie je de stof, de pasvorm en hoe het valt,
              voordat je iets besluit.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => stap(-1)}
              disabled={rand.begin}
              aria-label="Vorige"
              className="grid h-11 w-11 place-items-center rounded-full border border-line transition hover:border-bos disabled:opacity-25"
            >
              <Arrow className="h-[18px] w-[18px] rotate-180 stroke-current" />
            </button>
            <button
              type="button"
              onClick={() => stap(1)}
              disabled={rand.eind}
              aria-label="Volgende"
              className="grid h-11 w-11 place-items-center rounded-full border border-line transition hover:border-bos disabled:opacity-25"
            >
              <Arrow className="h-[18px] w-[18px] stroke-current" />
            </button>
          </div>
        </div>
      </div>

      <div
        ref={baan}
        className="no-bar flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-[var(--gut)] pb-2"
        onMouseLeave={() => setActief(null)}
      >
        {shots.map((src, i) => (
          <motion.div
            key={src}
            onMouseEnter={() => setActief(i)}
            animate={{
              scale: actief === null ? 1 : actief === i ? 1 : 0.965,
              opacity: actief === null ? 1 : actief === i ? 1 : 0.72,
            }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="w-[62vw] shrink-0 snap-start sm:w-[38vw] lg:w-[clamp(230px,18vw,280px)]"
          >
            <div
              className="shot dark relative aspect-[9/16] overflow-hidden rounded-2xl"
              data-bad={bad[i] ? "1" : undefined}
              data-label="Ryanfashion"
            >
              <img
                src={src}
                alt=""
                loading="lazy"
                onError={() => setBad((b) => ({ ...b, [i]: true }))}
                className="transition-transform duration-[1100ms] ease-[cubic-bezier(.16,1,.3,1)]"
                style={{ transform: actief === i ? "scale(1.06)" : "scale(1)" }}
              />

              {/* glas-knop die naar voren komt bij aanwijzen */}
              <motion.span
                className="glas-groen absolute left-1/2 top-1/2 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-white"
                animate={{
                  scale: actief === i ? 1 : 0.82,
                  opacity: actief === i ? 1 : 0.6,
                }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                <Play className="ml-0.5 h-4 w-4 fill-current" />
              </motion.span>

              <span className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-bos/80 to-transparent" />
              {handle && (
                <span className="absolute inset-x-3 bottom-3 text-[12px] font-medium text-white/85">
                  {handle}
                </span>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {url && (
        <div className="wrap mt-8">
          <a
            href={url}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex h-[52px] items-center gap-2.5 rounded-full bg-bos px-7 text-[14px] font-semibold text-white transition hover:bg-bos-2"
          >
            <Noot className="h-[18px] w-[18px] stroke-current" />
            Volg ons op TikTok
          </a>
        </div>
      )}
    </section>
  );
}
