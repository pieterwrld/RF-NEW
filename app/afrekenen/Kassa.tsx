"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { useCart } from "@/lib/cart";
import { euro } from "@/lib/format";
import type { Adres, WagenStand } from "@/lib/kassa";
import {
  berekenMet,
  kiesVerzendoptie,
  plaatsBestelling,
  probeerCode,
  startKassa,
  verwijderCode,
} from "./acties";
import { Check, Clock, Lock, Retour, Shield } from "@/components/icons";

/* ==========================================================================
   Afrekenen, op onze eigen pagina.

   De bezoeker bleef eerst halverwege steken in de oude winkel: ander
   thema, andere header, andere footer. Dat is precies het moment waarop
   je iemand niet kwijt wil raken.

   Wat hier gebeurt is dus alleen de buitenkant. De bestelling zelf wordt
   door WooCommerce aangemaakt en de betaling loopt via dezelfde provider
   als altijd, dus de bevestigingsmail, MyParcel en Klaviyo veranderen
   niet.

   Drie dingen die bewust zo zijn:

   - De bedragen komen uit WooCommerce, niet uit onze eigen optelsom. Wat
     hier staat is wat er wordt afgeschreven.

   - Postcode en huisnummer vullen de straat en de woonplaats in. Twee
     velden minder, en een straatnaam uit het adressenregister bevat geen
     typefouten. Dat laatste merk je pas als er een pakket terugkomt.

   - De betaalmethodes komen uit WooCommerce. Zet je er daar één bij, dan
     staat die hier vanzelf tussen; er hoeft geen code voor aangepast te
     worden.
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

/* Hoe WooCommerce een betaalmethode noemt, en hoe wij hem noemen. Staat
   er een methode tussen die we niet kennen, dan tonen we gewoon de naam
   die WooCommerce zelf meegeeft. */
const METHODES: Record<string, { naam: string; logo?: string; uitleg: string }> = {
  opuspro_ideal: {
    naam: "iDEAL",
    logo: "/betaal/ideal.png",
    uitleg: "Je rondt de betaling af in de app van je eigen bank.",
  },
  opuspro_bancontact: {
    naam: "Bancontact",
    logo: "/betaal/bancontact.png",
    uitleg: "Je rondt de betaling af bij Bancontact.",
  },
  opuspro_creditcard: {
    naam: "Creditcard",
    logo: "/betaal/mastercard.png",
    uitleg: "Visa en Mastercard, afgerond op de beveiligde pagina van de bank.",
  },
  opuspro_applepay: {
    naam: "Apple Pay",
    logo: "/betaal/applepay.png",
    uitleg: "Betaal met Face ID of Touch ID.",
  },
};

const LOGOS = [
  { src: "/betaal/ideal.png", alt: "iDEAL" },
  { src: "/betaal/bancontact.png", alt: "Bancontact" },
  { src: "/betaal/applepay.png", alt: "Apple Pay" },
  { src: "/betaal/mastercard.png", alt: "Mastercard" },
  { src: "/betaal/visa.png", alt: "Visa" },
];

