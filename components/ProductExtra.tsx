/* ==========================================================================
   Blokken onder het koopblok op de productpagina.

   Een productpagina met alleen foto, prijs en knop laat de bezoeker met
   zijn vragen zitten. Deze blokken nemen ze een voor een weg: wanneer is
   het er, wat als het niet past, van wie koop ik dit eigenlijk, en wat als
   ik het mis heb met de maat.
   ========================================================================== */

import Link from "next/link";
import { Clock, Lock, Package, Retour, Ruler, Shield, Support, Truck } from "./icons";

/* ------------------------------------------------------------- vertrouwen */

const RIJ = [
  { icoon: Truck, kop: "Morgen in huis", sub: "Voor 17:00 op werkdagen" },
  { icoon: Retour, kop: "14 dagen retour", sub: "Ongedragen met labels" },
  { icoon: Shield, kop: "Garantie", sub: "Bij fabricagefouten" },
  { icoon: Lock, kop: "Veilig betalen", sub: "iDEAL en Klarna" },
];

export function TrustRij() {
  return (
    <ul className="mt-7 grid grid-cols-2 gap-x-4 gap-y-5 border-y border-line py-6">
      {RIJ.map((r) => {
        const Icoon = r.icoon;
        return (
          <li key={r.kop} className="flex items-start gap-2.5">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-surf-2 text-bos">
              <Icoon className="h-[18px] w-[18px] stroke-current" />
            </span>
            <span className="min-w-0">
              <span className="block text-[13px] font-semibold leading-tight">{r.kop}</span>
              <span className="mt-0.5 block text-[12px] leading-tight text-mute">{r.sub}</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}

/* ------------------------------------------------------------- voorraadregel */

export function Voorraad({ inStock, maten }: { inStock: boolean; maten: number }) {
  return (
    <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px]">
      <span className="flex items-center gap-2">
        <span
          className={`grid h-7 w-7 place-items-center rounded-full ${
            inStock ? "bg-bos text-white" : "bg-surf-2 text-mute"
          }`}
        >
          <Package className="h-[15px] w-[15px] stroke-current" />
        </span>
        {inStock ? "Op voorraad in ons eigen depot" : "Tijdelijk uitverkocht"}
      </span>
      {inStock && (
        <span className="flex items-center gap-2 text-mute">
          <Clock className="h-[15px] w-[15px] stroke-current" />
          Vandaag verzonden
        </span>
      )}
      {maten > 0 && (
        <span className="flex items-center gap-2 text-mute">
          <Ruler className="h-[15px] w-[15px] stroke-current" />
          {maten} {maten === 1 ? "maat" : "maten"} leverbaar
        </span>
      )}
    </div>
  );
}

/* --------------------------------------------------------------- maathulp */

export function MaatHulp() {
  return (
    <section className="wrap pt-20 sm:pt-28">
      <div className="relative overflow-hidden rounded-[26px] bg-zand px-6 py-12 sm:px-12 sm:py-16">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-center lg:gap-16">
          <div>
            <span className="mb-5 grid h-12 w-12 place-items-center rounded-full bg-bos text-white">
              <Ruler className="h-[22px] w-[22px] stroke-current" />
            </span>
            <h2 className="display max-w-[24ch] text-[clamp(1.5rem,3.3vw,2.25rem)]">
              Niet zeker over je maat
            </h2>
            <p className="mt-4 max-w-[52ch] text-[15px] leading-relaxed text-mute">
              Stuur je lengte, je gewicht en de maat die je normaal draagt. We hebben het artikel
              hier liggen, dus we kunnen je precies vertellen hoe het valt. Meestal heb je binnen
              het uur antwoord.
            </p>
          </div>
          <div className="lg:justify-self-end">
            <a
              href="mailto:support@ryanfashionshop.com"
              className="inline-flex h-[56px] items-center gap-2.5 rounded-full bg-bos px-7 text-[15px] font-semibold text-white transition hover:bg-bos-2"
            >
              <Support className="h-[20px] w-[20px] stroke-current" />
              Stel je maatvraag
            </a>
            <p className="mt-3 text-[13px] text-mute">Elke dag van 9:00 tot 22:00</p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- over ons */

export function OverOns({
  foto,
  artikelen,
  merken,
  rating,
  customers,
}: {
  foto: string;
  artikelen: number;
  merken: number;
  rating: number;
  customers: string;
}) {
  return (
    <section className="wrap pt-20 sm:pt-28">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.05fr] lg:items-center lg:gap-16">
        <div className="order-2 lg:order-1">
          <p className="micro mb-4 text-mute">Over Ryanfashion</p>
          <h2 className="display max-w-[22ch] text-[clamp(1.6rem,3.6vw,2.5rem)]">
            Geen tussenhandel, geen wachttijd
          </h2>
          <p className="mt-5 max-w-[52ch] text-[15px] leading-relaxed text-mute">
            Alles wat je hier ziet ligt bij ons op voorraad. Geen dropshipping uit het buitenland
            en geen levertijd van zes weken. Je bestelt vandaag, wij pakken het vandaag in, en
            morgen staat de koerier bij je voor de deur.
          </p>
          <p className="mt-4 max-w-[52ch] text-[15px] leading-relaxed text-mute">
            Twijfel je over pasvorm of echtheid, dan krijg je een mens aan de lijn. Dat is het
            verschil met een webshop die alleen een formulier heeft.
          </p>

          <ul className="mt-9 grid grid-cols-3 gap-6 border-t border-line pt-7">
            {[
              { n: artikelen.toLocaleString("nl-NL"), l: "artikelen" },
              { n: String(merken), l: "merken" },
              { n: rating.toString().replace(".", ","), l: `van ${customers} klanten` },
            ].map((s) => (
              <li key={s.l}>
                <p className="display tnum text-[clamp(1.5rem,3.2vw,2.1rem)] text-bos">{s.n}</p>
                <p className="mt-1 text-[12px] leading-tight text-mute">{s.l}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="order-1 lg:order-2">
          <div className="shot dark aspect-[4/3] overflow-hidden rounded-[26px]" data-label="Ryanfashion">
            <img src={foto} alt="" loading="lazy" />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------- vragen */

export const VRAGEN = [
  {
    v: "Wanneer heb ik mijn pakket",
    a: "Bestel je op een werkdag voor 17:00, dan gaat het dezelfde dag de deur uit en heb je het de volgende werkdag in huis. Je krijgt een track en trace zodra het onderweg is.",
  },
  {
    v: "Wat kost verzending",
    a: "Binnen Nederland 4,95 euro. Vanaf 250 euro is het gratis. In je winkelwagen zie je hoeveel er nog bij moet voor de gratis grens.",
  },
  {
    v: "Kan ik ruilen of retourneren",
    a: "Je hebt 14 dagen bedenktijd. Het artikel moet ongedragen zijn en de labels moeten er nog aan zitten. Stuur een bericht via WhatsApp en we regelen het retourlabel.",
  },
  {
    v: "Hoe weet ik welke maat ik moet hebben",
    a: "Onze artikelen vallen op maat. Zit je tussen twee maten in, neem dan de grotere. Twijfel je, stuur dan je lengte en gewicht via WhatsApp, dan kijken we mee.",
  },
  {
    v: "Hoe kan ik betalen",
    a: "Met iDEAL, Bancontact, creditcard, PayPal of Klarna. Alle betalingen lopen over een beveiligde verbinding.",
  },
];

export function VragenKop() {
  return (
    <div className="mb-8">
      <p className="micro mb-3 text-mute">Veelgestelde vragen</p>
      <h2 className="display max-w-[20ch] text-[clamp(1.6rem,3.6vw,2.5rem)]">
        Nog iets onduidelijk
      </h2>
    </div>
  );
}

export function GeenAntwoord() {
  return (
    <p className="mt-7 text-[14px] text-mute">
      Staat je vraag er niet bij?{" "}
      <Link href="mailto:support@ryanfashionshop.com" className="font-semibold text-bos">
        <span className="ul-draw">Stuur een bericht</span>
      </Link>
      , je hebt meestal binnen het uur antwoord.
    </p>
  );
}
