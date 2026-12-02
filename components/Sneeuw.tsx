"use client";

import { useEffect, useState } from "react";

/* ==========================================================================
   Sneeuw over de homepage.

   Echte vlokken, geen witte stippen: zeszijdige kristallen met takjes,
   die onderweg om hun as tuimelen en zijwaarts zwaaien. Elke vlok heeft
   zijn eigen maat, snelheid en vertrek, want vallen ze allemaal in
   hetzelfde ritme dan ziet het er mechanisch uit.

   Weinig. Het is een kledingwinkel, geen kerstkaart: twaalf vlokken op
   een breed scherm en zes op een telefoon. Dat is net genoeg om te zien
   dat het sneeuwt en weinig genoeg om er niet doorheen te hoeven
   kijken. Ze vallen ook rustiger dan eerst, want een vlok die haast
   heeft valt op.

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
      duur: 16 + Math.random() * 16,
      wacht: -Math.random() * 25,
      zwaai: (Math.random() * 2 - 1) * (26 + Math.random() * 40),
      dekking: 0.3 + Math.random() * 0.35,
      tol: 7 + Math.random() * 12,
    });
  }
  return uit;
}

/** Een sneeuwkristal.
 *
 *  Zes armen vanuit het midden, elk met twee paar zijtakken en een
 *  vorkje aan het eind: de vorm die iedereen herkent. Dikkere lijnen en
 *  ronde uiteinden, want dunne haartjes lezen van een afstand als een
 *  spinnenweb in plaats van als sneeuw. In het midden een kleine
 *  zeshoek, zoals een echt kristal ook heeft. */
function Kristal({ maat }: { maat: number }) {
  return (
    <svg
      width={maat}
      height={maat}
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {[0, 60, 120].map((hoek) => (
        <g key={hoek} transform={`rotate(${hoek} 16 16)`}>
          {/* de arm, van rand tot rand */}
          <line x1="16" y1="2" x2="16" y2="30" />
          {/* twee paar zijtakken per uiteinde, naar buiten wijzend */}
          <path d="M16 7.5 11.6 3.1M16 7.5l4.4-4.4" />
          <path d="M16 13 12.8 9.8M16 13l3.2-3.2" />
          <path d="M16 24.5 11.6 28.9M16 24.5l4.4 4.4" />
          <path d="M16 19 12.8 22.2M16 19l3.2 3.2" />
        </g>
      ))}
      {/* het hart van het kristal */}
      <circle cx="16" cy="16" r="1.9" fill="currentColor" stroke="none" />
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
    setVlokken(maak(smal ? 6 : 12));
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
