import { redirect } from "next/navigation";
import { isIngelogd } from "@/lib/beheer-auth";
import { WP_HOST } from "@/lib/wp";
import {
  haalGateways,
  haalLeveringen,
  haalOrders,
  haalWebhooks,
  haalZoneMethodes,
  haalZones,
  zoekTestartikel,
  TEST_SLUG,
  type Levering,
} from "@/lib/woo-beheer";
import { kleurenLeeftijd, leesKleurgroepen } from "@/lib/kleuren";
import { versKleuren, zetTestartikel, weghalenTestartikel } from "../acties";

export const dynamic = "force-dynamic";
/* De knop "Kleurgroepen nu ophalen" loopt als serveractie op deze pagina
   en die leest een paar minuten lang winkelpagina's. Met de standaard
   minuut zou hij er halverwege uitklappen. */
export const maxDuration = 300;

/* ==========================================================================
   De koppeling, in één oogopslag.

   Deze pagina verandert niets. Hij leest WooCommerce uit en laat zien wat
   daar werkelijk aan staat: welke webhook er is en of hij aankomt, welke
   betaalmethodes beschikbaar zijn, wat de verzendzones rekenen en welke
   bestellingen er binnen zijn.

   De reden dat hij bestaat: zonder deze pagina is "het is gekoppeld" iets
   wat je moet geloven. Met deze pagina kun je het zien.
   ========================================================================== */

function Kaart({
  titel,
  uitleg,
  children,
}: {
  titel: string;
  uitleg?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-line p-5">
      <h2 className="text-[16px] font-bold tracking-tight">{titel}</h2>
      {uitleg && <p className="mt-1 text-[13px] leading-relaxed text-mute">{uitleg}</p>}
      <div className="mt-3.5">{children}</div>
    </section>
  );
}

function Stip({ goed, tekst }: { goed: boolean; tekst: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[13px]">
      <span
        aria-hidden
        className={`h-2 w-2 shrink-0 rounded-full ${goed ? "bg-bos" : "bg-ink/35"}`}
      />
      {tekst}
    </span>
  );
}

/** "11 minuten geleden", "3 uur geleden". Een datum zegt hier minder dan
 *  hoe lang het is: de vraag is of de lijst nog vers is. */
function ouderdom(ms: number) {
  const min = Math.round(ms / 60_000);
  if (min < 1) return "zojuist";
  if (min < 60) return `${min} ${min === 1 ? "minuut" : "minuten"} geleden`;
  const uur = Math.round(min / 60);
  if (uur < 24) return `${uur} ${uur === 1 ? "uur" : "uur"} geleden`;
  const dag = Math.round(uur / 24);
  return `${dag} ${dag === 1 ? "dag" : "dagen"} geleden`;
}

function tijd(s: string | null | undefined) {
  if (!s) return "—";
  const d = new Date(s.endsWith("Z") ? s : s + "Z");
  return d.toLocaleString("nl-NL", { dateStyle: "short", timeStyle: "short" });
}

