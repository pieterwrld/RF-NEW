import "server-only";
import { STORE_API, wpUrl } from "./wp";
import { leesbaar } from "./tekst";

/* ==========================================================================
   De kassa.

   WooCommerce heeft naast zijn productenlijst ook een winkelwagen en een
   kassa in dezelfde publieke Store API. Daar bestellen we doorheen. De
   order komt gewoon in WooCommerce terecht, dus de bevestigingsmail,
   MyParcel en Klaviyo blijven werken zoals ze werkten.

   Twee dingen om te weten over hoe dit loopt:

   1. Alles gaat via onze server, niet via de browser van de bezoeker.
      WooCommerce stuurt geen CORS-kop mee, dus een browser op een ander
      domein mag deze adressen niet aanroepen. Onze server wel.

   2. De winkelwagen van WooCommerce hangt aan een `Cart-Token`. Dat is
      een kort geldig kaartje dat we bij de eerste aanroep terugkrijgen en
      daarna bij elke volgende meesturen. Dat kaartje bewaren we in een
      cookie op ons eigen domein, zodat de bezoeker zijn wagen terugvindt.

   3. Elke schrijfactie wil ook een `Nonce` zien. Die krijg je door eerst
      de wagen op te vragen; hij komt terug in de kop en verandert
      onderweg. Zonder nonce antwoordt WooCommerce met 401 en de melding
      dat de kop ontbreekt. Daarom houdt `praat` hem bij en haalt
      `nieuwSpoor` hem op voordat er iets geschreven wordt.

   Deze laag praat alleen; wat er met de uitkomst gebeurt staat elders.
   ========================================================================== */

const BASIS = STORE_API;

export type Regel = { variatieId: number | null; productId: number; aantal: number };

export type Adres = {
  first_name: string;
  last_name: string;
  address_1: string;
  address_2: string;
  city: string;
  postcode: string;
  country: string;
  email: string;
  phone: string;
};

export type Verzendoptie = { id: string; naam: string; prijs: number; gekozen: boolean };

export type Kortingscode = { code: string; bedrag: number };

export type WagenStand = {
  spoor: Spoor;
  regels: { naam: string; aantal: number; prijs: number; maat: string; foto: string }[];
  aantal: number;
  subtotaal: number;
  verzending: number;
  btw: number;
  korting: number;
  codes: Kortingscode[];
  totaal: number;
  verzendopties: Verzendoptie[];
  moetVerzonden: boolean;
  betaalmethodes: string[];
  fouten: string[];
};

/** Wat WooCommerce nodig heeft om ons te herkennen: het kaartje van de
 *  wagen en de nonce van dit moment. */
export type Spoor = { token: string; nonce: string };

type Antwoord<T> = { ok: true; spoor: Spoor; data: T } | { ok: false; fout: string };

