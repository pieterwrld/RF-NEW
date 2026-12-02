import "server-only";

/* ==========================================================================
   De beheerkant van WooCommerce.

   Dit is de andere API dan die van de winkel zelf: `wc/v3` in plaats van
   `wc/store/v1`. Die vraagt om een sleutel, en met die sleutel kun je
   lezen wat een bezoeker nooit te zien krijgt: welke webhooks er staan,
   welke betaalmethodes aan staan, en wat de verzendzones kosten.

   Daar is dit voor. Niet om er iets te veranderen: als er iets mis is in
   WooCommerce, dan hoor je dat te zien en zelf te beslissen. Een pagina
   die stilletjes instellingen bijwerkt is een pagina die je niet meer
   vertrouwt.

   De sleutel staat in de omgevingsvariabelen van Vercel, niet in de
   code.
   ========================================================================== */

const BASIS = "https://ryanfashionshop.com/wp-json/wc/v3";

export type Uitkomst<T> = { ok: true; data: T } | { ok: false; fout: string };

function sleutel(): string | null {
  const k = process.env.WOO_KEY;
  const s = process.env.WOO_SECRET;
  if (!k || !s) return null;
  return "Basic " + Buffer.from(`${k}:${s}`).toString("base64");
}

async function haal<T>(pad: string): Promise<Uitkomst<T>> {
  const auth = sleutel();
  if (!auth) return { ok: false, fout: "Er staat geen WooCommerce-sleutel ingesteld." };
  try {
    const res = await fetch(`${BASIS}/${pad}`, {
      headers: { Authorization: auth, accept: "application/json" },
      cache: "no-store",
    });
    if (res.status === 401) {
      return { ok: false, fout: "De sleutel wordt geweigerd. Controleer hem in WooCommerce." };
    }
    if (!res.ok) return { ok: false, fout: `WooCommerce gaf ${res.status} op ${pad}.` };
    return { ok: true, data: (await res.json()) as T };
  } catch (e) {
    console.warn("[woo-beheer]", pad, e);
    return { ok: false, fout: "WooCommerce is even niet bereikbaar." };
  }
}

/* ----------------------------------------------------------- webhooks */

export type Webhook = {
  id: number;
  name: string;
  status: string;
  topic: string;
  delivery_url: string;
  date_modified_gmt: string;
};

export const haalWebhooks = () => haal<Webhook[]>("webhooks?per_page=100");

export type Levering = {
  id: number;
  response_code: string;
  response_message: string;
  date_created_gmt: string;
  duration: string;
};

export const haalLeveringen = (webhookId: number) =>
  haal<Levering[]>(`webhooks/${webhookId}/deliveries?per_page=5`);

/* ------------------------------------------------------ betaalmethodes */

export type Gateway = {
  id: string;
  title: string;
  description: string;
  enabled: boolean;
  method_title: string;
};

export const haalGateways = () => haal<Gateway[]>("payment_gateways");

/* ---------------------------------------------------------- verzending */

export type Zone = { id: number; name: string };
export type Methode = {
  id: number;
  method_id: string;
  method_title: string;
  enabled: boolean;
  settings: Record<string, { value: string; label?: string }>;
};

export const haalZones = () => haal<Zone[]>("shipping/zones");
export const haalZoneMethodes = (id: number) => haal<Methode[]>(`shipping/zones/${id}/methods`);

/* ------------------------------------------------------------ orders */

export type Order = {
  id: number;
  number: string;
  /** De sleutel die WooCommerce bij elke bestelling bewaart. Zonder die
   *  sleutel kan niemand met alleen een nummer een bestelling van een
   *  ander openen. */
  order_key: string;
  status: string;
  total: string;
  currency: string;
  payment_method: string;
  payment_method_title: string;
  transaction_id: string;
  date_created_gmt: string;
  date_paid_gmt: string | null;
  billing: { first_name: string; last_name: string; email: string };
  created_via: string;
  line_items: { name: string; quantity: number }[];
};

/** De laatste bestellingen, om te zien of er een betaald binnenkomt. */
export const haalOrders = (n = 10) =>
  haal<Order[]>(`orders?per_page=${n}&orderby=date&order=desc`);

/** Eén bestelling, op nummer. Voor de bedankpagina. */
export const haalOrder = (id: number) => haal<Order>(`orders/${id}`);
