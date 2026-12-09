"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Check, Clock, Retour, Support, Truck } from "@/components/icons";
import { useCart } from "@/lib/cart";

/* ==========================================================================
   De terugkeerpagina na het betalen.

   bunq stuurt de klant hier naartoe zodra hij in zijn bankapp klaar is.
   Op dat moment weet WooCommerce vaak nog niet dat er betaald is: de
   melding van de bank komt los van de klant binnen en kan een paar
   seconden later zijn. Daarom vragen we het hier elke drie seconden
   opnieuw, tot vijf minuten.

   Drie dingen die bewust zo zijn:

   - Er staat vanaf het eerste moment iets zinnigs op het scherm. Niemand
     kijkt naar een leeg vlak terwijl wij aan het wachten zijn, en het
     bestelnummer staat er meteen bij.

   - De bestelsleutel is de toegang tot deze bestelling. Hij gaat alleen
     naar wp.ryanfashionshop.com en nergens anders heen: niet in de
     titel, niet in een meta-tag, niet in een log en niet naar een
     statistiekendienst. Daarom vraagt de browser het ook zelf op in
     plaats van onze server; dan komt de sleutel niet eens langs ons.

   - Blijft het hangen, dan is dat geen foutmelding. Een betaling die nog
     verwerkt wordt is niet mislukt, en de klant mag gewoon weggaan: hij
     krijgt bericht per mail.
   ========================================================================== */

const TUSSENPOOS = 3000;
const MAX = 5 * 60 * 1000;

type Stand = {
  nummer: string;
  status: string;
  betaald: boolean;
  totaal: string | number | null;
  munt: string;
};

type Fase = "wachten" | "betaald" | "mislukt" | "duurt-lang" | "onvindbaar";

function bedrag(n: string | number, munt: string) {
  const v = Number(n);
  if (!Number.isFinite(v)) return "";
  const teken = munt === "EUR" || !munt ? "€" : munt;
  return `${teken} ${v.toFixed(2).replace(".", ",")}`;
}

