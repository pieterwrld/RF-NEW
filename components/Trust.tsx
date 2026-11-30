"use client";

/* ==========================================================================
   Beoordelingen.

   Volvlaks donkergroen, want dit is het stuk waar iemand besluit of hij
   durft. Links het cijfer groot, rechts een carousel die echt schuift.
   De kaarten zijn glas op groen: doorschijnend wit met blur, zodat ze op
   het vlak liggen in plaats van erin geplakt.

   De naam Trustpilot staat er als tekst bij, met een eigen ster ernaast.
   Hun beeldmerk nemen we niet over.
   ========================================================================== */

import { motion, useInView } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { Arrow, Check, Star } from "./icons";

export type Review = { name: string; title: string; body: string; verified: boolean };

const WISSEL = 5000;

export default function Trust({
  reviews,
  rating,
  customers,
}: {
  reviews: Review[];
  rating: number;
  customers: string;
}) {
  const baan = useRef<HTMLDivElement>(null);
  const blok = useRef<HTMLDivElement>(null);
  const inBeeld = useInView(blok, { amount: 0.3 });
  const [pauze, setPauze] = useState(false);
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

  const stap = useCallback((dir: 1 | -1) => {
    const el = baan.current;
    if (!el) return;
    const kaart = el.firstElementChild as HTMLElement | null;
    const breedte = kaart ? kaart.offsetWidth + 16 : el.clientWidth * 0.8;
    el.scrollBy({ left: breedte * dir, behavior: "smooth" });
  }, []);

  // Doorlopen zolang het blok in beeld is en niemand er met de muis op staat
  useEffect(() => {
    if (pauze || !inBeeld) return;
    const t = setInterval(() => {
      const el = baan.current;
      if (!el) return;
      if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 8) {
        el.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        stap(1);
      }
    }, WISSEL);
    return () => clearInterval(t);
  }, [pauze, inBeeld, stap]);

  return (
    <section ref={blok} className="on-dark relative mt-20 overflow-hidden bg-bos sm:mt-28">
      {/* zachte groene gloed, zodat het vlak niet plat is */}
      <div
        aria-hidden
        className="pointer-events-none absolute -left-40 top-[-20%] h-[520px] w-[520px] rounded-full opacity-45 blur-[120px]"
        style={{ background: "radial-gradient(circle, #1c7a5e 0%, transparent 70%)" }}
      />

      <div className="wrap relative py-16 sm:py-24">
        <div className="grid gap-12 lg:grid-cols-[320px_minmax(0,1fr)] lg:items-start lg:gap-16">
          {/* ------------------------------------------------- het cijfer */}
          <div>
            <p className="flex items-center gap-2 text-[13px] font-semibold text-white">
              <Star className="h-[18px] w-[18px] fill-trust" />
              Trustpilot
            </p>

            <p className="display mt-5 text-white" style={{ fontSize: "clamp(5rem,13vw,8.5rem)" }}>
              {rating.toString().replace(".", ",")}
            </p>

            <div
              className="mt-1 flex gap-1"
              aria-label={`${rating.toString().replace(".", ",")} van de 5 sterren`}
            >
              {[0, 1, 2, 3, 4].map((n) => (
                <span key={n} className="grid h-7 w-7 place-items-center rounded-[3px] bg-trust">
                  <Star className="h-[17px] w-[17px] fill-white" />
                </span>
              ))}
            </div>

            <p className="mt-5 max-w-[30ch] text-[15px] leading-relaxed text-white/70">
              {customers} klanten gingen je voor. Elke beoordeling hieronder komt van een
              bestelling die ook echt verstuurd is.
            </p>

            <div className="mt-7 hidden gap-2 lg:flex">
              <button
                type="button"
                onClick={() => stap(-1)}
                disabled={rand.begin}
                aria-label="Vorige beoordelingen"
                className="glas-groen grid h-12 w-12 place-items-center rounded-full text-white transition hover:bg-white/20 disabled:opacity-30"
              >
                <Arrow className="h-[18px] w-[18px] rotate-180 stroke-current" />
              </button>
              <button
                type="button"
                onClick={() => stap(1)}
                disabled={rand.eind}
                aria-label="Volgende beoordelingen"
                className="glas-groen grid h-12 w-12 place-items-center rounded-full text-white transition hover:bg-white/20 disabled:opacity-30"
              >
                <Arrow className="h-[18px] w-[18px] stroke-current" />
              </button>
            </div>
          </div>

          {/* ---------------------------------------------------- carousel */}
          <div
            className="min-w-0"
            onMouseEnter={() => setPauze(true)}
            onMouseLeave={() => setPauze(false)}
            onTouchStart={() => setPauze(true)}
          >
            <motion.div
              ref={baan}
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="no-bar -mx-[var(--gut)] flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-pl-[var(--gut)] px-[var(--gut)] pb-1 lg:mx-0 lg:scroll-pl-0 lg:px-0"
            >
              {reviews.map((r) => (
                <article
                  key={r.name + r.title}
                  className="glas-groen flex w-[78vw] shrink-0 snap-start flex-col rounded-2xl p-6 sm:w-[46vw] lg:w-[clamp(280px,23vw,340px)]"
                >
                  <div className="mb-4 flex gap-0.5">
                    {[0, 1, 2, 3, 4].map((n) => (
                      <span
                        key={n}
                        className="grid h-5 w-5 place-items-center rounded-[2px] bg-trust"
                      >
                        <Star className="h-3 w-3 fill-white" />
                      </span>
                    ))}
                  </div>

                  <p className="display-500 text-[19px] text-white">{r.title}</p>
                  <p className="mt-2.5 flex-1 text-[14px] leading-relaxed text-white/72">
                    {r.body}
                  </p>

                  <p className="mt-6 flex items-center gap-2 border-t border-white/12 pt-4 text-[12px]">
                    <span className="font-semibold text-white">{r.name}</span>
                    {r.verified && (
                      <span className="inline-flex items-center gap-1 text-trust">
                        <Check className="h-3.5 w-3.5 stroke-current" />
                        Geverifieerd
                      </span>
                    )}
                  </p>
                </article>
              ))}
            </motion.div>

            <div className="mt-5 flex gap-2 lg:hidden">
              <button
                type="button"
                onClick={() => stap(-1)}
                disabled={rand.begin}
                aria-label="Vorige beoordelingen"
                className="glas-groen grid h-11 w-11 place-items-center rounded-full text-white disabled:opacity-30"
              >
                <Arrow className="h-[18px] w-[18px] rotate-180 stroke-current" />
              </button>
              <button
                type="button"
                onClick={() => stap(1)}
                disabled={rand.eind}
                aria-label="Volgende beoordelingen"
                className="glas-groen grid h-11 w-11 place-items-center rounded-full text-white disabled:opacity-30"
              >
                <Arrow className="h-[18px] w-[18px] stroke-current" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
