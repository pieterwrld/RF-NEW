"use client";

import Link from "next/link";
import { useState } from "react";

/* ==========================================================================
   De voet als accordeon.

   Drie koppen, groot, met een plus ernaast: Shop, Hulp, Ryanfashion.
   Klap je er een open, dan schuift de rest netjes mee. Dat leest beter
   dan drie kolommen met kleine lettertjes, en op een telefoon scheelt
   het een halve meter scrollen.

   Één tegelijk open. Twee opengeklapte lijsten naast elkaar is weer
   hetzelfde als de drie kolommen die we net weghaalden.
   ========================================================================== */

export type Groep = { kop: string; links: { naam: string; naar: string }[] };

export default function FooterMenu({ groepen }: { groepen: Groep[] }) {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <div className="border-t border-white/12">
      {groepen.map((g) => {
        const aan = open === g.kop;
        return (
          <div key={g.kop} className="border-b border-white/12">
            <h3>
              <button
                type="button"
                onClick={() => setOpen(aan ? null : g.kop)}
                aria-expanded={aan}
                className="flex w-full items-center justify-between gap-4 py-6 text-left"
              >
                <span className="display text-[clamp(1.6rem,5vw,2.4rem)] leading-none">
                  {g.kop}
                </span>
                {/* Een plus die een min wordt. Twee streepjes, waarvan er
                    één wegdraait; dat leest sneller dan een pictogram dat
                    verspringt. */}
                <span
                  aria-hidden
                  className="relative grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/25 transition group-hover:border-white/50"
                >
                  <span className="absolute h-[1.5px] w-3.5 bg-white" />
                  <span
                    className={`absolute h-[1.5px] w-3.5 bg-white transition-transform duration-300 ${
                      aan ? "rotate-0" : "rotate-90"
                    }`}
                  />
                </span>
              </button>
            </h3>

            <div
              className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                aan ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <ul className="columns-2 gap-x-8 pb-7 sm:columns-3">
                  {g.links.map((l) => (
                    <li key={l.naar + l.naam} className="mb-2.5 break-inside-avoid">
                      <Link
                        href={l.naar}
                        className="text-[15px] text-white/80 transition hover:text-white"
                        tabIndex={aan ? 0 : -1}
                      >
                        {l.naam}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
