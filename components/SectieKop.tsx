"use client";

/* ==========================================================================
   De kop van een sectie.

   Elke sectie op deze pagina begint hetzelfde: een klein label, een kop, en
   soms een zin eronder. Door dat in een component te zetten staat de
   verhouding overal gelijk en leest de pagina als hoofdstukken.

   De beweging doet het werk. Het label schuift binnen met een streepje dat
   meegroeit, de kop komt woord voor woord van onderen omhoog achter een
   masker, en de zin volgt als laatste. Dat is precies genoeg: het valt op
   zonder dat je op de tekst hoeft te wachten.
   ========================================================================== */

import { motion, type Variants } from "framer-motion";
import type { ReactNode } from "react";

const EASE = [0.16, 1, 0.3, 1] as const;

const blok: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.055, delayChildren: 0.05 } },
};

const woord: Variants = {
  hidden: { y: "110%" },
  shown: { y: 0, transition: { duration: 0.85, ease: EASE } },
};

const zacht: Variants = {
  hidden: { opacity: 0, y: 14 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
};

export default function SectieKop({
  eyebrow,
  kop,
  lead,
  actie,
  donker,
  klein,
  className = "",
}: {
  eyebrow: string;
  kop: string;
  lead?: string;
  /** Link of knop die rechts naast de kop staat. */
  actie?: ReactNode;
  /** Op een donkere ondergrond. */
  donker?: boolean;
  /** Iets kleinere kop, voor secties die ondergeschikt zijn. */
  klein?: boolean;
  className?: string;
}) {
  const woorden = kop.split(" ");

  return (
    <motion.div
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: 0.5 }}
      variants={blok}
      className={`flex flex-wrap items-end justify-between gap-x-8 gap-y-4 ${className}`}
    >
      <div className="max-w-[54ch]">
        {/* label met meegroeiend streepje */}
        <div className="mb-3 flex items-center gap-2.5 overflow-hidden">
          <motion.span
            variants={{
              hidden: { width: 0 },
              shown: { width: 22, transition: { duration: 0.7, ease: EASE } },
            }}
            className={`block h-px shrink-0 ${donker ? "bg-trust" : "bg-bos"}`}
          />
          <motion.p
            variants={zacht}
            className={`micro ${donker ? "text-white/50" : "text-mute"}`}
          >
            {eyebrow}
          </motion.p>
        </div>

        <h2
          className={`display ${donker ? "text-white" : ""}`}
          style={{
            fontSize: klein
              ? "clamp(1.3rem,2.1vw,1.75rem)"
              : "clamp(1.5rem,2.6vw,2.2rem)",
          }}
        >
          {woorden.map((w, n) => (
            <span key={`${w}-${n}`} className="inline-block overflow-hidden align-bottom">
              <motion.span variants={woord} className="inline-block">
                {w}
                {n < woorden.length - 1 ? " " : ""}
              </motion.span>
            </span>
          ))}
        </h2>

        {lead && (
          <motion.p
            variants={zacht}
            className={`mt-3.5 text-[15px] leading-relaxed ${
              donker ? "text-white/60" : "text-mute"
            }`}
          >
            {lead}
          </motion.p>
        )}
      </div>

      {actie && <motion.div variants={zacht}>{actie}</motion.div>}
    </motion.div>
  );
}
