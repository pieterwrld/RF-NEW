import Link from "next/link";
import { haalOrder } from "@/lib/woo-beheer";
import { leesbaar } from "@/lib/tekst";
import { Check, Clock, Retour, Support, Truck } from "@/components/icons";

export const metadata = {
  title: "Bedankt voor je bestelling",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/* ==========================================================================
   De bedankpagina.

   Na het betalen stuurde de betaalprovider de klant terug naar de
   bedankpagina van WooCommerce: het oude thema, een andere kop, een
   andere voet. Precies hetzelfde probleem als met de kassa, en op een
   nog ongelukkiger moment, want dit is het laatste wat iemand van je
   winkel ziet.

   Deze pagina haalt de bestelling op bij WooCommerce en laat hem in onze
   eigen vormgeving zien. Hij rekent niets uit en verandert niets: wat
   hier staat is wat er in de bestelling staat.

   Beveiliging: alleen het bestelnummer is niet genoeg. De sleutel die
   WooCommerce bij elke bestelling bewaart moet kloppen, anders zou je
   met een nummer de bestelling van een ander kunnen openen. Dat is
   dezelfde controle die WooCommerce zelf doet.
   ========================================================================== */

const euro = (n: string | number) =>
  "€ " + Number(n).toFixed(2).replace(".", ",");

const STATUS: Record<string, { kop: string; tekst: string; goed: boolean }> = {
  processing: {
    kop: "Je betaling is binnen",
    tekst: "We maken je bestelling klaar. Je krijgt bericht zodra het pakket onderweg is.",
    goed: true,
  },
  completed: {
    kop: "Je bestelling is verzonden",
    tekst: "Je hebt de track & trace per mail gekregen; daarmee volg je het pakket.",
    goed: true,
  },
  "on-hold": {
    kop: "We wachten nog op je betaling",
    tekst: "Zodra die binnen is gaat je bestelling de deur uit. Je krijgt er bericht van.",
    goed: false,
  },
  pending: {
    kop: "We wachten nog op je betaling",
    tekst: "Is er onderweg iets misgegaan, neem dan contact op met je bestelnummer erbij.",
    goed: false,
  },
  failed: {
    kop: "De betaling is niet gelukt",
    tekst: "Er is nog niets afgeschreven. Probeer het opnieuw of mail ons even.",
    goed: false,
  },
  cancelled: {
    kop: "Deze bestelling is geannuleerd",
    tekst: "Er is niets afgeschreven. Mail ons als dit niet klopt.",
    goed: false,
  },
};

export default async function Bedankt({
  searchParams,
}: {
  searchParams: Promise<{ order?: string; key?: string }>;
}) {
  const sp = await searchParams;
  const id = Number(sp.order);
  const sleutel = (sp.key ?? "").trim();

  const res = Number.isFinite(id) && id > 0 && sleutel ? await haalOrder(id) : null;
  const order = res?.ok && res.data.order_key === sleutel ? res.data : null;

  if (!order) {
    return (
      <div className="wrap py-20 text-center">
        <h1 className="display text-[clamp(1.8rem,5vw,2.6rem)]">Bestelling niet gevonden</h1>
        <p className="mx-auto mt-3 max-w-[48ch] text-[14px] leading-relaxed text-mute">
          We kunnen deze bestelling niet terugvinden. Dat kan kloppen als de link onvolledig is
          overgenomen. Je bevestiging staat ook in je mail; kom je er niet uit, stuur ons dan een
          bericht met je bestelnummer.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-2.5">
          <Link
            href="/collectie"
            className="inline-flex h-12 items-center rounded-xl bg-bos px-6 text-[14px] font-semibold text-white"
          >
            Naar de collectie
          </Link>
          <Link
            href="/contact"
            className="inline-flex h-12 items-center rounded-xl border border-line px-6 text-[14px] font-semibold"
          >
            Contact
          </Link>
        </div>
      </div>
    );
  }

  const st = STATUS[order.status] ?? {
    kop: "Bedankt voor je bestelling",
    tekst: "We houden je op de hoogte per mail.",
    goed: true,
  };

  return (
    <div className="wrap py-10 sm:py-14">
      <div className="grid gap-8 lg:grid-cols-[1fr_380px] lg:gap-12">
        <div className="min-w-0">
          <span
            className={`grid h-14 w-14 place-items-center rounded-full ${
              st.goed ? "bg-bos" : "bg-surf-2"
            }`}
          >
            {st.goed ? (
              <Check className="h-7 w-7 stroke-white" />
            ) : (
              <Clock className="h-7 w-7 stroke-bos" />
            )}
          </span>

          <h1 className="display mt-5 text-[clamp(1.8rem,5.5vw,2.8rem)] leading-[0.95]">
            {st.kop}
          </h1>
          <p className="mt-3 max-w-[52ch] text-[15px] leading-relaxed text-mute">{st.tekst}</p>

          <dl className="mt-7 grid max-w-[460px] grid-cols-2 gap-x-6 gap-y-3 border-t border-line pt-6 text-[14px]">
            <div>
              <dt className="text-[12px] text-mute">Bestelnummer</dt>
              <dd className="tnum font-semibold">#{order.number}</dd>
            </div>
            <div>
              <dt className="text-[12px] text-mute">Betaald met</dt>
              <dd className="font-semibold">
                {leesbaar(order.payment_method_title || order.payment_method || "—")}
              </dd>
            </div>
            <div>
              <dt className="text-[12px] text-mute">Bevestiging naar</dt>
              <dd className="truncate font-semibold">{order.billing.email}</dd>
            </div>
            <div>
              <dt className="text-[12px] text-mute">Totaal</dt>
              <dd className="tnum font-semibold">{euro(order.total)}</dd>
            </div>
          </dl>

          <h2 className="mt-9 text-[15px] font-bold tracking-tight">Wat er nu gebeurt</h2>
          <ul className="mt-3 space-y-3 text-[14px] leading-relaxed text-mute">
            <li className="flex gap-3">
              <Support className="mt-0.5 h-5 w-5 shrink-0 stroke-bos" />
              <span>
                Je krijgt meteen een bevestiging per mail, met een overzicht van je bestelling.
                Die mail is tegelijk je factuur.
              </span>
            </li>
            <li className="flex gap-3">
              <Truck className="mt-0.5 h-5 w-5 shrink-0 stroke-bos" />
              <span>
                Bestel je op een werkdag vóór 17:00 uur, dan gaat je pakket dezelfde dag nog weg.
                Zodra het is aangemeld krijg je je track &amp; trace.
              </span>
            </li>
            <li className="flex gap-3">
              <Retour className="mt-0.5 h-5 w-5 shrink-0 stroke-bos" />
              <span>
                Zit het niet goed, dan kun je binnen 14 dagen ruilen of een tegoedbon krijgen. Hoe
                dat werkt staat op{" "}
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
              className="inline-flex h-12 items-center rounded-xl bg-bos px-6 text-[14px] font-semibold text-white transition hover:bg-bos-2"
            >
              Verder shoppen
            </Link>
            <Link
              href="/contact"
              className="inline-flex h-12 items-center rounded-xl border border-line px-6 text-[14px] font-semibold transition hover:border-bos"
            >
              Vraag over je bestelling
            </Link>
          </div>
        </div>

        {/* -------------------------------------------------- overzicht */}
        <aside className="lg:sticky lg:top-6 lg:self-start">
          <div className="rounded-2xl border border-line p-5">
            <h2 className="text-[14px] font-bold tracking-tight">Je bestelling</h2>
            <ul className="mt-3.5 space-y-2.5 text-[13px]">
              {order.line_items.map((r, i) => (
                <li key={i} className="flex items-start justify-between gap-3">
                  <span className="min-w-0">
                    <span className="block leading-snug">{leesbaar(r.name)}</span>
                    <span className="text-mute">{r.quantity}×</span>
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-baseline justify-between border-t border-line pt-3.5 text-[16px] font-bold">
              <span>Totaal</span>
              <span className="tnum">{euro(order.total)}</span>
            </div>
            <p className="mt-2 text-[12px] leading-relaxed text-mute">
              Bewaar je bestelnummer #{order.number}. Daarmee kunnen wij je het snelst helpen.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
