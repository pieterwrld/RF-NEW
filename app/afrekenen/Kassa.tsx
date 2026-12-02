"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { useCart } from "@/lib/cart";
import { euro } from "@/lib/format";
import type { Adres, WagenStand } from "@/lib/kassa";
import { berekenMet, kiesVerzendoptie, plaatsBestelling, startKassa } from "./acties";
import { Check, Lock, Retour, Shield } from "@/components/icons";

/* ==========================================================================
   Afrekenen, op onze eigen pagina.

   De bezoeker bleef eerst halverwege steken in de oude winkel: ander
   thema, andere header, andere footer. Dat is precies het moment waarop
   je iemand niet kwijt wil raken.

   Wat hier gebeurt is dus alleen de buitenkant. De bestelling zelf wordt
   door WooCommerce aangemaakt en de betaling loopt via dezelfde iDEAL als
   altijd, dus de bevestigingsmail, MyParcel en Klaviyo veranderen niet.

   Twee dingen die bewust zo zijn:

   - De bedragen komen uit WooCommerce, niet uit onze eigen optelsom. Wat
     hier staat is wat er wordt afgeschreven.

   - De verzendkosten verschijnen pas als het adres bekend is, want die
     hangen eraan. Tot die tijd staat er niet alvast een bedrag dat
     straks anders blijkt.
   ========================================================================== */

const LEEG: Adres = {
  first_name: "",
  last_name: "",
  address_1: "",
  address_2: "",
  postcode: "",
  city: "",
  country: "NL",
  email: "",
  phone: "",
};

const LANDEN = [
  { code: "NL", naam: "Nederland" },
  { code: "BE", naam: "België" },
  { code: "DE", naam: "Duitsland" },
];

function Veld({
  label,
  naam,
  waarde,
  zet,
  type = "text",
  autoComplete,
  breed,
  verplicht = true,
  fout,
}: {
  label: string;
  naam: keyof Adres;
  waarde: string;
  zet: (n: keyof Adres, v: string) => void;
  type?: string;
  autoComplete?: string;
  breed?: boolean;
  verplicht?: boolean;
  fout?: string;
}) {
  return (
    <label className={`block ${breed ? "sm:col-span-2" : ""}`}>
      <span className="mb-1.5 block text-[12px] font-medium text-mute">
        {label}
        {!verplicht && <span className="text-mute-2"> (optioneel)</span>}
      </span>
      <input
        type={type}
        value={waarde}
        onChange={(e) => zet(naam, e.target.value)}
        autoComplete={autoComplete}
        aria-invalid={fout ? true : undefined}
        className={`h-[46px] w-full rounded-lg border bg-white px-3.5 text-[14px] outline-none transition placeholder:text-mute-2 focus:border-bos ${
          fout ? "border-bos" : "border-line"
        }`}
      />
      {fout && <span className="mt-1 block text-[12px] font-medium">{fout}</span>}
    </label>
  );
}

