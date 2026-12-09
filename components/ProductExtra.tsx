/* ==========================================================================
   Blokken onder het koopblok op de productpagina.

   Een productpagina met alleen foto, prijs en knop laat de bezoeker met
   zijn vragen zitten. Deze blokken nemen ze een voor een weg: wanneer is
   het er, wat als het niet past, van wie koop ik dit eigenlijk, en wat als
   ik het mis heb met de maat.
   ========================================================================== */

import Link from "next/link";
import SectieKop from "./SectieKop";
import { Stagger, StaggerItem } from "./Reveal";
import {
  Clock,
  Hanger,
  Lock,
  Package,
  Retour,
  Shield,
  Star as Ster,
  Support,
  Truck,
} from "./icons";

/* ------------------------------------------------------------- vertrouwen */

const RIJ = [
  { icoon: Truck, kop: "Morgen in huis", sub: "Voor 17:00 op werkdagen" },
  { icoon: Retour, kop: "14 dagen retour", sub: "Ongedragen met labels" },
  { icoon: Shield, kop: "Garantie", sub: "Bij fabricagefouten" },
  { icoon: Lock, kop: "Veilig betalen", sub: "iDEAL, via je eigen bank" },
];

/* ------------------------------------------------------------- voorraadregel */

/** Voorraadstatus.
 *
 *  Een restaantal verschijnt alleen als WooCommerce er zelf een meldt. Doet
 *  het dat niet, dan staat er enkel of het artikel leverbaar is. Een
 *  verzonnen "nog twee op voorraad" verkoopt misschien beter, maar het is
 *  niet waar, en dan klopt de rest van de pagina ook niet meer. */
export function Voorraad({ inStock, lowStock }: { inStock: boolean; lowStock: number | null }) {
  const bijna = inStock && typeof lowStock === "number" && lowStock > 0;

  return (
    <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13.5px]">
      <span className="flex items-center gap-2 font-medium">
        <span
          className={`h-2 w-2 rounded-full ${
            !inStock ? "bg-mute-2" : bijna ? "bg-amber-500" : "bg-trust"
          }`}
          aria-hidden
        />
        {!inStock
          ? "Tijdelijk uitverkocht"
          : bijna
            ? `Nog ${lowStock} op voorraad`
            : "Op voorraad"}
      </span>
      {inStock && (
        <span className="flex items-center gap-2 text-mute">
          <Clock className="h-[15px] w-[15px] stroke-current" />
          Voor 17:00 besteld, morgen in huis
        </span>
      )}
    </div>
  );
}

/* --------------------------------------------------------- trustpilotbalk
   Staat boven het merk en de titel, zodat het oordeel van anderen er al is
   voordat je naar de prijs kijkt. */

export function TrustpilotBalk({
  rating,
  customers,
}: {
  rating: number;
  customers: string;
}) {
  return (
    <a
      href="https://www.trustpilot.com/review/ryanfashionshop.com"
      target="_blank"
      rel="noreferrer noopener"
      /* Altijd op één regel, en niet breder dan nodig. Als flex liep de
         beige balk over de volle breedte door terwijl er maar een paar
         woorden in staan; met inline-flex en w-fit stopt hij waar de
         tekst stopt. Breekt er toch iets af op een smal scherm, dan kort
         de laatste zin af in plaats van naar de volgende regel te gaan. */
      className="inline-flex w-fit max-w-full min-w-0 flex-nowrap items-center gap-x-2 overflow-hidden whitespace-nowrap rounded-xl bg-surf-2 px-3 py-2 text-[12px] transition hover:bg-zand sm:gap-x-2.5 sm:px-3.5 sm:text-[12.5px]"
    >
      <span className="flex shrink-0 gap-[2px]">
        {[0, 1, 2, 3, 4].map((n) => (
          <span key={n} className="grid h-[15px] w-[15px] place-items-center bg-trust">
            <Ster className="h-[11px] w-[11px] fill-white" />
          </span>
        ))}
      </span>
      <span className="tnum shrink-0 font-semibold">
        {rating.toString().replace(".", ",")}/5
      </span>
      <span className="min-w-0 truncate text-mute">
        op Trustpilot · {customers} klanten
      </span>
    </a>
  );
}

