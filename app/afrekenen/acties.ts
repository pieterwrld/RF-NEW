"use server";

import { cookies } from "next/headers";
import { betaalPagina } from "@/lib/wp";
import {
  bestel,
  bouwWagen,
  haalCodeWeg,
  pasCodeToe,
  kiesVerzending,
  zetAdres,
  type Adres,
  type Regel,
  type Spoor,
  type WagenStand,
} from "@/lib/kassa";

/* ==========================================================================
   De handelingen van de kassa.

   Alles loopt hier, op de server. De browser van de bezoeker praat nooit
   rechtstreeks met WooCommerce: die stuurt geen CORS-kop mee, en het is
   ook niet nodig.

   Het kaartje van de winkelwagen (`Cart-Token` plus de nonce) gaat in een
   cookie op ons eigen domein, httpOnly, zodat geen script erbij kan. Zo
   vindt iemand zijn wagen terug als hij het formulier halverwege verlaat.

   Belangrijk: de bedragen die de bezoeker ziet komen uit WooCommerce en
   worden hier niet nagerekend. Wat er staat is dus wat er wordt
   afgeschreven. Zou ik de btw of de verzendkosten zelf uitrekenen, dan is
   het wachten op de dag dat die twee uit elkaar lopen.
   ========================================================================== */

const KOEK = "rf_wagen";

async function leesSpoor(): Promise<Spoor | undefined> {
  const pot = await cookies();
  const rauw = pot.get(KOEK)?.value;
  if (!rauw) return undefined;
  try {
    const s = JSON.parse(rauw) as Spoor;
    return s?.token ? s : undefined;
  } catch {
    return undefined;
  }
}

async function bewaarSpoor(spoor: Spoor) {
  const pot = await cookies();
  pot.set(KOEK, JSON.stringify(spoor), {
    httpOnly: true,
    sameSite: "lax",
    secure: true,
    path: "/",
    maxAge: 60 * 60 * 6,
  });
}

/** WooCommerce controleert de postcode tegen het land en antwoordt dan
 *  met "Ongeldige parameter(s): billing_address, shipping_address". Daar
 *  heeft niemand iets aan, dus zeggen we wat er echt aan de hand is. */
function leesbaar(fout: string): string {
  if (/ongeldige parameter|invalid parameter/i.test(fout)) {
    return "Je postcode past niet bij het gekozen land. Controleer allebei even.";
  }
  /* WooCommerce zegt "Ontbrekende attributen voor variabel product" als er
     een artikel zonder maat in de wagen wordt gelegd. Dat is taal voor
     programmeurs en de klant kan er niets mee; hij ziet een maat staan en
     snapt de melding niet. Dit hoort niet meer voor te komen sinds lib/woo.ts
     de juiste rij kiest, maar als het ooit terugkomt moet er iets staan waar
     iemand op kan handelen. */
  if (/ontbrekende attributen|missing attributes/i.test(fout)) {
    return "Van dit artikel konden wij de maat niet doorgeven. Leg hem opnieuw in je winkelwagen, of mail ons even; dan regelen wij het.";
  }
  return fout;
}

export type KassaUit =
  | { ok: true; stand: WagenStand }
  | { ok: false; fout: string };

/* Het kaartje erbij zoeken, en als het er niet is de wagen opnieuw
   opbouwen uit de regels die de pagina meestuurt.

   Hier zat de melding die een klant op een screenshot zette: "Je
   winkelwagen is verlopen. Ververs de pagina." Elke handeling begon met
   een harde controle op de cookie, en was die er niet, dan kreeg de klant
   dat te horen. Terwijl er meestal niets verlopen was:

   - Het opbouwen van de wagen bij WooCommerce kost drie verzoeken en
     daarmee een paar seconden. Wie in die seconden een kortingscode
     intypte en op toepassen drukte - en dat is precies wat je doet als je
     een code bij de hand hebt - was er simpelweg te vroeg.
   - Gaf WooCommerce bij het opbouwen één keer een 503, dan kwam er nooit
     een cookie, en bleef elke volgende poging hetzelfde zeggen. Ook na
     verversen, want dan ging het opnieuw mis.

   Verversen hielp dus niet, en de melding zei iets wat niet waar was.
   Nu repareren we het zelf: de pagina weet welke artikelen erin horen,
   dus kunnen we de wagen opnieuw neerzetten en gewoon doorgaan. */
async function kaartje(
  regels?: Regel[]
): Promise<{ ok: true; spoor: Spoor } | { ok: false; fout: string }> {
  const bestaand = await leesSpoor();
  if (bestaand) return { ok: true, spoor: bestaand };

  if (!regels?.length) {
    return {
      ok: false,
      fout: "Je winkelwagen wordt nog klaargezet. Probeer het over een paar seconden nog eens.",
    };
  }

  const r = await bouwWagen(regels);
  if (!r.ok) return { ok: false, fout: r.fout };
  await bewaarSpoor(r.stand.spoor);
  return { ok: true, spoor: r.stand.spoor };
}

