"use client";

/* ==========================================================================
   Over ons.

   Kort stuk over de winkel, met een foto ernaast. De vier servicepunten
   stonden hier eerst onder, maar die lopen nu als band direct onder deze
   sectie, zodat de beoordelingen een half scherm eerder in beeld komen.

   De foto loopt bij het scrollen iets uit de pas met de tekst. Dat geeft
   diepte zonder dat er iets beweegt wat niet hoeft.
   ========================================================================== */

import { motion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import { useRef, useState } from "react";
import SectieKop from "./SectieKop";
import { Arrow } from "./icons";

const EASE = [0.16, 1, 0.3, 1] as const;


export default function Over({
  kop,
  lead,
  tekst,
  slot,
  foto,
}: {
  kop: { dun: string; vet: string };
  lead: string;
  tekst: string;
  slot: string;
  foto: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [bad, setBad] = useState(false);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);

  return (
    <section ref={ref} className="wrap pt-20 sm:pt-28">
      <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
        {/* ------------------------------------------------------- tekst */}
        <div>
          <SectieKop eyebrow="Over ons" kop={`${kop.dun} ${kop.vet}`} lead={lead} />

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.16 }}
            className="mt-4 max-w-[52ch] text-[15px] leading-relaxed text-mute"
          >
            {tekst}
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.22 }}
            className="display-500 mt-6 text-[clamp(1.05rem,2vw,1.4rem)] text-bos"
          >
            {slot}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.28 }}
            className="mt-8"
          >
            <Link
              href="/collectie"
              className="knop inline-flex h-[52px] items-center gap-2.5 rounded-full bg-bos px-7 text-[14px] font-bold text-white transition hover:bg-bos-2"
            >
              Bekijk de collectie
              <Arrow className="h-[17px] w-[17px] stroke-current" />
            </Link>
          </motion.div>
        </div>

        {/* -------------------------------------------------------- beeld */}
        <div className="overflow-hidden rounded-[24px]">
          <motion.div style={{ y }} className="h-full">
            <div
              className="shot dark aspect-[4/5] lg:aspect-[4/4.6]"
              data-bad={bad ? "1" : undefined}
              data-label="Ryanfashion"
            >
              <img src={foto} alt="" loading="lazy" onError={() => setBad(true)} />
            </div>
          </motion.div>
        </div>
      </div>

    </section>
  );
}