export default async function Koppeling() {
  if (!(await isIngelogd())) redirect("/beheer/inloggen");

  const [webhooks, gateways, zones, orders, test, kleurenOud, kleurkaart] = await Promise.all([
    haalWebhooks(),
    haalGateways(),
    haalZones(),
    haalOrders(8),
    zoekTestartikel(),
    kleurenLeeftijd(),
    leesKleurgroepen(),
  ]);

  /* Hoeveel groepen en hoeveel artikelen we van de plugin Kleurgroepen
     hebben overgenomen. De kaart is per artikel, dus de groepen tellen
     we op hun ledenlijst. */
  const kleurGroepen = kleurkaart
    ? new Set([...kleurkaart.values()].map((g) => g.map((k) => k.slug).sort().join("|"))).size
    : 0;
  const kleurArtikelen = kleurkaart?.size ?? 0;

  /* Van elke webhook de laatste leveringen erbij: een webhook die er wel
     staat maar nooit aankomt is net zo stuk als een die ontbreekt. */
  const leveringen: Record<number, Levering[]> = {};
  if (webhooks.ok) {
    await Promise.all(
      webhooks.data.map(async (w) => {
        const l = await haalLeveringen(w.id);
        if (l.ok) leveringen[w.id] = l.data;
      })
    );
  }

  const zoneMethodes: { zone: string; methodes: { naam: string; aan: boolean; prijs: string }[] }[] =
    [];
  if (zones.ok) {
    for (const z of [...zones.data, { id: 0, name: "Rest van de wereld" }]) {
      const m = await haalZoneMethodes(z.id);
      if (!m.ok) continue;
      zoneMethodes.push({
        zone: z.name,
        methodes: m.data.map((x) => ({
          naam: x.method_title,
          aan: x.enabled,
          prijs:
            x.settings?.cost?.value ||
            x.settings?.min_amount?.value ||
            (x.method_id === "free_shipping" ? "gratis" : "—"),
        })),
      });
    }
  }

  const gratisErgens = zoneMethodes.some((z) =>
    z.methodes.some((m) => m.aan && /gratis|free/i.test(m.naam))
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-[24px] font-bold tracking-tight">Koppeling</h1>
        <p className="mt-2 max-w-[62ch] text-[14px] leading-relaxed text-mute">
          Wat er op dit moment in WooCommerce staat. Deze pagina leest alleen; hij verandert
          niets. Klopt er iets niet, dan pas je dat in WordPress aan en ververs je deze pagina.
        </p>
      </div>

      <Kaart
        titel="Waar de site leest"
        uitleg="De host waar WordPress draait. Alles wat de site toont komt hiervandaan."
      >
        <p className="text-[14px] font-medium">{WP_HOST}</p>
        <p className="mt-1 text-[12px] text-mute">
          Omzetten gaat via de omgevingsvariabele WP_HOST in Vercel, niet via de code.
        </p>
      </Kaart>

      {/* ------------------------------------------------------ webhooks */}
      <Kaart
        titel="Webhooks"
        uitleg="Hiermee vertelt WooCommerce ons dat er iets is gewijzigd, zodat een prijs binnen seconden op de site staat in plaats van binnen een uur."
      >
        {!webhooks.ok ? (
          <p className="text-[13px] font-medium">{webhooks.fout}</p>
        ) : webhooks.data.length === 0 ? (
          <p className="text-[13px] text-mute">
            Er staat geen enkele webhook. De site ververst dan elk uur vanzelf, en met de knop op
            de startpagina.
          </p>
        ) : (
          <ul className="space-y-3">
            {webhooks.data.map((w) => {
              const lev = leveringen[w.id] ?? [];
              const laatste = lev[0];
              const gelukt = laatste ? laatste.response_code.startsWith("2") : false;
              return (
                <li key={w.id} className="rounded-lg border border-line p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-[14px] font-semibold">{w.name}</span>
                    <Stip goed={w.status === "active"} tekst={w.status === "active" ? "actief" : w.status} />
                  </div>
                  <p className="mt-1 text-[12px] text-mute">
                    {w.topic} → <span className="break-all">{w.delivery_url}</span>
                  </p>
                  {lev.length === 0 ? (
                    <p className="mt-2 text-[12px] text-mute">
                      Geen afleverlog. WooCommerce legt die alleen vast als dat in WordPress
                      aan staat, dus dit zegt niets over of de webhook aankomt.
                    </p>
                  ) : (
                    <>
                      <p className="mt-2 text-[12px]">
                        <Stip
                          goed={gelukt}
                          tekst={`laatste aflevering ${tijd(laatste.date_created_gmt)} — ${laatste.response_code} ${laatste.response_message}`}
                        />
                      </p>
                      <ul className="mt-1.5 space-y-0.5 text-[11px] text-mute">
                        {lev.slice(1).map((l) => (
                          <li key={l.id}>
                            {tijd(l.date_created_gmt)} · {l.response_code} · {l.duration}s
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Kaart>

      {/* ------------------------------------------------ betaalmethodes */}
      <Kaart
        titel="Betaalmethodes"
        uitleg="Wat hier aan staat, staat ook als keuze in onze kassa. Zet je er een bij, dan verschijnt die vanzelf; daar hoeft niets voor te worden aangepast."
      >
        {!gateways.ok ? (
          <p className="text-[13px] font-medium">{gateways.fout}</p>
        ) : (
          <ul className="space-y-1.5">
            {gateways.data.map((g) => (
              <li key={g.id} className="flex flex-wrap items-baseline justify-between gap-2">
                <Stip goed={g.enabled} tekst={g.method_title || g.title} />
                <span className="text-[12px] text-mute-2">{g.id}</span>
              </li>
            ))}
          </ul>
        )}
      </Kaart>

      {/* ---------------------------------------------------- verzending */}
      <Kaart
        titel="Verzending"
        uitleg="De tarieven die de kassa rekent. Dit is wat de klant betaalt, niet wat er in een tekst belooft wordt."
      >
        {zoneMethodes.length === 0 ? (
          <p className="text-[13px] font-medium">
            {zones.ok ? "Geen zones gevonden." : zones.fout}
          </p>
        ) : (
          <>
            <ul className="space-y-2.5">
              {zoneMethodes.map((z) => (
                <li key={z.zone}>
                  <p className="text-[13px] font-semibold">{z.zone}</p>
                  <ul className="mt-0.5 space-y-0.5">
                    {z.methodes.length === 0 ? (
                      <li className="text-[12px] text-mute">geen methode</li>
                    ) : (
                      z.methodes.map((m, i) => (
                        <li key={i} className="flex items-baseline justify-between gap-2">
                          <Stip goed={m.aan} tekst={m.naam} />
                          <span className="tnum text-[12px] text-mute">{m.prijs}</span>
                        </li>
                      ))
                    )}
                  </ul>
                </li>
              ))}
            </ul>
            {!gratisErgens && (
              <p className="mt-3 rounded-lg bg-surf-2 p-3 text-[12px] leading-relaxed">
                Er staat nergens een regel voor gratis verzending. Je verzendbeleid belooft die
                wel vanaf € 250. Zet je hem aan, meld het dan, dan zetten we de belofte op de site
                terug.
              </p>
            )}
          </>
        )}
      </Kaart>

      {/* -------------------------------------------------- testartikel */}
      <Kaart
        titel="Testartikel"
        uitleg="Een artikel van één euro om één echte bestelling mee te doen: betalen, bevestigingsmail, en of alles netjes in WooCommerce landt. Het staat niet tussen je gewone artikelen en er wordt niets van verzonden."
      >
        {test ? (
          <div className="space-y-3">
            <p className="text-[13px]">
              <Stip goed tekst={`${test.name} staat klaar voor € ${Number(test.price).toFixed(2).replace(".", ",")}`} />
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={`/product/${TEST_SLUG}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-10 items-center rounded-lg bg-bos px-4 text-[13px] font-semibold text-white transition hover:bg-bos-2"
              >
                Open het testartikel
              </a>
              <form action={weghalenTestartikel}>
                <input type="hidden" name="id" value={test.id} />
                <button
                  type="submit"
                  className="h-10 rounded-lg border border-line px-4 text-[13px] font-medium transition hover:border-bos"
                >
                  Weghalen
                </button>
              </form>
            </div>
            <p className="text-[12px] leading-relaxed text-mute">
              Reken hem af zoals een klant dat doet. In de tabel hieronder zie je hem binnenkomen,
              met <code className="rounded bg-surf-2 px-1">store-api</code> in de kolom Via.
            </p>
          </div>
        ) : (
          <form action={zetTestartikel}>
            <button
              type="submit"
              className="h-10 rounded-lg bg-bos px-4 text-[13px] font-semibold text-white transition hover:bg-bos-2"
            >
              Testartikel aanmaken
            </button>
            <p className="mt-2 text-[12px] text-mute">
              Dit schrijft naar WooCommerce. Het is het enige wat dit paneel daar aanmaakt.
            </p>
          </form>
        )}
      </Kaart>

      {/* -------------------------------------------------- kleurgroepen */}
      <Kaart
        titel="Kleurgroepen"
        uitleg="Welke artikelen hetzelfde model in een andere kleur zijn, zoals je dat in WordPress hebt vastgelegd. De winkel toont ze als stippen onder de productnaam en als foto's boven de maatkeuze."
      >
        {kleurArtikelen > 0 ? (
          <div className="space-y-3">
            <Stip
              goed
              tekst={`${kleurGroepen} groepen over ${kleurArtikelen} artikelen${
                kleurenOud !== null ? `, bijgewerkt ${ouderdom(kleurenOud)}` : ""
              }`}
            />
            <p className="text-[12px] leading-relaxed text-mute">
              De winkel haalt dit elke nacht opnieuw op, en na een wijziging in WooCommerce
              hoogstens eens per vier uur. Heb je net groepen aangepast en wil je het meteen
              zien, druk dan hieronder.
            </p>
          </div>
        ) : (
          <p className="text-[13px] leading-relaxed text-mute">
            Nog niet opgehaald. Druk hieronder, of wacht tot vannacht.
          </p>
        )}
        <form action={versKleuren} className="mt-3.5">
          <button
            type="submit"
            className="h-10 rounded-lg bg-bos px-4 text-[13px] font-semibold text-white transition hover:bg-bos-2"
          >
            Kleurgroepen nu ophalen
          </button>
          <p className="mt-2 text-[12px] text-mute">
            Dit duurt een paar minuten: de plugin heeft geen koppeling, dus de groepen worden
            van de winkelpagina&apos;s zelf gelezen. Je mag dit scherm ondertussen open laten
            staan.
          </p>
        </form>
      </Kaart>

      {/* ------------------------------------------------------- orders */}
      <Kaart
        titel="Laatste bestellingen"
        uitleg="Zo zie je of een bestelling van de nieuwe site netjes in WooCommerce landt, en of de betaling is bijgeschreven."
      >
        {!orders.ok ? (
          <p className="text-[13px] font-medium">{orders.fout}</p>
        ) : orders.data.length === 0 ? (
          <p className="text-[13px] text-mute">Er staan nog geen bestellingen.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-[13px]">
              <thead>
                <tr className="border-b border-line text-left">
                  <th className="py-2 pr-3 font-semibold">Nr</th>
                  <th className="py-2 pr-3 font-semibold">Status</th>
                  <th className="py-2 pr-3 font-semibold">Betaald op</th>
                  <th className="py-2 pr-3 font-semibold">Methode</th>
                  <th className="py-2 pr-3 font-semibold">Via</th>
                  <th className="py-2 pr-3 text-right font-semibold">Bedrag</th>
                </tr>
              </thead>
              <tbody>
                {orders.data.map((o) => (
                  <tr key={o.id} className="border-b border-line last:border-0">
                    <td className="py-2 pr-3 font-medium">#{o.number}</td>
                    <td className="py-2 pr-3">
                      <Stip
                        goed={["processing", "completed"].includes(o.status)}
                        tekst={o.status}
                      />
                    </td>
                    <td className="py-2 pr-3 text-mute">{tijd(o.date_paid_gmt)}</td>
                    <td className="py-2 pr-3 text-mute">{o.payment_method_title || o.payment_method || "—"}</td>
                    <td className="py-2 pr-3 text-mute-2">{o.created_via || "—"}</td>
                    <td className="tnum py-2 pr-3 text-right">
                      € {Number(o.total).toFixed(2).replace(".", ",")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Kaart>
    </div>
  );
}