/* ------------------------------------------------------------- uspslijst
   De vier dingen die een koper wil weten voordat hij afrekent, direct onder
   de knop. */

export function UspLijst({ usps }: { usps: { icoon: string; titel: string; tekst: string }[] }) {
  const set: Record<string, (p: { className?: string }) => React.ReactElement> = {
    truck: Truck,
    lock: Lock,
    retour: Retour,
    support: Support,
    doos: Package,
    clock: Clock,
  };

  return (
    <ul className="mt-6 grid grid-cols-2 gap-2.5">
      {usps.map((u) => {
        const Icoon = set[u.icoon] ?? Truck;
        return (
          <li
            key={u.titel}
            className="rounded-xl border border-line p-3.5 transition hover:border-bos/35"
          >
            <span className="mb-2.5 grid h-9 w-9 place-items-center rounded-full bg-bos/[0.07] text-bos">
              <Icoon className="h-[18px] w-[18px] stroke-current" />
            </span>
            <span className="block text-[13.5px] font-semibold leading-snug">{u.titel}</span>
            <span className="mt-1 block text-[12.5px] leading-relaxed text-mute">
              {u.tekst}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

/* -------------------------------------------------------- kwaliteitsblok
   Vier punten in een eigen sectie onder de beoordelingen. Breder dan de
   lijst in de koopkolom, dus hier mag er meer tekst bij. */

export function Kwaliteit({
  usps,
  eyebrow,
  kop,
}: {
  usps: { icoon: string; titel: string; tekst: string }[];
  eyebrow: string;
  kop: string;
}) {
  const set: Record<string, (p: { className?: string }) => React.ReactElement> = {
    truck: Truck,
    lock: Lock,
    retour: Retour,
    support: Support,
    doos: Package,
    clock: Clock,
    hanger: Hanger,
    ster: Ster,
  };

  return (
    <section className="wrap pt-16 sm:pt-24">
      <SectieKop eyebrow={eyebrow} kop={kop} className="mb-8" />
      <Stagger className="grid grid-cols-2 gap-3 lg:grid-cols-4" gap={0.08}>
        {usps.map((u) => {
          const Icoon = set[u.icoon] ?? Truck;
          return (
            <StaggerItem key={u.titel} className="rounded-2xl bg-surf-2 p-5">
              <span className="mb-4 grid h-11 w-11 place-items-center rounded-full bg-bos text-white">
                <Icoon className="h-[20px] w-[20px] stroke-current" />
              </span>
              <p className="display-500 text-[15px]">{u.titel}</p>
              <p className="mt-1.5 text-[13px] leading-relaxed text-mute">{u.tekst}</p>
            </StaggerItem>
          );
        })}
      </Stagger>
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
    a: "Binnen Nederland 9,99 euro, naar België en Duitsland 14,99 euro. Vanaf 250 euro is de verzending gratis naar Nederland en België. In je winkelwagen zie je hoeveel er nog bij moet voor die grens.",
  },
  {
    v: "Kan ik retourneren",
    a: "Je hebt 14 dagen bedenktijd. Het artikel moet ongedragen zijn en de labels moeten er nog aan zitten. Je krijgt dan een tegoedcode ter waarde van wat je hebt betaald, waarmee je zelf opnieuw bestelt. De retourkosten zijn voor eigen rekening.",
  },
  {
    v: "Hoe weet ik welke maat ik moet hebben",
    a: "Onze artikelen vallen op maat. Zit je tussen twee maten in, neem dan de grotere. Twijfel je, stuur dan je lengte en gewicht via WhatsApp, dan kijken we mee.",
  },
  {
    v: "Hoe kan ik betalen",
    a: "In de kassa zie je de betaalmethodes die onze winkel aanbiedt. Je rondt de betaling af bij je eigen bank; alles loopt over een beveiligde verbinding en wij zien je betaalgegevens nooit.",
  },
];

export function VragenKop() {
  return (
    <div className="mb-8">
      <p className="micro mb-3 text-mute">Klantenservice</p>
      <h2 className="display max-w-[20ch] text-[clamp(1.6rem,3.6vw,2.5rem)]">
        Veelgestelde vragen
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
