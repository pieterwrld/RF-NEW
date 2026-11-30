"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import { useRef, useState } from "react";

/** Twee foto's die bij het scrollen net iets uit de pas lopen, met een
 *  uitspraak ernaast. Het verschil in snelheid geeft diepte zonder dat er
 *  iets beweegt wat niet hoeft. */
export default function Editorial({ a, b }: { a: string; b: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [bad, setBad] = useState<Record<string, boolean>>({});
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const yA = useTransform(scrollYProgress, [0, 1], ["-7%", "7%"]);
  const yB = useTransform(scrollYProgress, [0, 1], ["9%", "-9%"]);

  return (
    <div ref={ref} className="grid items-center gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
      <div className="order-2 lg:order-1">
        <motion.p
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          className="display-tight max-w-[18ch] text-[clamp(1.9rem,4.4vw,3.4rem)]"
        >
          Dezelfde silhouetten als in de etalages op de P.C. Hooftstraat. Een fractie van de prijs.
        </motion.p>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.85, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="mt-6 max-w-[46ch] text-[15px] leading-relaxed text-mute"
        >
          Alles uit eigen voorraad, geen wachttijd van weken. Je bestelt vandaag voor 17:00 en
          morgen staat de koerier voor de deur. Past het niet, dan stuur je het binnen 14 dagen
          terug.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.85, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="mt-8"
        >
          <Link href="/collectie" className="text-[14px] font-semibold">
            <span className="ul-draw">Bekijk de collectie</span>
          </Link>
        </motion.div>
      </div>

      <div className="order-1 grid grid-cols-2 gap-3 lg:order-2 lg:gap-4">
        <motion.div style={{ y: yA }} className="overflow-hidden rounded-2xl">
          <div
            className="shot dark aspect-[3/4]"
            data-bad={bad.a ? "1" : undefined}
            data-label="Ryanfashion"
          >
            <img src={a} alt="" loading="lazy" onError={() => setBad((s) => ({ ...s, a: true }))} />
          </div>
        </motion.div>
        <motion.div style={{ y: yB }} className="mt-8 overflow-hidden rounded-2xl lg:mt-14">
          <div
            className="shot dark aspect-[3/4]"
            data-bad={bad.b ? "1" : undefined}
            data-label="Ryanfashion"
          >
            <img src={b} alt="" loading="lazy" onError={() => setBad((s) => ({ ...s, b: true }))} />
          </div>
        </motion.div>
      </div>
    </div>
  );
}
