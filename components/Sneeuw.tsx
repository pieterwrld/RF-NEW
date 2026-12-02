"use client";

import { useEffect, useState } from "react";

/* ==========================================================================
   Sneeuw over de homepage.

   Echte vlokken, geen witte stippen: zeszijdige kristallen met takjes,
   die onderweg om hun as tuimelen en zijwaarts zwaaien. Elke vlok heeft
   zijn eigen maat, snelheid en vertrek, want vallen ze allemaal in
   hetzelfde ritme dan ziet het er mechanisch uit.

   Terughoudend gedoseerd. Het is een kledingwinkel, geen kerstkaart:
   de vlokken zijn halftransparant en er zijn er net genoeg om het te
   zien zonder dat je erdoorheen moet kijken. Op een telefoon minder,
   want daar is het scherm kleiner en de accu kostbaarder.

   Het hele vlak staat op pointer-events: none, dus je klikt er dwars
   doorheen. Wie bewegende beelden heeft uitgezet krijgt helemaal niets.
   ========================================================================== */

type Vlok = {
  links: number;
  maat: number;
  duur: number;
  wacht: number;
  zwaai: number;
  dekking: number;
  tol: number;
};

function maak(n: number): Vlok[] {
  const uit: Vlok[] = [];
  for (let i = 0; i < n; i++) {
    /* Verdeeld over de breedte met een beetje ruis, zodat er geen
       zichtbare kolommen ontstaan. */
    const strook = (i + 0.5) / n;
    uit.push({
      links: Math.min(99, Math.max(0, strook * 100 + (Math.random() * 12 - 6))),
      maat: 12 + Math.random() * 18,
      duur: 13 + Math.random() * 14,
      wacht: -Math.random() * 25,
      zwaai: (Math.random() * 2 - 1) * (26 + Math.random() * 40),
      dekking: 0.4 + Math.random() * 0.45,
      tol: 7 + Math.random() * 12,
    });
  }
  return uit;
}

/** Een kristal: zes armen met zijtakjes, zoals een vlok er echt uitziet. */
function Kristal({ maat }: { maat: number }) {
  return (
    <svg
      width={maat}
      height={maat}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.1"
      strokeLinecap="round"
      aria-hidden
    >
      {[0, 60, 120].map((hoek) => (
        <g key={hoek} transform={`rotate(${hoek} 12 12)`}>
          <line x1="12" y1="1.5" x2="12" y2="22.5" />
          <path d="M12 5 9.2 7.8M12 5l2.8 2.8M12 19l-2.8-2.8M12 19l2.8-2.8" />
          <path d="M12 9.2 10.1 11.1M12 9.2l1.9 1.9" opacity="0.75" />
        </g>
      ))}
    </svg>
  );
}

export default function Sneeuw() {
  const [vlokken, setVlokken] = useState<Vlok[]>([]);

  useEffect(() => {
    /* Pas in de browser opbouwen: op de server zou elke bezoeker
       dezelfde vlokken krijgen, en bij het aansluiten klopt de boel dan
       niet meer met wat er al stond. */
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const smal = window.matchMedia("(max-width: 767px)").matches;
    setVlokken(maak(smal ? 16 : 30));
  }, []);

  if (!vlokken.length) return null;

  return (
    <div className="sneeuw" aria-hidden>
      {vlokken.map((v, i) => (
        <span
          key={i}
          className="vlok"
          style={
            {
              left: `${v.links}%`,
              animationDuration: `${v.duur}s`,
              animationDelay: `${v.wacht}s`,
              "--vlok-zwaai": `${v.zwaai}px`,
              "--vlok-op": v.dekking,
              "--vlok-tol": `${v.tol}s`,
            } as React.CSSProperties
          }
        >
          <Kristal maat={v.maat} />
        </span>
      ))}
    </div>
  );
}
