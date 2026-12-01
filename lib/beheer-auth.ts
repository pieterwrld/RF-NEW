import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

/* ==========================================================================
   Toegang tot het beheerpaneel.

   Eén wachtwoord uit een omgevingsvariabele, en daarna een ondertekend
   cookie. Geen gebruikersbeheer: er is één winkel en één beheerder, en een
   half gebouwd inlogsysteem is onveiliger dan dit.

   Het cookie bevat alleen een vervaldatum en een handtekening daarover. Er
   zit dus niets geheims in, en zonder het servergeheim kan niemand er een
   geldige van maken.
   ========================================================================== */

const COOKIE = "rf_beheer";
const DUUR = 60 * 60 * 12; // twaalf uur

function geheim(): string {
  const s = process.env.BEHEER_SECRET;
  if (!s) throw new Error("BEHEER_SECRET ontbreekt");
  return s;
}

function teken(waarde: string): string {
  return createHmac("sha256", geheim()).update(waarde).digest("base64url");
}

/** Vergelijkt zonder dat de looptijd iets over het antwoord verraadt. */
function gelijk(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ba.length !== bb.length) return false;
  return timingSafeEqual(ba, bb);
}

export function wachtwoordKlopt(ingevoerd: string): boolean {
  const echt = process.env.BEHEER_WACHTWOORD;
  if (!echt) return false;
  return gelijk(ingevoerd, echt);
}

export async function zetSessie(): Promise<void> {
  const tot = String(Date.now() + DUUR * 1000);
  const jar = await cookies();
  jar.set(COOKIE, `${tot}.${teken(tot)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: DUUR,
  });
}

export async function wisSessie(): Promise<void> {
  const jar = await cookies();
  jar.delete(COOKIE);
}

export async function isIngelogd(): Promise<boolean> {
  try {
    const rauw = (await cookies()).get(COOKIE)?.value;
    if (!rauw) return false;
    const [tot, handtekening] = rauw.split(".");
    if (!tot || !handtekening) return false;
    if (!gelijk(handtekening, teken(tot))) return false;
    return Number(tot) > Date.now();
  } catch {
    return false;
  }
}
