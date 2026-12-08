"use server";

import { maakTestartikel, verwijderTestartikel } from "@/lib/woo-beheer";

import { revalidatePath, revalidateTag } from "next/cache";
import { haalEnBewaarKleuren, KLEUREN_TAG } from "@/lib/kleuren";
import { vergeetCatalogus, wachtOpVersGeheugen } from "@/lib/woo";
import { redirect } from "next/navigation";
import { isIngelogd, wachtwoordKlopt, wisSessie, zetSessie } from "@/lib/beheer-auth";
import { bewaarInhoud, getBeheerd, INHOUD_TAG, type Beheerd, type Maattabel } from "@/lib/inhoud";
import { verwijder, WACHTLIJST_TAG } from "@/lib/wachtlijst";

/* ==========================================================================
   De handelingen van het beheerpaneel.

   Elke actie leest eerst het hele document, past er een deel van aan en
   schrijft het geheel terug. Dat is traag op papier maar hier precies goed:
   het document is klein, en zo kan een half opgeslagen formulier nooit de
   rest van de inhoud wissen.
   ========================================================================== */

async function eisToegang() {
  if (!(await isIngelogd())) redirect("/beheer/inloggen");
}

/** Slaat op en maakt de cache ongeldig, zodat de site de wijziging meteen
 *  toont zonder nieuwe build. */
async function bewaar(wijzig: (d: Beheerd) => Beheerd) {
  await eisToegang();
  const huidig = await getBeheerd();
  await bewaarInhoud(wijzig({ ...huidig }));
  revalidateTag(INHOUD_TAG);
}

/* ------------------------------------------------------------- inloggen */

export async function inloggen(_vorige: string | null, form: FormData): Promise<string | null> {
  const ingevoerd = String(form.get("wachtwoord") ?? "");
  if (!wachtwoordKlopt(ingevoerd)) return "Dat wachtwoord klopt niet.";
  await zetSessie();
  redirect("/beheer");
}

export async function uitloggen() {
  await wisSessie();
  redirect("/beheer/inloggen");
}

/* -------------------------------------------------------------- teksten */

/** De sectiekoppen. Het formulier stuurt velden als `sectie.collectie.kop`,
 *  zodat er maar één actie nodig is voor de hele pagina. */
export async function bewaarTeksten(form: FormData) {
  await bewaar((d) => {
    const secties: Record<string, { eyebrow: string; kop: string; lead?: string }> = {
      ...(d.secties ?? {}),
    };
    for (const [naam, waarde] of form.entries()) {
      const m = /^sectie\.([\w-]+)\.(eyebrow|kop|lead)$/.exec(naam);
      if (!m) continue;
      const [, sleutel, veld] = m;
      const rij = secties[sleutel] ?? { eyebrow: "", kop: "" };
      secties[sleutel] = { ...rij, [veld]: String(waarde) };
    }
    return { ...d, secties };
  });
}

/** De hero-slides. */
export async function bewaarHero(form: FormData) {
  await bewaar((d) => {
    const hero: Beheerd["hero"] = [];
    for (let i = 0; form.has(`hero.${i}.titel`); i++) {
      hero.push({
        img: String(form.get(`hero.${i}.img`) ?? ""),
        eyebrow: String(form.get(`hero.${i}.eyebrow`) ?? ""),
        titel: String(form.get(`hero.${i}.titel`) ?? ""),
        sub: String(form.get(`hero.${i}.sub`) ?? ""),
        cta: String(form.get(`hero.${i}.cta`) ?? ""),
        href: String(form.get(`hero.${i}.href`) ?? ""),
        label: String(form.get(`hero.${i}.label`) ?? ""),
        glans: String(form.get(`hero.${i}.glans`) ?? ""),
        cta2: String(form.get(`hero.${i}.cta2`) ?? ""),
        href2: String(form.get(`hero.${i}.href2`) ?? ""),
      });
    }
    return hero.length ? { ...d, hero } : d;
  });
}

/** Over ons en de servicepunten. */
export async function bewaarOver(form: FormData) {
  await bewaar((d) => {
    const usps: Beheerd["usps"] = [];
    for (let i = 0; form.has(`usp.${i}.titel`); i++) {
      usps.push({
        icoon: String(form.get(`usp.${i}.icoon`) ?? "truck"),
        titel: String(form.get(`usp.${i}.titel`) ?? ""),
        tekst: String(form.get(`usp.${i}.tekst`) ?? ""),
      });
    }
    return {
      ...d,
      over: {
        kop: {
          dun: String(form.get("over.kop.dun") ?? ""),
          vet: String(form.get("over.kop.vet") ?? ""),
        },
        lead: String(form.get("over.lead") ?? ""),
        tekst: String(form.get("over.tekst") ?? ""),
        slot: String(form.get("over.slot") ?? ""),
        foto: String(form.get("over.foto") ?? ""),
      },
      ...(usps.length ? { usps } : {}),
    };
  });
}

/* ---------------------------------------------------------- maattabellen */

/** Eén tabel opslaan. De rijen komen binnen als platte tekst: één regel per
 *  maat, waarden gescheiden door een puntkomma. Dat typt sneller dan een
 *  raster met losse velden, en plakken vanuit een spreadsheet werkt ook. */