function Veld({
  label,
  naam,
  waarde,
  zet,
  type = "text",
  autoComplete,
  inputMode,
  verplicht = true,
  fout,
  hint,
}: {
  label: string;
  naam: keyof Adres;
  waarde: string;
  zet: (n: keyof Adres, v: string) => void;
  type?: string;
  autoComplete?: string;
  inputMode?: "text" | "tel" | "email" | "numeric";
  verplicht?: boolean;
  fout?: string;
  hint?: string;
}) {
  return (
    <label className="block min-w-0">
      <span className="mb-1 flex items-baseline justify-between gap-2 text-[12px] font-medium text-mute">
        <span className="truncate">
          {label}
          {!verplicht && <span className="text-mute-2"> (optioneel)</span>}
        </span>
        {hint && <span className="shrink-0 text-[11px] text-bos">{hint}</span>}
      </span>
      <input
        type={type}
        value={waarde}
        onChange={(e) => zet(naam, e.target.value)}
        autoComplete={autoComplete}
        inputMode={inputMode}
        aria-invalid={fout ? true : undefined}
        className={`h-[46px] w-full rounded-lg border bg-white px-3.5 text-[14px] outline-none transition placeholder:text-mute-2 focus:border-bos ${
          fout ? "border-bos bg-bos/[0.03]" : "border-line"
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
  const [huisnr, setHuisnr] = useState("");
  const [opzoeken, setOpzoeken] = useState(false);
  const [gevonden, setGevonden] = useState(false);
  const [methode, setMethode] = useState<string>("");
  const [fout, setFout] = useState<string | null>(null);
  const [velden, setVelden] = useState<Partial<Record<keyof Adres, string>>>({});
  const [bezig, start] = useTransition();
  const [afrekenen, setAfrekenen] = useState(false);
  const [code, setCode] = useState("");
  const [codeFout, setCodeFout] = useState<string | null>(null);
  const berekend = useRef("");
  const gezocht = useRef("");

  /* De wagen van de browser overzetten naar die van WooCommerce. */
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

  /* Zodra WooCommerce zijn betaalmethodes meldt, de eerste kiezen. */
  useEffect(() => {
    if (!methode && stand?.betaalmethodes.length) setMethode(stand.betaalmethodes[0]);
  }, [stand, methode]);

  /* Postcode plus huisnummer: straat en woonplaats erbij zoeken. */
  useEffect(() => {
    if (adres.country !== "NL") return;
    const pc = adres.postcode.replace(/\s+/g, "").toUpperCase();
    if (!/^\d{4}[A-Z]{2}$/.test(pc) || !/^\d{1,5}$/.test(huisnr)) {
      setGevonden(false);
      return;
    }
    const sleutel = `${pc}|${huisnr}`;
    if (gezocht.current === sleutel) return;
    const t = setTimeout(async () => {
      gezocht.current = sleutel;
      setOpzoeken(true);
      try {
        const res = await fetch(`/api/adres?pc=${pc}&nr=${huisnr}`);
        const d = (await res.json()) as { gevonden: boolean; straat?: string; plaats?: string };
        if (d.gevonden && d.straat && d.plaats) {
          setAdres((a) => ({ ...a, address_1: `${d.straat} ${huisnr}`, city: d.plaats as string }));
          setVelden((f) => ({ ...f, address_1: undefined, city: undefined }));
          setGevonden(true);
        } else {
          setGevonden(false);
        }
      } catch {
        setGevonden(false);
      } finally {
        setOpzoeken(false);
      }
    }, 450);
    return () => clearTimeout(t);
  }, [adres.postcode, adres.country, huisnr]);

  /* Zodra het adres compleet genoeg is: verzendkosten opvragen. Niet bij
     elke toetsaanslag, en niet twee keer voor hetzelfde adres. */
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
    if (Object.keys(f).length) {
      setFout("Er ontbreekt nog iets hierboven.");
      return false;
    }
    return true;
  }

  function betaal() {
    if (!controleer()) return;
    setFout(null);
    setAfrekenen(true);
    start(async () => {
      const r = await plaatsBestelling(adres, "", methode);
      if (r.ok) window.location.href = r.betaalUrl;
      else {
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

  const gekozenMethode = METHODES[methode];
  const knopTekst = afrekenen
    ? "Een moment…"
    : gekozenMethode
      ? `Betalen met ${gekozenMethode.naam}`
      : "Doorgaan naar betalen";

  return (
    <div className="wrap py-7 pb-[calc(84px+env(safe-area-inset-bottom))] sm:py-10 lg:pb-12">
      <div className="grid gap-8 lg:grid-cols-[1fr_370px] lg:gap-12">
        {/* ------------------------------------------------- gegevens */}
        <div className="min-w-0">
          <h1 className="display text-[clamp(1.5rem,4.5vw,2rem)]">Afrekenen</h1>

          <div className="mt-5 grid grid-cols-2 gap-x-3 gap-y-3">
            <Veld
              label="Voornaam"
              naam="first_name"
              waarde={adres.first_name}
              zet={zet}
              autoComplete="given-name"
              fout={velden.first_name}
            />
            <Veld
              label="Achternaam"
              naam="last_name"
              waarde={adres.last_name}
              zet={zet}
              autoComplete="family-name"
              fout={velden.last_name}
            />
            <Veld
              label="E-mailadres"
              naam="email"
              waarde={adres.email}
              zet={zet}
              type="email"
              inputMode="email"
              autoComplete="email"
              fout={velden.email}
            />
            <Veld
              label="Telefoonnummer"
              naam="phone"
              waarde={adres.phone}
              zet={zet}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              fout={velden.phone}
            />
          </div>

          {/* Land als drie knoppen. Een uitklaplijst met drie regels kost
              evenveel ruimte en twee handelingen meer. */}
          <div className="mt-5">
            <span className="mb-1 block text-[12px] font-medium text-mute">Land</span>
            <div className="flex gap-1.5">
              {LANDEN.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => {
                    zet("country", l.code);
                    gezocht.current = "";
                  }}
                  aria-pressed={adres.country === l.code}
                  className={`h-[40px] flex-1 rounded-lg border text-[13px] font-medium transition ${
                    adres.country === l.code
                      ? "border-bos bg-bos text-white"
                      : "border-line hover:border-bos"
                  }`}
                >
                  {l.naam}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-3">
            <Veld
              label="Postcode"
              naam="postcode"
              waarde={adres.postcode}
              zet={zet}
              autoComplete="postal-code"
              fout={velden.postcode}
              hint={adres.country === "NL" && opzoeken ? "zoeken…" : undefined}
            />
            {/* Het huisnummer staat los, want samen met de postcode haalt
                het de straat en de woonplaats op. In het adres zelf komt
                het er weer bij. */}
            <label className="block min-w-0">
              <span className="mb-1 block text-[12px] font-medium text-mute">Huisnummer</span>
              <input
                value={huisnr}
                onChange={(e) => {
                  setHuisnr(e.target.value.replace(/\D/g, ""));
                  setFout(null);
                }}
                inputMode="numeric"
                className="h-[46px] w-full rounded-lg border border-line bg-white px-3.5 text-[14px] outline-none transition focus:border-bos"
              />
            </label>
            <Veld
              label="Straat en huisnummer"
              naam="address_1"
              waarde={adres.address_1}
              zet={zet}
              autoComplete="street-address"
              fout={velden.address_1}
              hint={gevonden ? "gevonden" : undefined}
            />
            <Veld
              label="Woonplaats"
              naam="city"
              waarde={adres.city}
              zet={zet}
              autoComplete="address-level2"
              fout={velden.city}
              hint={gevonden ? "gevonden" : undefined}
            />
            <Veld
              label="Toevoeging"
              naam="address_2"
              waarde={adres.address_2}
              zet={zet}
              verplicht={false}
            />
          </div>

          {/* ------------------------------------------------ verzending */}
          <h2 className="mt-7 text-[14px] font-bold tracking-tight">Verzending</h2>
          {stand?.verzendopties.length ? (
            <div className="mt-2.5 space-y-2">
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

          {/* ---------------------------------------------- betaalwijze */}
          <h2 className="mt-7 text-[14px] font-bold tracking-tight">Betaalwijze</h2>
          <div className="mt-2.5 space-y-2">
            {(stand?.betaalmethodes ?? []).map((m) => {
              const k = METHODES[m];
              const aan = methode === m;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMethode(m)}
                  className={`flex w-full items-center gap-2.5 rounded-lg border px-4 py-3 text-left text-[14px] transition ${
                    aan ? "border-bos bg-surf-2" : "border-line hover:border-bos"
                  }`}
                >
                  <span
                    className={`grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full border ${
                      aan ? "border-bos bg-bos" : "border-line"
                    }`}
                  >
                    {aan && <Check className="h-3 w-3 stroke-white" />}
                  </span>
                  <span className="flex-1">{k?.naam ?? m}</span>
                  {k?.logo && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={k.logo} alt="" aria-hidden className="h-6 w-auto" />
                  )}
                </button>
              );
            })}
            {!stand && <p className="text-[13px] text-mute">Betaalwijzen ophalen…</p>}
          </div>
          {gekozenMethode && <p className="mt-2 text-[12px] text-mute">{gekozenMethode.uitleg}</p>}
        </div>

        {/* -------------------------------------------------- overzicht */}
        <aside className="lg:sticky lg:top-6 lg:self-start">
          <div className="rounded-2xl border border-line p-5">
            <h2 className="text-[14px] font-bold tracking-tight">Je bestelling</h2>

            <ul className="mt-3.5 space-y-3">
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
              <dl className="mt-4 space-y-1.5 border-t border-line pt-3.5 text-[13px]">
                <div className="flex justify-between">
                  <dt className="text-mute">Artikelen</dt>
                  <dd className="tnum">{euro(stand.subtotaal)}</dd>
                </div>
                {stand.codes.map((c) => (
                  <div key={c.code} className="flex justify-between">
                    <dt className="flex items-center gap-1.5 text-mute">
                      Code {c.code}
                      <button
                        type="button"
                        onClick={() =>
                          start(async () => {
                            const r = await verwijderCode(c.code);
                            if (r.ok) setStand(r.stand);
                            else setCodeFout(r.fout);
                          })
                        }
                        aria-label={`Code ${c.code} verwijderen`}
                        className="text-mute-2 underline hover:text-ink"
                      >
                        weg
                      </button>
                    </dt>
                    <dd className="tnum">−{euro(c.bedrag)}</dd>
                  </div>
                ))}
                <div className="flex justify-between">
                  <dt className="text-mute">Verzending</dt>
                  <dd className="tnum">{stand.verzending ? euro(stand.verzending) : "Gratis"}</dd>
                </div>
                <div className="mt-1.5 flex justify-between border-t border-line pt-3 text-[16px] font-bold">
                  <dt>Totaal</dt>
                  <dd className="tnum">{euro(stand.totaal)}</dd>
                </div>
                {stand.btw > 0 && (
                  <p className="pt-0.5 text-[12px] text-mute">Inclusief {euro(stand.btw)} btw</p>
                )}
              </dl>
            )}

            {stand?.fouten.length ? (
              <ul className="mt-3 space-y-1 text-[13px] font-medium">
                {stand.fouten.map((f, i) => (
                  <li key={i}>{f}</li>
                ))}
              </ul>
            ) : null}

            {/* Kortingscode. WooCommerce rekent hem na, wij tonen wat hij
                zegt: of hij geldig is, of het minimumbedrag gehaald is, of
                hij op deze artikelen mag. */}
            <div className="mt-4 border-t border-line pt-3.5">
              <label className="block text-[12px] font-medium text-mute">Kortingscode</label>
              <div className="mt-1.5 flex gap-2">
                <input
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value.toUpperCase());
                    setCodeFout(null);
                  }}
                  placeholder="Heb je een code?"
                  aria-label="Kortingscode"
                  className="h-[42px] w-full min-w-0 rounded-lg border border-line bg-white px-3 text-[13px] uppercase outline-none transition placeholder:normal-case placeholder:text-mute-2 focus:border-bos"
                />
                <button
                  type="button"
                  disabled={bezig || !code.trim()}
                  onClick={() =>
                    start(async () => {
                      const r = await probeerCode(code);
                      if (r.ok) {
                        setStand(r.stand);
                        setCode("");
                        setCodeFout(null);
                      } else setCodeFout(r.fout);
                    })
                  }
                  className="h-[42px] shrink-0 rounded-lg border border-line px-4 text-[13px] font-semibold transition hover:border-bos disabled:text-mute-2"
                >
                  Toepassen
                </button>
              </div>
              {codeFout && <p className="mt-1.5 text-[12px] font-medium">{codeFout}</p>}
            </div>

            {fout && <p className="mt-3 text-[13px] font-medium">{fout}</p>}

            <button
              type="button"
              onClick={betaal}
              disabled={bezig || afrekenen || !stand}
              className="mt-4 grid h-[54px] w-full place-items-center rounded-xl bg-bos text-[15px] font-semibold text-white transition hover:bg-bos-2 disabled:bg-line disabled:text-mute"
            >
              {knopTekst}
            </button>

            <p className="mt-3.5 text-center text-[11px] uppercase tracking-[0.12em] text-mute-2">
              Betaalmethodes van onze winkel
            </p>
            <ul className="mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
              {LOGOS.map((l) => (
                <li key={l.alt}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={l.src} alt={l.alt} title={l.alt} className="h-[22px] w-auto" />
                </li>
              ))}
            </ul>

            <ul className="mt-4 space-y-1.5 border-t border-line pt-3.5 text-[12px] text-mute">
              <li className="flex items-center gap-2">
                <Clock className="h-4 w-4 shrink-0 stroke-bos" />
                Voor 17:00 besteld, morgen in huis
              </li>
              <li className="flex items-center gap-2">
                <Retour className="h-4 w-4 shrink-0 stroke-bos" />
                14 dagen bedenktijd, ongedragen retour
              </li>
              <li className="flex items-center gap-2">
                <Shield className="h-4 w-4 shrink-0 stroke-bos" />
                Garantie bij fabricagefouten
              </li>
              <li className="flex items-center gap-2">
                <Lock className="h-4 w-4 shrink-0 stroke-bos" />
                Beveiligde verbinding
              </li>
            </ul>
          </div>
        </aside>
      </div>

      {/* Op een telefoon staat de knop onderaan een lang formulier. Deze
          balk houdt het bedrag en het knopje in beeld. */}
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
              {knopTekst}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