export default function Bedankt({
  bestelling,
  sleutel,
}: {
  bestelling: string;
  sleutel: string;
}) {
  const [fase, setFase] = useState<Fase>("wachten");
  const [stand, setStand] = useState<Stand | null>(null);
  const [seconden, setSeconden] = useState(0);
  const gestopt = useRef(false);
  const { leeg } = useCart();

  useEffect(() => {
    gestopt.current = false;
    const begin = Date.now();

    const tel = setInterval(() => setSeconden(Math.round((Date.now() - begin) / 1000)), 1000);

    async function kijk(): Promise<void> {
      if (gestopt.current) return;
      try {
        /* Via ons eigen adres. Rechtstreeks naar WordPress gaat mis: de
           CDN die ervoor staat bewaart het antwoord zonder CORS-kop en
           varieert niet op Origin, dus de browser weigert het de ene keer
           wel en de andere keer niet. Nagemeten op de live site. */
        const res = await fetch(
          `/api/bestelstand?bestelling=${encodeURIComponent(bestelling)}&sleutel=${encodeURIComponent(sleutel)}`,
          { headers: { accept: "application/json" }, cache: "no-store" }
        );

        if (res.status === 404 || res.status === 400) {
          gestopt.current = true;
          setFase("onvindbaar");
          return;
        }
        if (res.ok) {
          const d = (await res.json()) as Stand;
          setStand(d);
          if (d.betaald) {
            gestopt.current = true;
            setFase("betaald");
            /* De wagen hier leeggooien en niet eerder. Zolang er niet
               betaald is moet hij blijven staan: wie halverwege afbreekt
               of op annuleren drukt, komt terug op de winkel en wil zijn
               spullen er nog in vinden. */
            leeg();
            return;
          }
          if (d.status === "failed" || d.status === "cancelled") {
            gestopt.current = true;
            setFase("mislukt");
            return;
          }
        }
      } catch {
        /* Een hapering is geen antwoord. We proberen het gewoon zo weer,
           want de klant heeft wel degelijk betaald. */
      }

      if (Date.now() - begin > MAX) {
        gestopt.current = true;
        setFase("duurt-lang");
        return;
      }
      setTimeout(kijk, TUSSENPOOS);
    }

    kijk();
    return () => {
      gestopt.current = true;
      clearInterval(tel);
    };
  }, [bestelling, sleutel]);

  const nummer = stand?.nummer || bestelling;
  const totaal = stand?.totaal != null ? bedrag(stand.totaal, stand.munt) : "";

  /* -------------------------------------------------------- onvindbaar */
  if (fase === "onvindbaar") {
    return (
      <Kader
        icoon="klok"
        kop="We kunnen deze bestelling niet terugvinden"
        tekst="Dat kan kloppen als de link niet helemaal is meegekomen. Je bevestiging staat ook in je mail. Kom je er niet uit, stuur ons dan een bericht."
      />
    );
  }

  /* ------------------------------------------------------------ mislukt */
  if (fase === "mislukt") {
    return (
      <Kader
        icoon="klok"
        kop="De betaling is niet afgerond"
        tekst="Er is niets van je rekening afgeschreven. Je kunt het zo opnieuw proberen; je winkelwagen staat er nog."
        knop={{ naar: "/afrekenen", label: "Opnieuw proberen" }}
        nummer={nummer}
      />
    );
  }

  /* -------------------------------------------------------- duurt lang */
  if (fase === "duurt-lang") {
    return (
      <Kader
        icoon="klok"
        kop="Je betaling wordt nog verwerkt"
        tekst="Dat duurt soms even bij de bank. Je hoeft hier niet te blijven wachten: zodra het rond is krijg je een bevestiging per mail. Is er iets misgegaan, dan hoor je dat ook."
        nummer={nummer}
        totaal={totaal}
      />
    );
  }

  /* ------------------------------------------------------------ betaald */
  if (fase === "betaald") {
    return (
      <div className="wrap py-10 sm:py-14">
        <div className="grid gap-8 lg:grid-cols-[1fr_340px] lg:gap-12">
          <div className="min-w-0">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-bos">
              <Check className="h-7 w-7 stroke-white" />
            </span>
            <h1 className="display mt-5 text-[clamp(1.8rem,5.5vw,2.8rem)] leading-[0.95]">
              Je betaling is binnen
            </h1>
            <p className="mt-3 max-w-[52ch] text-[15px] leading-relaxed text-mute">
              Bedankt. We maken je bestelling klaar en je krijgt bericht zodra het pakket
              onderweg is.
            </p>

            <h2 className="mt-9 text-[15px] font-bold tracking-tight">Wat er nu gebeurt</h2>
            <ul className="mt-3 space-y-3 text-[14px] leading-relaxed text-mute">
              <li className="flex gap-3">
                <Support className="mt-0.5 h-5 w-5 shrink-0 stroke-bos" />
                <span>
                  Je krijgt meteen een bevestiging per mail. Die is tegelijk je factuur.
                </span>
              </li>
              <li className="flex gap-3">
                <Truck className="mt-0.5 h-5 w-5 shrink-0 stroke-bos" />
                <span>
                  Bestel je op een werkdag vóór 17:00 uur, dan gaat je pakket dezelfde dag nog
                  weg. Zodra het is aangemeld krijg je je track &amp; trace.
                </span>
              </li>
              <li className="flex gap-3">
                <Retour className="mt-0.5 h-5 w-5 shrink-0 stroke-bos" />
                <span>
                  Zit het niet goed, dan kun je binnen 14 dagen retour aanmelden voor een tegoedcode.
                  Hoe dat werkt staat op{" "}
                  <Link href="/retourneren" className="font-medium text-ink underline">
                    Retourneren
                  </Link>
                  .
                </span>
              </li>
            </ul>

            <div className="mt-8 flex flex-wrap gap-2.5">
              <Link
                href="/collectie"
                className="knop inline-flex h-12 items-center rounded-xl bg-bos px-6 text-[14px] font-bold text-white transition hover:bg-bos-2"
              >
                Verder shoppen
              </Link>
              <Link
                href="/contact"
                className="knop inline-flex h-12 items-center rounded-xl border border-line px-6 text-[14px] font-bold transition hover:border-bos"
              >
                Vraag over je bestelling
              </Link>
            </div>
          </div>

          <aside className="lg:sticky lg:top-6 lg:self-start">
            <div className="rounded-2xl border border-line p-5">
              <h2 className="text-[14px] font-bold tracking-tight">Je bestelling</h2>
              <dl className="mt-3.5 space-y-2.5 text-[13px]">
                <div className="flex justify-between">
                  <dt className="text-mute">Bestelnummer</dt>
                  <dd className="tnum font-semibold">#{nummer}</dd>
                </div>
                {totaal && (
                  <div className="flex justify-between border-t border-line pt-2.5 text-[16px] font-bold">
                    <dt>Betaald</dt>
                    <dd className="tnum">{totaal}</dd>
                  </div>
                )}
              </dl>
              <p className="mt-3 text-[12px] leading-relaxed text-mute">
                Bewaar je bestelnummer. Daarmee kunnen wij je het snelst helpen.
              </p>
            </div>
          </aside>
        </div>
      </div>
    );
  }

  /* ------------------------------------------------------------ wachten */
  return (
    <div className="wrap py-14 sm:py-20">
      <span className="grid h-14 w-14 place-items-center rounded-full bg-surf-2">
        <span
          aria-hidden
          className="h-6 w-6 animate-spin rounded-full border-2 border-line border-t-bos"
        />
      </span>
      <h1 className="display mt-5 text-[clamp(1.8rem,5.5vw,2.8rem)] leading-[0.95]">
        We ronden je bestelling af
      </h1>
      <p className="mt-3 max-w-[52ch] text-[15px] leading-relaxed text-mute">
        Je bestelling staat klaar onder nummer <strong className="tnum text-ink">#{nummer}</strong>
        . We wachten nog even op de bevestiging van je bank; dat duurt meestal een paar seconden.
      </p>
      <p className="mt-2 text-[13px] text-mute-2">
        Laat dit scherm openstaan. {seconden > 20 && "Het duurt iets langer dan gewoonlijk."}
      </p>

      <ul className="mt-8 max-w-[46ch] space-y-2.5 text-[13.5px] text-mute">
        <li className="flex items-center gap-2.5">
          <Check className="h-4 w-4 shrink-0 stroke-bos" />
          Je bestelling is aangemaakt
        </li>
        <li className="flex items-center gap-2.5">
          <Clock className="h-4 w-4 shrink-0 stroke-mute-2" />
          We wachten op de bevestiging van je bank
        </li>
        <li className="flex items-center gap-2.5 text-mute-2">
          <Truck className="h-4 w-4 shrink-0 stroke-mute-2" />
          Daarna maken we je pakket klaar
        </li>
      </ul>
    </div>
  );
}