export default function Kassa() {
  const { lines, count } = useCart();
  const [stand, setStand] = useState<WagenStand | null>(null);
  const [adres, setAdres] = useState<Adres>(LEEG);
  const [opmerking, setOpmerking] = useState("");
  const [fout, setFout] = useState<string | null>(null);
  const [velden, setVelden] = useState<Partial<Record<keyof Adres, string>>>({});
  const [bezig, start] = useTransition();
  const [afrekenen, setAfrekenen] = useState(false);
  const berekend = useRef("");

  /* De wagen van de browser overzetten naar die van WooCommerce, zodra we
     weten wat erin zit. */
  useEffect(() => {
    if (!lines.length) {
      setStand(null);
      return;
    }
    const regels = lines.map((l) => ({
      productId: l.id,
      variatieId: l.variatieId,
      aantal: l.qty,
    }));
    start(async () => {
      const r = await startKassa(regels);
      if (r.ok) setStand(r.stand);
      else setFout(r.fout);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lines.length, count]);

  /* Zodra het adres compleet genoeg is om verzendkosten op te rekenen,
     die opvragen. Niet bij elke toetsaanslag: pas als postcode, plaats en
     land er staan, en niet twee keer voor hetzelfde adres. */
  useEffect(() => {
    if (!stand) return;
    const sleutel = `${adres.country}|${adres.postcode}|${adres.city}`;
    if (!adres.postcode.trim() || !adres.city.trim()) return;
    if (berekend.current === sleutel) return;
    berekend.current = sleutel;
    const t = setTimeout(() => {
      start(async () => {
        const r = await berekenMet(adres);
        if (r.ok) setStand(r.stand);
        else {
          /* Opnieuw laten proberen: anders blijft een mislukte berekening
             stil hangen en ziet de bezoeker oude verzendkosten. */
          berekend.current = "";
          setFout(r.fout);
        }
      });
    }, 600);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adres.postcode, adres.city, adres.country, stand !== null]);

  function zet(n: keyof Adres, v: string) {
    setAdres((a) => ({ ...a, [n]: v }));
    setVelden((f) => ({ ...f, [n]: undefined }));
    setFout(null);
  }

  function controleer(): boolean {
    const f: Partial<Record<keyof Adres, string>> = {};
    if (adres.first_name.trim().length < 2) f.first_name = "Vul je voornaam in.";
    if (adres.last_name.trim().length < 2) f.last_name = "Vul je achternaam in.";
    if (adres.address_1.trim().length < 4) f.address_1 = "Vul straat en huisnummer in.";
    if (adres.postcode.trim().length < 4) f.postcode = "Vul je postcode in.";
    if (adres.city.trim().length < 2) f.city = "Vul je woonplaats in.";
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(adres.email)) f.email = "Vul een geldig e-mailadres in.";
    if (adres.phone.replace(/\D/g, "").length < 8) f.phone = "Vul je telefoonnummer in.";
    setVelden(f);
    return Object.keys(f).length === 0;
  }

  function betaal() {
    if (!controleer()) return;
    setFout(null);
    setAfrekenen(true);
    start(async () => {
      const r = await plaatsBestelling(adres, opmerking);
      if (r.ok) {
        window.location.href = r.betaalUrl;
      } else {
        setFout(r.fout);
        setAfrekenen(false);
      }
    });
  }

  if (!lines.length) {
    return (
      <div className="wrap py-20 text-center">
        <h1 className="display text-[clamp(1.8rem,5vw,2.6rem)]">Je winkelwagen is leeg</h1>
        <p className="mt-3 text-[14px] text-mute">Leg eerst iets in je wagen om af te rekenen.</p>
        <Link
          href="/collectie"
          className="mt-7 inline-flex h-[52px] items-center rounded-xl bg-bos px-7 text-[15px] font-semibold text-white transition hover:bg-bos-2"
        >
          Naar de collectie
        </Link>
      </div>
    );
  }

  const heeftAdres = Boolean(adres.postcode.trim() && adres.city.trim());

  return (
    <div className="wrap py-8 pb-[calc(84px+env(safe-area-inset-bottom))] sm:py-12 lg:pb-12">
      <h1 className="display text-[clamp(1.7rem,5vw,2.4rem)]">Afrekenen</h1>

      <div className="mt-7 grid gap-8 lg:grid-cols-[1fr_380px] lg:gap-12">
        {/* ------------------------------------------------- gegevens */}
        <div>
          <h2 className="text-[15px] font-bold tracking-tight">Waar mogen we het heen sturen?</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Veld label="Voornaam" naam="first_name" waarde={adres.first_name} zet={zet} autoComplete="given-name" fout={velden.first_name} />
            <Veld label="Achternaam" naam="last_name" waarde={adres.last_name} zet={zet} autoComplete="family-name" fout={velden.last_name} />
            <Veld label="Straat en huisnummer" naam="address_1" waarde={adres.address_1} zet={zet} autoComplete="street-address" breed fout={velden.address_1} />
            <Veld label="Toevoeging" naam="address_2" waarde={adres.address_2} zet={zet} autoComplete="address-line2" verplicht={false} breed />
            <Veld label="Postcode" naam="postcode" waarde={adres.postcode} zet={zet} autoComplete="postal-code" fout={velden.postcode} />
            <Veld label="Woonplaats" naam="city" waarde={adres.city} zet={zet} autoComplete="address-level2" fout={velden.city} />
            <label className="block">
              <span className="mb-1.5 block text-[12px] font-medium text-mute">Land</span>
              <select
                value={adres.country}
                onChange={(e) => zet("country", e.target.value)}
                className="h-[46px] w-full rounded-lg border border-line bg-white px-3 text-[14px] outline-none transition focus:border-bos"
              >
                {LANDEN.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.naam}
                  </option>
                ))}
              </select>
            </label>
            <Veld label="Telefoonnummer" naam="phone" waarde={adres.phone} zet={zet} type="tel" autoComplete="tel" fout={velden.phone} />
            <Veld label="E-mailadres" naam="email" waarde={adres.email} zet={zet} type="email" autoComplete="email" breed fout={velden.email} />
          </div>

          {/* ------------------------------------------------ verzending */}
          <h2 className="mt-8 text-[15px] font-bold tracking-tight">Verzending</h2>
          {!heeftAdres ? (
            <p className="mt-2 text-[13px] text-mute">
              Vul je postcode en woonplaats in, dan laten we zien wat de verzending kost.
            </p>
          ) : stand?.verzendopties.length ? (
            <div className="mt-3 space-y-2">
              {stand.verzendopties.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() =>
                    start(async () => {
                      const r = await kiesVerzendoptie(o.id);
                      if (r.ok) setStand(r.stand);
                      else setFout(r.fout);
                    })
                  }
                  className={`flex w-full items-center justify-between rounded-lg border px-4 py-3 text-left text-[14px] transition ${
                    o.gekozen ? "border-bos bg-surf-2" : "border-line hover:border-bos"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span
                      className={`grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full border ${
                        o.gekozen ? "border-bos bg-bos" : "border-line"
                      }`}
                    >
                      {o.gekozen && <Check className="h-3 w-3 stroke-white" />}
                    </span>
                    {o.naam}
                  </span>
                  <span className="tnum font-semibold">{o.prijs ? euro(o.prijs) : "Gratis"}</span>
                </button>
              ))}
            </div>
          ) : (
            <p className="mt-2 text-[13px] text-mute">Verzendkosten ophalen…</p>
          )}
          <label className="mt-8 block">
            <span className="mb-1.5 block text-[12px] font-medium text-mute">
              Opmerking bij je bestelling <span className="text-mute-2">(optioneel)</span>
            </span>
            <textarea
              value={opmerking}
              onChange={(e) => setOpmerking(e.target.value)}
              rows={3}
              className="w-full rounded-lg border border-line bg-white px-3.5 py-2.5 text-[14px] outline-none transition focus:border-bos"
            />
          </label>

        </div>

        {/* -------------------------------------------------- overzicht */}
        <aside className="lg:sticky lg:top-[calc(var(--vast-h)+1.5rem)] lg:self-start">
          <div className="rounded-2xl border border-line p-5">
            <h2 className="text-[15px] font-bold tracking-tight">Je bestelling</h2>

            <ul className="mt-4 space-y-3">
              {(stand?.regels ?? []).map((r, i) => (
                <li key={i} className="flex items-center gap-3 text-[13px]">
                  {r.foto ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={r.foto}
                      alt=""
                      aria-hidden
                      className="h-16 w-[52px] shrink-0 rounded-md bg-surf-2 object-cover"
                    />
                  ) : (
                    <span className="h-16 w-[52px] shrink-0 rounded-md bg-surf-2" />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block leading-snug">{r.naam}</span>
                    <span className="text-mute">
                      {r.maat && `${r.maat.toUpperCase()} · `}
                      {r.aantal}×
                    </span>
                  </span>
                  <span className="tnum shrink-0 font-semibold">{euro(r.prijs)}</span>
                </li>
              ))}
              {!stand && <li className="text-[13px] text-mute">Bezig met ophalen…</li>}
            </ul>

            {stand && (
              <dl className="mt-5 space-y-1.5 border-t border-line pt-4 text-[13px]">
                <div className="flex justify-between">
                  <dt className="text-mute">Artikelen</dt>
                  <dd className="tnum">{euro(stand.subtotaal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-mute">Verzending</dt>
                  <dd className="tnum">{stand.verzending ? euro(stand.verzending) : "Gratis"}</dd>
                </div>
                <div className="mt-2 flex justify-between border-t border-line pt-3 text-[16px] font-bold">
                  <dt>Totaal</dt>
                  <dd className="tnum">{euro(stand.totaal)}</dd>
                </div>
                {stand.btw > 0 && (
                  <p className="pt-1 text-[12px] text-mute">Inclusief {euro(stand.btw)} btw</p>
                )}
                {!heeftAdres && (
                  <p className="text-[12px] text-mute">
                    Verzending staat op Nederland; vul je adres in voor het definitieve bedrag.
                  </p>
                )}
              </dl>
            )}

            {stand?.fouten.length ? (
              <ul className="mt-4 space-y-1 text-[13px] font-medium">
                {stand.fouten.map((f, i) => (
                  <li key={i}>{f}</li>
                ))}
              </ul>
            ) : null}

            {fout && <p className="mt-4 text-[13px] font-medium">{fout}</p>}

            <button
              type="button"
              onClick={betaal}
              disabled={bezig || afrekenen || !stand}
              className="mt-5 grid h-[54px] w-full place-items-center rounded-xl bg-bos text-[15px] font-semibold text-white transition hover:bg-bos-2 disabled:bg-line disabled:text-mute"
            >
              {afrekenen ? "Je gaat naar iDEAL…" : "Betalen met iDEAL"}
            </button>

            <p className="mt-3 text-center text-[12px] text-mute">
              Je rondt de betaling af bij je eigen bank.
            </p>

            <ul className="mt-4 grid grid-cols-3 gap-2 text-[11px] text-mute">
              <li className="flex items-center gap-1.5">
                <Retour className="h-4 w-4 shrink-0 stroke-bos" />
                14 dagen retour
              </li>
              <li className="flex items-center gap-1.5">
                <Shield className="h-4 w-4 shrink-0 stroke-bos" />
                Garantie
              </li>
              <li className="flex items-center gap-1.5">
                <Lock className="h-4 w-4 shrink-0 stroke-bos" />
                Veilig betalen
              </li>
            </ul>
          </div>
        </aside>
      </div>

      {/* Op een telefoon staat de knop onderaan een lang formulier. Die
          balk houdt het bedrag en het knopje in beeld, zodat niemand hoeft
          te zoeken waar hij nou moet drukken. */}
      {stand && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 px-[var(--gut)] pb-[max(10px,env(safe-area-inset-bottom))] pt-2.5 backdrop-blur-md lg:hidden">
          <div className="flex items-center gap-3">
            <span className="min-w-0">
              <span className="block text-[11px] text-mute">Totaal</span>
              <span className="tnum block text-[17px] font-bold leading-tight">
                {euro(stand.totaal)}
              </span>
            </span>
            <button
              type="button"
              onClick={betaal}
              disabled={bezig || afrekenen}
              className="grid h-[48px] flex-1 place-items-center rounded-xl bg-bos text-[15px] font-semibold text-white transition disabled:bg-line disabled:text-mute"
            >
              {afrekenen ? "Je gaat naar iDEAL…" : "Betalen met iDEAL"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