async function praat<T>(
  pad: string,
  opties: { methode?: "GET" | "POST"; spoor?: Spoor; body?: unknown } = {}
): Promise<Antwoord<T>> {
  const { methode = "GET", spoor, body } = opties;
  const token = spoor?.token;
  const nonce = spoor?.nonce;
  try {
    const res = await fetch(`${BASIS}${pad}`, {
      method: methode,
      cache: "no-store",
      headers: {
        accept: "application/json",
        ...(body ? { "content-type": "application/json" } : {}),
        ...(token ? { "Cart-Token": token } : {}),
        ...(nonce ? { Nonce: nonce } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    /* Het verse kaartje staat in de kop en kan bij elke aanroep
       veranderen, dus we nemen altijd de nieuwste. */
    const versSpoor: Spoor = {
      token: res.headers.get("cart-token") ?? token ?? "",
      nonce: res.headers.get("nonce") ?? nonce ?? "",
    };
    const data = (await res.json()) as T & { message?: string; code?: string };
    if (!res.ok) {
      return { ok: false, fout: data?.message || `WooCommerce gaf ${res.status}` };
    }
    return { ok: true, spoor: versSpoor, data };
  } catch (e) {
    console.warn("[kassa]", pad, e);
    return { ok: false, fout: "De winkel is even niet bereikbaar. Probeer het zo nog eens." };
  }
}

/* --------------------------------------------------------------- vormen */

type WooPrijzen = { price: string; currency_minor_unit: number };
type WooWagen = {
  items: {
    name: string;
    quantity: number;
    prices: WooPrijzen;
    images?: { thumbnail?: string; src?: string }[];
    variation?: { attribute: string; value: string }[];
  }[];
  items_count: number;
  needs_shipping: boolean;
  coupons?: { code: string; totals?: { total_discount: string } }[];
  payment_methods: string[];
  errors?: { message: string }[];
  totals: {
    total_items: string;
    total_shipping: string;
    total_discount: string;
    total_tax: string;
    total_price: string;
    currency_minor_unit: number;
  };
  shipping_rates: {
    shipping_rates: { rate_id: string; name: string; price: string; selected: boolean }[];
  }[];
};

/** WooCommerce rekent in de kleinste eenheid, maar zegt er zelf bij
 *  hoeveel decimalen dat zijn. Niet aannemen dat het centen zijn. */
function naarCent(waarde: string | undefined, eenheid: number): number {
  const n = Number(waarde ?? 0);
  if (!Number.isFinite(n)) return 0;
  return eenheid === 2 ? n : Math.round((n / 10 ** eenheid) * 100);
}

function vormWagen(spoor: Spoor, w: WooWagen): WagenStand {
  const e = w.totals?.currency_minor_unit ?? 2;
  return {
    spoor,
    regels: (w.items ?? []).map((i) => ({
      naam: leesbaar(i.name),
      aantal: i.quantity,
      prijs: naarCent(i.prices?.price, i.prices?.currency_minor_unit ?? e) * i.quantity,
      maat: (i.variation ?? []).map((v) => v.value).join(", "),
      foto: wpUrl(i.images?.[0]?.thumbnail || i.images?.[0]?.src || ""),
    })),
    aantal: w.items_count ?? 0,
    subtotaal: naarCent(w.totals?.total_items, e),
    verzending: naarCent(w.totals?.total_shipping, e),
    btw: naarCent(w.totals?.total_tax, e),
    korting: naarCent(w.totals?.total_discount, e),
    codes: (w.coupons ?? []).map((c) => ({
      code: c.code.toUpperCase(),
      bedrag: naarCent(c.totals?.total_discount, e),
    })),
    totaal: naarCent(w.totals?.total_price, e),
    verzendopties: (w.shipping_rates?.[0]?.shipping_rates ?? []).map((r) => ({
      id: r.rate_id,
      naam: leesbaar(r.name),
      prijs: naarCent(r.price, e),
      gekozen: r.selected,
    })),
    moetVerzonden: w.needs_shipping !== false,
    betaalmethodes: w.payment_methods ?? [],
    fouten: (w.errors ?? []).map((f) => f.message),
  };
}

/** Het verzendadres. Het telefoonnummer hoort hier ook in: de winkel
 *  heeft het veld op verplicht staan, en een bestelling zonder werd
 *  geweigerd met "telefoon is vereist" terwijl het nummer wel degelijk
 *  in het factuuradres stond. */
function verzendadres(a: Adres) {
  return {
    first_name: a.first_name,
    last_name: a.last_name,
    address_1: a.address_1,
    address_2: a.address_2,
    city: a.city,
    postcode: a.postcode,
    country: a.country,
    phone: a.phone,
  };
}

/* -------------------------------------------------------------- acties */

/** Haalt een vers kaartje en een verse nonce op. Nodig voordat er iets
 *  geschreven wordt: zonder nonce weigert WooCommerce met een 401. */
export async function nieuwSpoor(bestaand?: Spoor): Promise<Spoor> {
  const r = await praat<WooWagen>("/cart", { spoor: bestaand });
  return r.ok ? r.spoor : (bestaand ?? { token: "", nonce: "" });
}

/** Leegt de wagen die aan dit kaartje hangt. Zonder dit stapelt een
 *  tweede poging bovenop de eerste. */
async function leeg(spoor: Spoor): Promise<Spoor> {
  const r = await praat<{ key: string }[]>("/cart/items", { methode: "GET", spoor });
  if (!r.ok) return spoor;
  let huidig = r.spoor;
  for (const regel of Array.isArray(r.data) ? r.data : []) {
    const w = await praat<WooWagen>("/cart/remove-item", {
      methode: "POST",
      spoor: huidig,
      body: { key: regel.key },
    });
    if (w.ok) huidig = w.spoor;
  }
  return huidig;
}

/** Bouwt de wagen bij WooCommerce op uit onze eigen regels. */
export async function bouwWagen(
  regels: Regel[],
  bestaand?: Spoor
): Promise<{ ok: true; stand: WagenStand } | { ok: false; fout: string }> {
  /* Altijd met een vers kaartje en een verse nonce beginnen, en de wagen
     die er al hing legen. Anders stapelt een tweede poging bovenop de
     eerste en bestelt iemand alles dubbel. */
  let spoor = await nieuwSpoor(bestaand);
  spoor = await leeg(spoor);

  let laatste: WooWagen | null = null;
  for (const r of regels) {
    if (r.aantal < 1) continue;
    const res = await praat<WooWagen>("/cart/add-item", {
      methode: "POST",
      spoor,
      body: r.variatieId
        ? { id: r.variatieId, quantity: r.aantal }
        : { id: r.productId, quantity: r.aantal },
    });
    if (!res.ok) return { ok: false, fout: res.fout };
    spoor = res.spoor;
    laatste = res.data;
  }
  if (!laatste) return { ok: false, fout: "Je winkelwagen is leeg." };
  return { ok: true, stand: vormWagen(spoor, laatste) };
}

/** Geeft het adres door, zodat WooCommerce de verzendkosten en de btw kan
 *  uitrekenen. Daarna pas weten we het echte totaal. */
export async function zetAdres(
  spoor: Spoor,
  adres: Adres
): Promise<{ ok: true; stand: WagenStand } | { ok: false; fout: string }> {
  const lijf = { billing_address: adres, shipping_address: verzendadres(adres) };
  const res = await praat<WooWagen>("/cart/update-customer", {
    methode: "POST",
    spoor,
    body: lijf,
  });
  if (!res.ok) return { ok: false, fout: res.fout };
  return { ok: true, stand: vormWagen(res.spoor, res.data) };
}

export async function kiesVerzending(
  spoor: Spoor,
  rateId: string
): Promise<{ ok: true; stand: WagenStand } | { ok: false; fout: string }> {
  const res = await praat<WooWagen>("/cart/select-shipping-rate", {
    methode: "POST",
    spoor,
    body: { package_id: 0, rate_id: rateId },
  });
  if (!res.ok) return { ok: false, fout: res.fout };
  return { ok: true, stand: vormWagen(res.spoor, res.data) };
}

/** De stand opvragen zonder iets te veranderen. */
export async function haalWagen(
  spoor: Spoor
): Promise<{ ok: true; stand: WagenStand } | { ok: false; fout: string }> {
  const res = await praat<WooWagen>("/cart", { spoor });
  if (!res.ok) return { ok: false, fout: res.fout };
  return { ok: true, stand: vormWagen(res.spoor, res.data) };
}

type WooOrder = {
  order_id: number;
  status: string;
  order_key: string;
  payment_result?: {
    payment_status: string;
    redirect_url?: string;
    payment_details?: { key: string; value: string }[];
  };
};

/** Zet de bestelling door. Hierna bestaat de order in WooCommerce.
 *
 *  Het antwoord bevat waar de bezoeker heen moet om te betalen. Bij iDEAL
 *  is dat de bank; die URL komt van de betaalprovider en niet van ons. */
export async function bestel(
  spoor: Spoor,
  adres: Adres,
  betaalmethode: string,
  opmerking: string
): Promise<
  | { ok: true; orderId: number; orderKey: string; betaalUrl: string | null }
  | { ok: false; fout: string }
> {
  const res = await praat<WooOrder>("/checkout", {
    methode: "POST",
    spoor,
    body: {
      billing_address: adres,
      shipping_address: verzendadres(adres),
      customer_note: opmerking,
      payment_method: betaalmethode,
      payment_data: [],
    },
  });
  if (!res.ok) return { ok: false, fout: res.fout };
  return {
    ok: true,
    orderId: res.data.order_id,
    orderKey: res.data.order_key,
    betaalUrl: res.data.payment_result?.redirect_url ?? null,
  };
}

/* --------------------------------------------------------- kortingen */

/** Een kortingscode toepassen. WooCommerce rekent hem zelf na: of hij
 *  bestaat, of hij nog geldig is, of het minimumbedrag gehaald is en of
 *  hij op deze artikelen mag. Wij geven alleen door wat hij zegt; zou ik
 *  het hier nabouwen, dan is het wachten op de dag dat de winkel een
 *  andere korting rekent dan de kassa toont. */
export async function pasCodeToe(
  spoor: Spoor,
  code: string
): Promise<{ ok: true; stand: WagenStand } | { ok: false; fout: string }> {
  const res = await praat<WooWagen>("/cart/apply-coupon", {
    methode: "POST",
    spoor,
    body: { code: code.trim() },
  });
  if (!res.ok) return { ok: false, fout: res.fout };
  return { ok: true, stand: vormWagen(res.spoor, res.data) };
}

/** En er weer af. */
export async function haalCodeWeg(
  spoor: Spoor,
  code: string
): Promise<{ ok: true; stand: WagenStand } | { ok: false; fout: string }> {
  const res = await praat<WooWagen>("/cart/remove-coupon", {
    methode: "POST",
    spoor,
    body: { code: code.trim() },
  });
  if (!res.ok) return { ok: false, fout: res.fout };
  return { ok: true, stand: vormWagen(res.spoor, res.data) };
}