/* Eén vorm voor de drie uitkomsten die geen bevestiging zijn. */
function Kader({
  kop,
  tekst,
  nummer,
  totaal,
  knop,
}: {
  icoon: "klok";
  kop: string;
  tekst: string;
  nummer?: string;
  totaal?: string;
  knop?: { naar: string; label: string };
}) {
  return (
    <div className="wrap py-14 sm:py-20">
      <span className="grid h-14 w-14 place-items-center rounded-full bg-surf-2">
        <Clock className="h-7 w-7 stroke-bos" />
      </span>
      <h1 className="display mt-5 max-w-[20ch] text-[clamp(1.8rem,5.5vw,2.8rem)] leading-[0.95]">
        {kop}
      </h1>
      <p className="mt-3 max-w-[54ch] text-[15px] leading-relaxed text-mute">{tekst}</p>

      {nummer && (
        <dl className="mt-7 flex flex-wrap gap-x-10 gap-y-3 border-t border-line pt-6 text-[14px]">
          <div>
            <dt className="text-[12px] text-mute">Bestelnummer</dt>
            <dd className="tnum font-semibold">#{nummer}</dd>
          </div>
          {totaal && (
            <div>
              <dt className="text-[12px] text-mute">Bedrag</dt>
              <dd className="tnum font-semibold">{totaal}</dd>
            </div>
          )}
        </dl>
      )}

      <div className="mt-8 flex flex-wrap gap-2.5">
        {knop && (
          <Link
            href={knop.naar}
            className="knop inline-flex h-12 items-center rounded-xl bg-bos px-6 text-[14px] font-bold text-white transition hover:bg-bos-2"
          >
            {knop.label}
          </Link>
        )}
        <Link
          href="/collectie"
          className={`knop inline-flex h-12 items-center rounded-xl px-6 text-[14px] font-bold transition ${
            knop ? "border border-line hover:border-bos" : "bg-bos text-white hover:bg-bos-2"
          }`}
        >
          Naar de winkel
        </Link>
        <Link
          href="/contact"
          className="knop inline-flex h-12 items-center rounded-xl border border-line px-6 text-[14px] font-bold transition hover:border-bos"
        >
          Contact
        </Link>
      </div>
    </div>
  );
}
