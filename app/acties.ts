"use server";

import { revalidateTag } from "next/cache";
import { voegToe, WACHTLIJST_TAG } from "@/lib/wachtlijst";

/* ==========================================================================
   Handelingen die een bezoeker zelf doet. Nu alleen de wachtlijst: laat
   het me weten als deze maat terug is.
   ========================================================================== */

export type MeldUit = { ok: boolean; bericht: string };

/* Een adres hoeft hier niet tot op de letter gecontroleerd te worden; het
   gaat erom dat er geen onzin in de lijst komt die niemand kan mailen. */
const EMAIL = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

export async function meldVoorMaat(
  _vorige: MeldUit | null,
  formulier: FormData
): Promise<MeldUit> {
  const email = String(formulier.get("email") ?? "").trim();
  const product = String(formulier.get("product") ?? "").trim();
  const artikel = String(formulier.get("artikel") ?? "").trim();
  const klant = String(formulier.get("klant") ?? "").trim();
  const maat = String(formulier.get("maat") ?? "").trim();

  if (!product) return { ok: false, bericht: "Er ging iets mis. Probeer het nog eens." };
  if (klant.length < 2 || klant.length > 80) {
    return { ok: false, bericht: "Vul je naam in." };
  }
  if (!EMAIL.test(email) || email.length > 160) {
    return { ok: false, bericht: "Vul een geldig e-mailadres in." };
  }

  const uitslag = await voegToe({
    product,
    artikel,
    maat,
    klant,
    email,
    op: new Date().toISOString(),
  });

  if (uitslag === "geen-opslag") {
    return { ok: false, bericht: "Aanmelden lukt nu even niet. Probeer het later opnieuw." };
  }
  revalidateTag(WACHTLIJST_TAG);
  return {
    ok: true,
    bericht:
      uitslag === "al-bekend"
        ? "Je staat al op de lijst. We mailen je zodra hij er is."
        : "Gelukt. We mailen je zodra hij er weer is.",
  };
}
