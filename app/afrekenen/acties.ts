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
  return fout;
}

export type KassaUit =
  | { ok: true; stand: WagenStand }
  | { ok: false; fout: string };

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
export async function berekenMet(adres: Adres): Promise<KassaUit> {
  const spoor = await leesSpoor();
  if (!spoor) return { ok: false, fout: "Je winkelwagen is verlopen. Ververs de pagina." };
  const r = await zetAdres(spoor, adres);
  if (!r.ok) {
    return { ok: false, fout: leesbaar(r.fout) };
  }
  await bewaarSpoor(r.stand.spoor);
  return { ok: true, stand: r.stand };
}

/** Een kortingscode proberen. Klopt hij niet, dan zegt WooCommerce
 *  precies waarom en geven we dat door. */
export async function probeerCode(code: string): Promise<KassaUit> {
  const spoor = await leesSpoor();
  if (!spoor) return { ok: false, fout: "Je winkelwagen is verlopen. Ververs de pagina." };
  if (!code.trim()) return { ok: false, fout: "Vul een code in." };
  const r = await pasCodeToe(spoor, code);
  if (!r.ok) return { ok: false, fout: leesbaar(r.fout) };
  await bewaarSpoor(r.stand.spoor);
  return { ok: true, stand: r.stand };
}

export async function verwijderCode(code: string): Promise<KassaUit> {
  const spoor = await leesSpoor();
  if (!spoor) return { ok: false, fout: "Je winkelwagen is verlopen. Ververs de pagina." };
  const r = await haalCodeWeg(spoor, code);
  if (!r.ok) return { ok: false, fout: leesbaar(r.fout) };
  await bewaarSpoor(r.stand.spoor);
  return { ok: true, stand: r.stand };
}

export async function kiesVerzendoptie(rateId: string): Promise<KassaUit> {
  const spoor = await leesSpoor();
  if (!spoor) return { ok: false, fout: "Je winkelwagen is verlopen. Ververs de pagina." };
  const r = await kiesVerzending(spoor, rateId);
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
  betaalmethode: string
): Promise<BestelUit> {
  const spoor = await leesSpoor();
  if (!spoor) return { ok: false, fout: "Je winkelwagen is verlopen. Ververs de pagina." };

  /* Het adres nog één keer doorgeven vlak voor het afrekenen. Anders kan
     iemand het formulier aanpassen nadat de kosten zijn uitgerekend en
     betaalt hij de verzending van een ander land. */
  const vers = await zetAdres(spoor, adres);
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