/** Zet onze eigen winkelwagen over naar die van WooCommerce en geeft de
 *  echte stand terug: regels, verzendkosten, btw en totaal. */
export async function startKassa(regels: Regel[]): Promise<KassaUit> {
  if (!regels.length) return { ok: false, fout: "Je winkelwagen is leeg." };
  const r = await bouwWagen(regels, await leesSpoor());
  if (!r.ok) return r;
  await bewaarSpoor(r.stand.spoor);
  return { ok: true, stand: r.stand };
}

/** Het adres doorgeven, zodat WooCommerce de verzendkosten en de btw kan
 *  uitrekenen. Daarna pas weten we het echte totaal. */
export async function berekenMet(adres: Adres, regels?: Regel[]): Promise<KassaUit> {
  const k = await kaartje(regels);
  if (!k.ok) return k;
  const r = await zetAdres(k.spoor, adres);
  if (!r.ok) {
    return { ok: false, fout: leesbaar(r.fout) };
  }
  await bewaarSpoor(r.stand.spoor);
  return { ok: true, stand: r.stand };
}

/** Een kortingscode proberen. Klopt hij niet, dan zegt WooCommerce
 *  precies waarom en geven we dat door. */
export async function probeerCode(code: string, regels?: Regel[]): Promise<KassaUit> {
  if (!code.trim()) return { ok: false, fout: "Vul een code in." };
  const k = await kaartje(regels);
  if (!k.ok) return k;
  const r = await pasCodeToe(k.spoor, code);
  if (!r.ok) return { ok: false, fout: leesbaar(r.fout) };
  await bewaarSpoor(r.stand.spoor);
  return { ok: true, stand: r.stand };
}

export async function verwijderCode(code: string, regels?: Regel[]): Promise<KassaUit> {
  const k = await kaartje(regels);
  if (!k.ok) return k;
  const r = await haalCodeWeg(k.spoor, code);
  if (!r.ok) return { ok: false, fout: leesbaar(r.fout) };
  await bewaarSpoor(r.stand.spoor);
  return { ok: true, stand: r.stand };
}

export async function kiesVerzendoptie(rateId: string, regels?: Regel[]): Promise<KassaUit> {
  const k = await kaartje(regels);
  if (!k.ok) return k;
  const r = await kiesVerzending(k.spoor, rateId);
  if (!r.ok) return r;
  await bewaarSpoor(r.stand.spoor);
  return { ok: true, stand: r.stand };
}

export type BestelUit =
  | { ok: true; betaalUrl: string; orderId: number }
  | { ok: false; fout: string };

/** Zet de bestelling door. Hierna bestaat de order in WooCommerce en gaat
 *  de bezoeker naar zijn bank. */
export async function plaatsBestelling(
  adres: Adres,
  opmerking: string,
  betaalmethode: string,
  regels?: Regel[]
): Promise<BestelUit> {
  const k = await kaartje(regels);
  if (!k.ok) return k;

  /* Het adres nog één keer doorgeven vlak voor het afrekenen. Anders kan
     iemand het formulier aanpassen nadat de kosten zijn uitgerekend en
     betaalt hij de verzending van een ander land. */
  const vers = await zetAdres(k.spoor, adres);
  if (!vers.ok) return { ok: false, fout: leesbaar(vers.fout) };
  await bewaarSpoor(vers.stand.spoor);

    /* De methode komt van de pagina, en die krijgt de lijst van
     WooCommerce. Alleen een methode die de winkel zelf aanbiedt mag erin;
     anders zou een aangepast verzoek een gateway kunnen noemen die er
     niet is. */
  const toegestaan = vers.stand.betaalmethodes;
  const kies = toegestaan.includes(betaalmethode) ? betaalmethode : toegestaan[0];
  if (!kies) return { ok: false, fout: "De winkel biedt op dit moment geen betaalmethode aan." };

  const r = await bestel(vers.stand.spoor, adres, kies, opmerking);
  if (!r.ok) return { ok: false, fout: r.fout };
  /* Het vangnet. Komt er geen betaallink terug, dan sturen we de klant
     naar de eigen betaalpagina van WooCommerce voor deze bestelling.
     Die werkt altijd, want dat is de weg die de winkel al jaren gebruikt.
     Hij ziet er anders uit, maar hij heeft zijn bestelling al ingevuld en
     dan is betalen belangrijker dan mooi.

     Dit is met opzet geen foutmelding. Een klant die hier strandt heeft
     het hele formulier al doorlopen; die mag je niet kwijtraken aan iets
     wat hij zelf niet kan oplossen. */
  const betaalUrl = r.betaalUrl || betaalPagina(r.orderId, r.orderKey);
  if (!r.betaalUrl) {
    console.warn(
      `[kassa] geen betaallink van de gateway voor bestelling ${r.orderId}; doorgestuurd naar de betaalpagina van WooCommerce`
    );
  }

  /* De wagen is weg zodra de order bestaat; laat de koek niet rondslingeren. */
  const pot = await cookies();
  pot.delete(KOEK);

  return { ok: true, betaalUrl, orderId: r.orderId };
}
