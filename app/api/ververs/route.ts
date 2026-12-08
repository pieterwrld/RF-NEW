import { createHmac, timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { after, NextResponse } from "next/server";
import { haalEnBewaarVoorraad, voorraadLeeftijd, VOORRAAD_TAG } from "@/lib/voorraad";
import { haalEnBewaarKleuren, kleurenLeeftijd, KLEUREN_TAG } from "@/lib/kleuren";
import { vergeetCatalogus, wachtOpVersGeheugen } from "@/lib/woo";

/* ==========================================================================
   Verversen op commando.

   De catalogus wordt elk uur opnieuw opgehaald. Dat is prima voor een
   etalage, maar niet als je in WooCommerce een prijs aanpast en wil zien
   dat het klopt. Dit adres gooit de cache weg, en bij het eerstvolgende
   bezoek staat alles er weer vers op.

   Twee manieren om het aan te roepen:

   1. Met de hand, vanuit het beheerpaneel. Eén knop.

   2. Vanzelf, met een webhook in WooCommerce. In WordPress onder
      WooCommerce → Instellingen → Geavanceerd → Webhooks een hook maken
      op "Product bijgewerkt" met dit adres als afleverings-URL. Dan is
      een prijswijziging binnen seconden zichtbaar. Dat is een instelling
      in de beheerschermen; er hoeft niets aan de site zelf te veranderen.

   Over het geheim: WooCommerce stuurt dat niet mee als tekst. Het
   ondertekent de inhoud ermee en zet die handtekening in de kop
   `x-wc-webhook-signature`, als HMAC-SHA256 in base64. Daarom kijken we
   naar die handtekening en niet naar een geheim in de URL. Dat is ook
   veiliger: het geheim staat dan nergens in een adres of een logregel.

   Met de hand aanroepen kan nog steeds met `?geheim=`, want dat is
   makkelijk om te testen.

   Staat er geen geheim ingesteld, dan weigert dit adres dienst in plaats
   van open te staan.
   ========================================================================== */

export const dynamic = "force-dynamic";
/* De voorraadlijst bijwerken gebeurt hieronder na het antwoord aan de
   webhook, en duurt een halve tot een hele minuut. Vijf minuten dus, om
   dezelfde reden als in /api/voorraad. */
export const maxDuration = 300;

function gelijk(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/** Met de hand: het geheim in de URL of in een eigen kop. */
function magHandmatig(req: Request, geheim: string): boolean {
  const uitUrl = new URL(req.url).searchParams.get("geheim");
  const uitKop = req.headers.get("x-ververs-geheim");
  return (!!uitUrl && gelijk(uitUrl, geheim)) || (!!uitKop && gelijk(uitKop, geheim));
}

/** Vanuit WooCommerce: de handtekening over de inhoud moet kloppen. */
function magWebhook(handtekening: string, lijf: string, geheim: string): boolean {
  const eigen = createHmac("sha256", geheim).update(lijf, "utf8").digest("base64");
  return gelijk(handtekening, eigen);
}

/** Hoe vaak we de voorraadlijst hoogstens opnieuw ophalen. Wie twintig
 *  producten achter elkaar bijwerkt, stuurt twintig webhooks; dan hoeft
 *  die halve minuut niet twintig keer. */
const RUST = 2 * 60 * 1000;

/** En hoe vaak we de kleurgroepen opnieuw van de winkel lezen. Dat kost
 *  een paar minuten en er verandert bijna nooit iets aan: een nieuwe
 *  prijs maakt geen nieuwe kleur. Eens per vier uur is ruim genoeg, en
 *  's nachts gaat de cron er nog een keer overheen. Moet het meteen,
 *  dan is er /api/kleuren?geheim=... */
const RUST_KLEUREN = 4 * 60 * 60 * 1000;

/** De maten die op voorraad liggen, als die lijst oud genoeg is. */
async function versVoorraad() {
  try {
    const leeftijd = await voorraadLeeftijd();
    if (leeftijd !== null && leeftijd < RUST) return;
    const uit = await haalEnBewaarVoorraad();
    if (uit.ok) {
      await wachtOpVersGeheugen();
      revalidateTag(VOORRAAD_TAG);
      revalidateTag("catalogus");
      vergeetCatalogus();
      console.log(`[ververs] voorraad per maat bijgewerkt: ${uit.aantal} varianten in ${uit.duur} ms`);
    }
  } catch (e) {
    console.warn("[ververs] voorraad per maat niet bijgewerkt:", e);
  }
}

/** En de kleurgroepen, veel minder vaak; lib/kleuren.ts legt uit waarom
 *  dat een paar minuten kost. */
async function versKleuren() {
  try {
    const leeftijd = await kleurenLeeftijd();
    if (leeftijd !== null && leeftijd < RUST_KLEUREN) return;
    const uit = await haalEnBewaarKleuren();
    if (uit.ok) {
      await wachtOpVersGeheugen();
      revalidateTag(KLEUREN_TAG);
      revalidateTag("catalogus");
      vergeetCatalogus();
      console.log(
        `[ververs] kleurgroepen bijgewerkt: ${uit.aantal} groepen over ${uit.artikelen} artikelen in ${uit.duur} ms`
      );
    }
  } catch (e) {
    console.warn("[ververs] kleurgroepen niet bijgewerkt:", e);
  }
}

function ververs() {
  revalidateTag("catalogus");
  vergeetCatalogus();

  /* En daarna, als de webhook al antwoord heeft gehad, de lijst met maten
     die op voorraad liggen. Die kan niet in de pagina zelf worden
     opgehaald; lib/voorraad.ts legt uit waarom. */
  after(async () => {
    /* Allebei in een eigen functie, met opzet. Stond het tweede stuk
       gewoon onder het eerste, dan zou `return` uit het eerste stuk ook
       het tweede overslaan: is de voorraad net ververst, dan waren de
       kleuren nooit meer aan de beurt geweest. */
    await versVoorraad();
    await versKleuren();
  });

  return NextResponse.json({
    ok: true,
    ververst: "catalogus",
    op: new Date().toISOString(),
  });
}

/** WooCommerce stuurt een webhook als POST, ondertekend met het geheim.
 *
 *  Twee manieren worden geaccepteerd, en als de ene niet opgaat wordt de
 *  andere alsnog geprobeerd. Dat is niet slordig maar met opzet: je kunt
 *  het geheim in het Geheim-veld van de webhook zetten, of in de URL, en
 *  allebei hoort te werken. Eerst viel hij om zodra de handtekening er
 *  wel was maar niet klopte, ook als het geheim gewoon in de URL stond.
 *  Dat kostte een avond zoeken naar een fout die er niet was. */
export async function POST(req: Request) {
  const geheim = process.env.VERVERS_GEHEIM;
  if (!geheim) {
    return NextResponse.json({ ok: false, reden: "geen geheim ingesteld" }, { status: 401 });
  }

  const handtekening = req.headers.get("x-wc-webhook-signature");
  const viaUrl = magHandmatig(req, geheim);
  let viaHandtekening = false;
  if (handtekening) {
    const lijf = await req.text();
    viaHandtekening = magWebhook(handtekening, lijf, geheim);
  }

  if (!viaUrl && !viaHandtekening) {
    /* In het log van Vercel is dan te zien wat er binnenkwam, zonder dat
       er een geheim in belandt. */
    console.warn(
      "[ververs] geweigerd:",
      handtekening ? "handtekening aanwezig maar klopt niet" : "geen handtekening",
      "| geheim in url:",
      new URL(req.url).searchParams.has("geheim"),
      "| afzender:",
      req.headers.get("x-wc-webhook-source") ?? "onbekend",
      "| programma:",
      req.headers.get("user-agent") ?? "onbekend",
      "| vanaf:",
      req.headers.get("x-forwarded-for") ?? "onbekend",
      "| levering:",
      req.headers.get("x-wc-webhook-delivery-id") ?? "geen",
      "| onderwerp:",
      req.headers.get("x-wc-webhook-topic") ?? "geen"
    );
    return NextResponse.json(
      { ok: false, reden: "geen toegang", tip: "zet het geheim in het Geheim-veld van de webhook of achter ?geheim= in de URL" },
      { status: 401 }
    );
  }
  return ververs();
}

/** Met de hand aanroepen kan ook, dat is makkelijker om te testen. */
export async function GET(req: Request) {
  const geheim = process.env.VERVERS_GEHEIM;
  if (!geheim || !magHandmatig(req, geheim)) {
    return NextResponse.json({ ok: false, reden: "geen toegang" }, { status: 401 });
  }
  return ververs();
}
