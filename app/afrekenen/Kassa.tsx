"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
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
import { Check, Clock, Lock, Retour, Shield, Whatsapp } from "@/components/icons";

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

type Tip = { adres: string; postcode: string; plaats: string; label: string };

const LANDEN = [
  { code: "NL", naam: "Nederland" },
  { code: "BE", naam: "België" },
  { code: "DE", naam: "Duitsland" },
];

/* Hoe WooCommerce een betaalmethode noemt, en hoe wij hem noemen. Staat
   er een methode tussen die we niet kennen, dan tonen we gewoon de naam
   die WooCommerce zelf meegeeft. */
const METHODES: Record<
  string,
  {
    naam: string;
    regel?: string;
    logos: string[];
    uitleg: string;
    /* Staat op de grote knop. Zonder dit staat er "Veilig betalen", en dat
       is gelogen bij een methode die helemaal niets afrekent. */
    knop?: string;
    icoon?: "whatsapp";
  }
> = {
  /* OpusPro loopt bij ons via bunq, en daar kies je zelf of je met
     iDEAL, Bancontact of je creditcard betaalt. WooCommerce meldt die
     drie als één methode ("opuspro_ideal"), dus noemen wij ze hier alle
     drie: anders denkt iemand met alleen een creditcard dat hij bij ons
     niet terechtkan. */
  opuspro_ideal: {
    naam: "iDEAL, Bancontact of creditcard",
    regel: "iDEAL · Bancontact · Creditcard",
    logos: [
      "/betaal/ideal.png",
      "/betaal/bancontact.png",
      "/betaal/mastercard.png",
      "/betaal/visa.png",
    ],
    uitleg:
      "Je gaat naar de beveiligde betaalpagina van bunq. Daar kies je iDEAL, Bancontact of creditcard en rond je de betaling af.",
  },
  opuspro_bancontact: {
    naam: "Bancontact",
    logos: ["/betaal/bancontact.png"],
    uitleg: "Je rondt de betaling af in de app van Bancontact.",
  },
  opuspro_creditcard: {
    naam: "Creditcard",
    logos: ["/betaal/mastercard.png", "/betaal/visa.png"],
    uitleg: "Visa en Mastercard, afgerond op de beveiligde pagina van je kaartuitgever.",
  },
  opuspro_card: {
    naam: "Creditcard",
    logos: ["/betaal/mastercard.png", "/betaal/visa.png"],
    uitleg: "Visa en Mastercard, afgerond op de beveiligde pagina van je kaartuitgever.",
  },
  /* De WhatsApp-bestelplugin meldt zich bij WooCommerce als betaalmethode,
     maar int geen cent: de klant wordt naar WhatsApp gestuurd en krijgt van
     ons later een betaallink. Dat moet hij hier lezen voordat hij klikt,
     anders denkt hij dat hij klaar is. */
  "lwc-whatsapp-order": {
    naam: "Bestellen via WhatsApp",
    regel: "Je rondt af in WhatsApp",
    logos: [],
    icoon: "whatsapp",
    knop: "Doorgaan naar WhatsApp",
    uitleg:
      "Je betaalt hier nog niets. Je bestelling gaat via WhatsApp naar ons toe; daar bevestigen wij hem en sturen we je een betaallink. Pas als die betaald is, gaat je pakket de deur uit.",
  },
  opuspro_applepay: {
    naam: "Apple Pay",
    logos: ["/betaal/applepay.png"],
    uitleg: "Betaal met Face ID of Touch ID.",
  },
};

