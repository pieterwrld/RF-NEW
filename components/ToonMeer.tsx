"use client";

import Link from "next/link";
import { useLinkStatus } from "next/link";
import { Arrow } from "./icons";

/* ==========================================================================
   De knop "Toon meer" onder een collectie.

   Hij werkte al: /collectie?n=96 laat er ook echt 96 zien. Maar er zat
   niets tussen de klik en het antwoord. De pagina moest opnieuw van de
   server komen, dat duurde bijna twee seconden, en omdat we met opzet niet
   naar boven springen veranderde er in die twee seconden helemaal niets op
   het scherm. Een klant drukte daarom nog eens, en nog eens, en meldde dat
   er niks gebeurde.

   Twee dingen opgelost. De pagina zelf is nu veel sneller (zie het
   geheugen in lib/woo.ts), en deze knop zegt meteen dat hij bezig is.
   ========================================================================== */

function Binnenkant({ hoeveel }: { hoeveel: number }) {
  const { pending } = useLinkStatus();

  if (pending) {
    return (
      <>
        <span
          aria-hidden
          className="h-[18px] w-[18px] animate-spin rounded-full border-2 border-current border-t-transparent"
        />
        Bezig...
      </>
    );
  }

  return (
    <>
      Toon {hoeveel} meer
      <Arrow className="h-[18px] w-[18px] stroke-current" />
    </>
  );
}

export default function ToonMeer({ href, hoeveel }: { href: string; hoeveel: number }) {
  return (
    <Link
      href={href}
      /* Blijven staan waar je staat: de nieuwe rijen komen eronder, en
         naar boven springen is precies wat je niet wil. */
      scroll={false}
      prefetch={false}
      className="knop inline-flex h-[52px] items-center gap-2.5 rounded-full border border-line px-8 text-[14px] font-bold transition hover:border-bos hover:bg-bos hover:text-white"
    >
      <Binnenkant hoeveel={hoeveel} />
    </Link>
  );
}
