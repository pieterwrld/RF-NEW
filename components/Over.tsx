"use client";

/* ==========================================================================
   Over ons.

   Hier stond eerst een zin over etalages op de P.C. Hooftstraat. Die ging
   over een andere winkel en zei niets over deze. Nu staat er wat de winkel
   zelf zegt, en eronder vier punten die je als klant merkt, elk met een
   eigen icoon.

   De foto loopt bij het scrollen iets uit de pas met de tekst. Dat geeft
   diepte zonder dat er iets beweegt wat niet hoeft.
   ========================================================================== */

import { motion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import { useRef, useState } from "react";
import type { Usp } from "@/lib/catalog";
import { Arrow, Lock, Retour, Support, Truck } from "./icons";

const EASE = [0.16, 1, 0.3, 1] as const;

const ICOON: Record<string, (p: { className?: string }) => React.ReactElement> = {
  truck: Truck,
  lock: Lock,
  retour: Retour,
  support: Support,
};

export default function Over({
  kop,
  lead,
  tekst,
  slot,
  foto,
  usps,
}: {
  kop: { dun: string; vet: string };
  lead: string;
  tekst: string;
  slot: string;
  foto: string;
  usps: Usp[];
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
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.7, ease: EASE }}
            className="micro mb-4 text-bos"
          >
            Over ons
          </motion.p>

          <motion.h2
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.05 }}
            className="display text-[clamp(1.7rem,4vw,2.9rem)]"
          >
            <span className="dun">{kop.dun}</span> {kop.vet}
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.1 }}
            className="mt-5 max-w-[48ch] text-[17px] leading-relaxed text-ink"
          >
            {lead}
          </motion.p>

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
              className="inline-flex h-[52px] items-center gap-2.5 rounded-full bg-bos px-7 text-[14px] font-semibold text-white transition hover:bg-bos-2"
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

      {/* --------------------------------------------------------- de punten */}
      <ul className="mt-16 grid gap-x-8 gap-y-10 border-t border-line pt-12 sm:grid-cols-2 lg:grid-cols-4">
        {usps.map((u, i) => {
          const Icoon = ICOON[u.icoon] ?? Truck;
          return (
            <motion.li
              key={u.titel}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{ duration: 0.6, ease: EASE, delay: i * 0.08 }}
            >
              <span className="mb-4 grid h-12 w-12 place-items-center rounded-full bg-bos/[0.07] text-bos">
                <Icoon className="h-[23px] w-[23px] stroke-current" />
              </span>
              <p className="display-500 text-[18px]">{u.titel}</p>
              <p className="mt-1.5 max-w-[32ch] text-[14px] leading-relaxed text-mute">
                {u.tekst}
              </p>
            </motion.li>
          );
        })}
      </ul>
    </section>
  );
}