const LOGOS = [
  { src: "/betaal/ideal.png", alt: "iDEAL" },
  { src: "/betaal/bancontact.png", alt: "Bancontact" },
  { src: "/betaal/mastercard.png", alt: "Mastercard" },
  { src: "/betaal/visa.png", alt: "Visa" },
  { src: "/betaal/applepay.png", alt: "Apple Pay" },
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
  const [tips, setTips] = useState<Tip[]>([]);
  const [tipsOpen, setTipsOpen] = useState(false);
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
  const zelfGekozen = useRef(false);

  /* De regels zoals WooCommerce ze wil hebben. Die gaan nu ook mee met
     elke losse handeling, zodat de server de wagen kan herstellen als
     het kaartje weg is in plaats van "je winkelwagen is verlopen" te
     zeggen tegen iemand wiens wagen gewoon nog vol is. */
  const regels = useMemo(
    () => lines.map((l) => ({ productId: l.id, variatieId: l.variatieId, aantal: l.qty })),
    [lines]
  );

  /* De wagen van de browser overzetten naar die van WooCommerce. */
  useEffect(() => {
    if (!lines.length) {
      setStand(null);
      return;
    }
    let geldig = true;
    start(async () => {
      /* Twee keer proberen. De winkel staat op gedeelde hosting en geeft
         wel eens een 503; eerst ging het afrekenen daar in één keer op
         onderuit en zag de klant alleen een foutmelding. */
      for (let poging = 1; poging <= 2; poging++) {
        const r = await startKassa(regels);
        if (!geldig) return;
        if (r.ok) {
          setStand(r.stand);
          setFout(null);
          return;
        }
        if (poging === 2) {
          setFout(r.fout);
          return;
        }
        await new Promise((res) => setTimeout(res, 900));
      }
    });
    return () => {
      geldig = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lines.length, count]);

  /* Zodra WooCommerce zijn betaalmethodes meldt, de eerste kiezen. */
  useEffect(() => {
    if (!methode && stand?.betaalmethodes.length) setMethode(stand.betaalmethodes[0]);
  }, [stand, methode]);

  /* Suggesties terwijl je de straat typt. Het Kadaster kent elk adres in
     Nederland, dus zodra er genoeg staat om op te zoeken komen er een
     paar echte adressen terug. Kies je er een, dan vullen postcode en
     woonplaats zichzelf in.

     Alleen Nederland. Voor België en Duitsland gebeurt er niets, en dat
     merkt de bezoeker niet: hij typt het gewoon zelf. */
  useEffect(() => {
    if (adres.country !== "NL") {
      setTips([]);
      return;
    }
    if (zelfGekozen.current) {
      zelfGekozen.current = false;
      return;
    }
    const vraag = adres.address_1.trim();
    if (vraag.length < 4) {
      setTips([]);
      return;
    }
    if (gezocht.current === vraag) return;
    const t = setTimeout(async () => {
      gezocht.current = vraag;
      setOpzoeken(true);
      try {
        const res = await fetch(`/api/adres?q=${encodeURIComponent(vraag)}`);
        const d = (await res.json()) as { treffers: Tip[] };
        setTips(d.treffers ?? []);
        setTipsOpen((d.treffers ?? []).length > 0);
      } catch {
        setTips([]);
      } finally {
        setOpzoeken(false);
      }
    }, 350);
    return () => clearTimeout(t);
  }, [adres.address_1, adres.country]);

  function kiesTip(t: Tip) {
    zelfGekozen.current = true;
    setAdres((a) => ({ ...a, address_1: t.adres, postcode: t.postcode, city: t.plaats }));
    setVelden((f) => ({ ...f, address_1: undefined, postcode: undefined, city: undefined }));
    setTips([]);
    setTipsOpen(false);
    setGevonden(true);
    setFout(null);
  }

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
        const r = await berekenMet(adres, regels);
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
      const r = await plaatsBestelling(adres, "", methode, regels);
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
          className="knop mt-7 inline-flex h-[52px] items-center rounded-xl bg-bos px-7 text-[15px] font-bold text-white transition hover:bg-bos-2"
        >
          Naar de collectie
        </Link>
      </div>
    );
  }

  const gekozenMethode = METHODES[methode];
  /* Alleen de logo's van methodes die WooCommerce nu echt teruggeeft. */
  const logos = (stand?.betaalmethodes ?? [])
    .flatMap((m) => METHODES[m]?.logos ?? [])
    .filter((src, i, a) => a.indexOf(src) === i)
    .map((src) => LOGOS.find((l) => l.src === src))
    .filter((l): l is (typeof LOGOS)[number] => Boolean(l));
  /* Op de knop staat kort wat er gebeurt, met daaronder in kleine letters
     waarmee je kunt betalen. Dat past op een telefoon van 320 pixels, en
     "Betalen met iDEAL, Bancontact of creditcard" op één regel niet. */
  const knopTekst = afrekenen
    ? "Een moment…"
    : (gekozenMethode?.knop ?? (gekozenMethode ? "Veilig betalen" : "Doorgaan naar betalen"));
  const knopRegel =
    afrekenen || !gekozenMethode
      ? null
      : (gekozenMethode.regel ?? gekozenMethode.naam);

  return (
    <div className="wrap py-7 pb-[calc(84px+env(safe-area-inset-bottom))] sm:py-10 lg:pb-12">
      <div className="grid gap-8 lg:grid-cols-[1fr_370px] lg:gap-12">
        {/* ------------------------------------------------- gegevens */}
        <div className="min-w-0">
          <h1 className="display text-[clamp(1.5rem,4.5vw,2rem)]">Afrekenen</h1>

          {/* Kortingscode meteen onder de titel. Iemand met een code uit
              de nieuwsbrief zoekt hem bovenaan, niet achteraan tussen de
              bedragen. WooCommerce rekent zelf na of hij geldig is, of
              het minimumbedrag gehaald is en of hij op deze artikelen
              mag; wij geven door wat hij zegt. */}
          <div className="mt-4 rounded-xl border border-line p-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <label htmlFor="kortingscode" className="text-[13px] font-medium">
                Kortingscode
              </label>
              <div className="flex min-w-[240px] flex-1 gap-2">
                <input
                  id="kortingscode"
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value.toUpperCase());
                    setCodeFout(null);
                  }}
                  placeholder="Heb je een code?"
                  className="h-[42px] w-full min-w-0 rounded-lg border border-line bg-white px-3 text-[13px] uppercase outline-none transition placeholder:normal-case placeholder:text-mute-2 focus:border-bos"
                />
                <button
                  type="button"
                  disabled={bezig || !code.trim()}
                  onClick={() =>
                    start(async () => {
                      const r = await probeerCode(code, regels);
                      if (r.ok) {
                        setStand(r.stand);
                        setCode("");
                        setCodeFout(null);
                      } else setCodeFout(r.fout);
                    })
                  }
                  className="knop h-[42px] shrink-0 rounded-lg bg-bos px-4 text-[13px] font-bold text-white transition hover:bg-bos-2 disabled:bg-line disabled:text-mute"
                >
                  Toepassen
                </button>
              </div>
            </div>
            {codeFout && <p className="mt-1.5 text-[12px] font-medium">{codeFout}</p>}
            {(stand?.codes.length ?? 0) > 0 && (
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {stand!.codes.map((c) => (
                  <li
                    key={c.code}
                    className="flex items-center gap-1.5 rounded-full bg-surf-2 px-3 py-1 text-[12px] font-medium"
                  >
                    {c.code} · −{euro(c.bedrag)}
                    <button
                      type="button"
                      onClick={() =>
                        start(async () => {
                          const r = await verwijderCode(c.code, regels);
                          if (r.ok) setStand(r.stand);
                          else setCodeFout(r.fout);
                        })
                      }
                      aria-label={`Code ${c.code} verwijderen`}
                      className="text-mute-2 hover:text-ink"
                    >
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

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

          {/* Land als uitklaplijst. Daaronder eerst de straat, want dat is
              waar iemand aan denkt als hij zijn adres opschrijft, en het
              Kadaster vult de rest zelf aan. */}
          <label className="mt-5 block">
            <span className="mb-1 block text-[12px] font-medium text-mute">Land</span>
            <select
              value={adres.country}
              onChange={(e) => {
                zet("country", e.target.value);
                gezocht.current = "";
                setTips([]);
              }}
              className="h-[46px] w-full rounded-lg border border-line bg-white px-3.5 text-[14px] outline-none transition focus:border-bos"
            >
              {LANDEN.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.naam}
                </option>
              ))}
            </select>
          </label>

          {/* Straat en huisnummer, met suggesties uit het adressenregister
              terwijl je typt. Kies je er een, dan staan postcode en
              woonplaats er meteen bij. Een los huisnummerveld is dan
              dubbelop. */}
          <div className="relative mt-3">
            <label className="block">
              <span className="mb-1 flex items-baseline justify-between gap-2 text-[12px] font-medium text-mute">
                <span>Straat en huisnummer</span>
                {adres.country === "NL" && opzoeken && (
                  <span className="text-[11px] text-bos">zoeken…</span>
                )}
                {gevonden && !opzoeken && <span className="text-[11px] text-bos">gevonden</span>}
              </span>
              <input
                value={adres.address_1}
                onChange={(e) => {
                  zet("address_1", e.target.value);
                  setGevonden(false);
                }}
                onFocus={() => tips.length && setTipsOpen(true)}
                onBlur={() => setTimeout(() => setTipsOpen(false), 150)}
                autoComplete="street-address"
                placeholder="Bijvoorbeeld Kalverstraat 1"
                aria-invalid={velden.address_1 ? true : undefined}
                aria-expanded={tipsOpen}
                className={`h-[46px] w-full rounded-lg border bg-white px-3.5 text-[14px] outline-none transition placeholder:text-mute-2 focus:border-bos ${
                  velden.address_1 ? "border-bos bg-bos/[0.03]" : "border-line"
                }`}
              />
            </label>
            {velden.address_1 && (
              <span className="mt-1 block text-[12px] font-medium">{velden.address_1}</span>
            )}

            {tipsOpen && tips.length > 0 && (
              <ul className="absolute left-0 right-0 top-full z-20 mt-1 overflow-hidden rounded-lg border border-line bg-white shadow-lg">
                {tips.map((t, i) => (
                  <li key={i}>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => kiesTip(t)}
                      className="block w-full px-3.5 py-2.5 text-left text-[13.5px] transition hover:bg-surf-2"
                    >
                      <span className="block font-medium">{t.adres}</span>
                      <span className="block text-[12px] text-mute">
                        {t.postcode} {t.plaats}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-3">
            <Veld
              label="Postcode"
              naam="postcode"
              waarde={adres.postcode}
              zet={zet}
              autoComplete="postal-code"
              fout={velden.postcode}
            />
            <Veld
              label="Woonplaats"
              naam="city"
              waarde={adres.city}
              zet={zet}
              autoComplete="address-level2"
              fout={velden.city}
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
                      const r = await kiesVerzendoptie(o.id, regels);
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
          <h2 className="mt-7 text-[14px] font-bold tracking-tight">Betaalmethode</h2>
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
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2 font-medium">
                      {k?.icoon === "whatsapp" && (
                        <Whatsapp className="h-[18px] w-[18px] shrink-0 fill-[#25D366]" />
                      )}
                      {k?.naam ?? m}
                    </span>
                    {/* De logo's onder de naam, niet ernaast: naast elkaar
                        lopen vier logo's en die naam van een telefoon af. */}
                    {(k?.logos ?? []).length > 0 && (
                      <span className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1.5">
                        {(k?.logos ?? []).map((l) => (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img key={l} src={l} alt="" aria-hidden className="h-[22px] w-auto" />
                        ))}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
            {!stand && <p className="text-[13px] text-mute">Betaalmethodes ophalen…</p>}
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
              {/* Zolang WooCommerce nog niet geantwoord heeft tonen we de
                  wagen uit de browser zelf. Eerst stond hier alleen
                  "bezig met ophalen", en dan keek je op de afrekenpagina
                  een paar seconden naar een leeg vakje; precies het
                  moment waarop iemand denkt dat zijn wagen weg is. */}
              {!stand &&
                lines.map((l) => (
                  <li key={l.key} className="flex items-center gap-3 text-[13px] opacity-60">
                    {l.img ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={l.img}
                        alt=""
                        aria-hidden
                        className="h-16 w-[52px] shrink-0 rounded-md bg-surf-2 object-cover"
                      />
                    ) : (
                      <span className="h-16 w-[52px] shrink-0 rounded-md bg-surf-2" />
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block leading-snug">{l.name}</span>
                      <span className="text-mute">
                        {l.size && `${l.size.toUpperCase()} · `}
                        {l.qty}×
                      </span>
                    </span>
                    <span className="tnum shrink-0 font-semibold">{euro(l.price * l.qty)}</span>
                  </li>
                ))}
              {!stand && (
                <li className="pt-1 text-[13px] text-mute">Totaal wordt opgehaald...</li>
              )}
            </ul>

            {stand && (
              <dl className="mt-4 space-y-1.5 border-t border-line pt-3.5 text-[13px]">
                <div className="flex justify-between">
                  <dt className="text-mute">Artikelen</dt>
                  <dd className="tnum">{euro(stand.subtotaal)}</dd>
                </div>
                {stand.codes.map((c) => (
                  <div key={c.code} className="flex justify-between">
                    <dt className="text-mute">Code {c.code}</dt>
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

            {fout && <p className="mt-3 text-[13px] font-medium">{fout}</p>}

            <button
              type="button"
              onClick={betaal}
              disabled={bezig || afrekenen || !stand}
              className="knop mt-4 grid h-[58px] w-full place-items-center rounded-xl bg-bos text-[15px] font-bold leading-none text-white transition hover:bg-bos-2 disabled:bg-line disabled:text-mute"
            >
              <span className="block">{knopTekst}</span>
              {knopRegel && (
                <span className="mt-[5px] block whitespace-nowrap text-[9px] tracking-[0.08em] opacity-80">
                  {knopRegel}
                </span>
              )}
            </button>

{/* De logo's onder de knop komen uit de methodes die de winkel op dit
                moment aanbiedt, niet uit een vaste lijst. Zet iemand in
                WooCommerce iDEAL uit, dan verdwijnt het iDEAL-logo hier
                vanzelf mee; anders beloven we op de laatste pagina voor het
                afrekenen een betaalwijze die er niet is. */}
            {logos.length > 0 && (
              <>
                <p className="mt-3.5 text-center text-[11px] uppercase tracking-[0.12em] text-mute-2">
                  Betaalmethodes van onze winkel
                </p>
                <ul className="mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
                  {logos.map((l) => (
                    <li key={l.alt}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={l.src} alt={l.alt} title={l.alt} className="h-[22px] w-auto" />
                    </li>
                  ))}
                </ul>
              </>
            )}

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
              className="knop grid h-[52px] flex-1 place-items-center rounded-xl bg-bos text-[14px] font-bold leading-none text-white transition disabled:bg-line disabled:text-mute"
            >
              <span className="block">{knopTekst}</span>
              {knopRegel && (
                <span className="mt-[4px] block whitespace-nowrap text-[8.5px] tracking-[0.06em] opacity-80">
                  {knopRegel}
                </span>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