export async function bewaarMaattabel(form: FormData) {
  const sleutel = String(form.get("sleutel") ?? "").trim();
  if (!sleutel) return;

  await bewaar((d) => {
    const kolommen = String(form.get("kolommen") ?? "")
      .split(";")
      .map((s) => s.trim())
      .filter(Boolean);

    const rijen = String(form.get("rijen") ?? "")
      .split("\n")
      .map((r) => r.split(";").map((c) => c.trim()))
      .filter((r) => r.some(Boolean));

    const tabel: Maattabel = {
      naam: String(form.get("naam") ?? sleutel),
      kolommen,
      rijen,
      toelichting: String(form.get("toelichting") ?? "") || undefined,
    };

    return { ...d, maattabellen: { ...(d.maattabellen ?? {}), [sleutel]: tabel } };
  });
}

export async function verwijderMaattabel(form: FormData) {
  const sleutel = String(form.get("sleutel") ?? "");
  await bewaar((d) => {
    const tabellen = { ...(d.maattabellen ?? {}) };
    delete tabellen[sleutel];
    return { ...d, maattabellen: tabellen };
  });
}

/** Koppelt een losse productslug aan een maattabel, zodat dat ene artikel
 *  afwijkt van wat zijn categorie zegt. */
export async function koppelProductMaat(form: FormData) {
  const slug = String(form.get("slug") ?? "").trim();
  const tabel = String(form.get("tabel") ?? "").trim();
  if (!slug) return;

  await bewaar((d) => {
    const koppeling = { ...(d.maatPerProduct ?? {}) };
    if (tabel) koppeling[slug] = tabel;
    else delete koppeling[slug];
    return { ...d, maatPerProduct: koppeling };
  });
}

/* ------------------------------------------------------------- volgorde */

/** Handmatige volgorde voor een categorie: productslugs, één per regel.
 *  Wat er niet in staat komt er in de normale volgorde achteraan. */
export async function bewaarVolgorde(form: FormData) {
  const cat = String(form.get("cat") ?? "").trim();
  if (!cat) return;

  await bewaar((d) => {
    const slugs = String(form.get("slugs") ?? "")
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    const volgorde = { ...(d.volgorde ?? {}) };
    if (slugs.length) volgorde[cat] = slugs;
    else delete volgorde[cat];
    return { ...d, volgorde };
  });
}

/* ---------------------------------------------------------- wachtlijst */

/** Strept iemand van de wachtlijst, bijvoorbeeld nadat je hem gemaild
 *  hebt. Er is geen ongedaan maken; de lijst is een werklijst, geen
 *  archief. */
export async function schrapAanmelding(formulier: FormData) {
  await eisToegang();
  const email = String(formulier.get("email") ?? "");
  const product = String(formulier.get("product") ?? "");
  const maat = String(formulier.get("maat") ?? "");
  if (!email || !product) return;
  await verwijder(email, product, maat);
  revalidateTag(WACHTLIJST_TAG);
}

/* ------------------------------------------------------- catalogus vers */

/** Gooit de opgeslagen catalogus weg, zodat de site hem opnieuw bij
 *  WooCommerce ophaalt. Nodig als je daar net een prijs of de voorraad
 *  hebt aangepast en niet een uur wil wachten.
 *
 *  Dit raakt WooCommerce zelf niet aan: we vergeten alleen wat we wisten. */
export async function versCatalogus() {
  await eisToegang();
  revalidateTag("catalogus");
}

/* ------------------------------------------------------- kleurgroepen */

/** Haalt de kleurgroepen opnieuw op bij WooCommerce.
 *
 *  Nodig zodra er in de plugin Kleurgroepen iets is bijgewerkt: anders
 *  loopt de winkel tot vier uur achter, of tot de nacht. Het kost een
 *  paar minuten, want de groepen staan nergens in een API en worden van
 *  de pagina's zelf gelezen; lib/kleuren.ts legt uit waarom.
 *
 *  Lukt het niet, dan blijft de vorige lijst gewoon staan. */
export async function versKleuren() {
  await eisToegang();
  const uit = await haalEnBewaarKleuren();
  if (uit.ok) {
    await wachtOpVersGeheugen();
    revalidateTag(KLEUREN_TAG);
    revalidateTag("catalogus");
    vergeetCatalogus();
  } else {
    console.warn("[beheer] kleurgroepen niet bijgewerkt:", uit.reden);
  }
  revalidatePath("/beheer/koppeling");
}

/* -------------------------------------------------------- testartikel */

/** Zet een artikel van één euro in de winkel om één echte bestelling mee
 *  te doen. Het staat niet tussen je gewone artikelen; via de link is het
 *  wel gewoon te bestellen. */
export async function zetTestartikel() {
  const r = await maakTestartikel();
  if (!r.ok) console.warn("[testartikel]", r.fout);
  revalidateTag("catalogus");
  revalidatePath("/beheer/koppeling");
}

/** En weer weg. Gaat naar de prullenbak van WordPress, zodat een
 *  bestelling die ernaar verwijst leesbaar blijft. */
export async function weghalenTestartikel(form: FormData) {
  const id = Number(form.get("id"));
  if (Number.isFinite(id) && id > 0) {
    const r = await verwijderTestartikel(id);
    if (!r.ok) console.warn("[testartikel]", r.fout);
  }
  revalidateTag("catalogus");
  revalidatePath("/beheer/koppeling");
}
