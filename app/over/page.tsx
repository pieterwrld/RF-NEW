import Link from "next/link";
import { Hulp, InfoBody } from "@/components/Info";
import { getCatalog, navCats, toCard } from "@/lib/catalog";
import { catBeeld, merkBeeld } from "@/lib/beeld";
import { Clock, Hanger, Shield, Truck } from "@/components/icons";

export const metadata = {
  title: "Over Ryanfashion",
  description:
    "Wie wij zijn, hoe wij inkopen en waarom alles wat je hier ziet gewoon in ons magazijn ligt.",
};

export const revalidate = 3600;

const CIJFERS = [
  { Icoon: Hanger, getal: "800+", tekst: "artikelen op voorraad" },
  { Icoon: Truck, getal: "Morgen", tekst: "in huis bij bestellen voor 17:00" },
  { Icoon: Clock, getal: "9–22", tekst: "elke dag bereikbaar" },
  { Icoon: Shield, getal: "100%", tekst: "gecontroleerd op echtheid" },
];

export default async function Over() {
  const [{ products }, cats] = await Promise.all([getCatalog(), navCats(4)]);
  const merken = [...new Set(products.map((p) => p.brand).filter(Boolean))].slice(0, 8);
  /* Drie artikelen uit drie verschillende hoeken van de winkel. Pak je
     gewoon de eerste drie, dan staan er drie sneakers naast elkaar. */
  const gezien = new Set<string>();
  const uitgelicht = products
    .filter((p) => {
      if (!p.inStock || !p.images[0]) return false;
      const hoek = p.cats.find((c) => !["heren", "dames", "kids", "sale", "nieuw"].includes(c)) ?? "";
      if (gezien.has(hoek)) return false;
      gezien.add(hoek);
      return true;
    })
    .slice(0, 3)
    .map(toCard);

  return (
    <>
      {/* ------------------------------------------------------------- kop */}
      <header className="border-b border-line pt-[var(--kop-h)]">
        <div className="wrap grid gap-8 py-10 sm:py-14 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-14">
          <div>
            <p className="micro text-mute">Over Ryanfashion</p>
            <h1 className="display mt-3 text-[clamp(2rem,6.5vw,3.6rem)] leading-[1.0]">
              Merkkleding uit eigen voorraad
            </h1>
            <p className="mt-5 max-w-[56ch] text-[15px] leading-relaxed text-mute">
              Wij zijn geen tussenpersoon en geen dropshipper. Wat je hier ziet ligt in ons eigen
              magazijn, is gecontroleerd en gaat vandaag nog de deur uit. Dat is het hele verhaal,
              en het is precies waarom je morgen je pakket hebt.
            </p>
            <div className="mt-7 flex flex-wrap gap-2.5">
              <Link
                href="/collectie"
                className="inline-flex h-12 items-center rounded-xl bg-bos px-6 text-[14px] font-semibold text-white transition hover:bg-bos-2"
              >
                Bekijk de collectie
              </Link>
              <Link
                href="/merken"
                className="inline-flex h-12 items-center rounded-xl border border-line px-6 text-[14px] font-semibold transition hover:border-bos"
              >
                Alle merken
              </Link>
            </div>
          </div>

          {/* Drie artikelen uit de eigen voorraad; geen geleende sfeerfoto's. */}
          <div className="grid grid-cols-3 gap-2.5">
            {uitgelicht.map((p, i) => (
              <Link
                key={p.slug}
                href={`/product/${p.slug}`}
                className={`overflow-hidden rounded-xl bg-surf-2 ${i === 1 ? "mt-6" : ""}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.images[0]?.c}
                  alt={`${p.brand} ${p.name}`}
                  className="aspect-[3/4] w-full object-cover transition duration-700 hover:scale-[1.04]"
                  loading="eager"
                />
              </Link>
            ))}
          </div>
        </div>
      </header>

      {/* ---------------------------------------------------------- cijfers */}
      <ul className="wrap grid gap-x-8 gap-y-6 border-b border-line py-9 sm:grid-cols-2 lg:grid-cols-4">
        {CIJFERS.map(({ Icoon, getal, tekst }) => (
          <li key={tekst} className="flex items-start gap-3.5">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-surf-2">
              <Icoon className="h-5 w-5 stroke-bos" />
            </span>
            <span>
              <span className="display-500 block text-[20px] leading-tight">{getal}</span>
              <span className="block text-[13px] text-mute">{tekst}</span>
            </span>
          </li>
        ))}
      </ul>

      <InfoBody>
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
          <section>
            <h2 className="display text-[clamp(1.4rem,3.5vw,2rem)]">Hoe wij inkopen</h2>
            <div className="mt-4 space-y-3.5 text-[15px] leading-relaxed text-mute">
              <p>
                Wij kopen per partij in, rechtstreeks en zonder tussenschakels. Daardoor ligt onze
                prijs lager dan in de winkelstraat, en daardoor is onze collectie ook steeds anders:
                wat weg is, is meestal weg.
              </p>
              <p>
                Elk artikel wordt bij binnenkomst nagelopen op echtheid en op staat voordat het
                online komt. Vinden we iets dat niet klopt, dan gaat het terug naar de leverancier
                en niet in de webshop.
              </p>
            </div>
          </section>

          <section>
            <h2 className="display text-[clamp(1.4rem,3.5vw,2rem)]">Hoe wij versturen</h2>
            <div className="mt-4 space-y-3.5 text-[15px] leading-relaxed text-mute">
              <p>
                Bestel je op een werkdag vóór 17:00 uur, dan gaat je pakket dezelfde dag nog weg.
                Verzekerd, met track &amp; trace, en in Nederland doorgaans de volgende dag bij je
                voor de deur.
              </p>
              <p>
                Klopt er iets niet, dan horen we dat liever meteen dan via een omweg. We zijn elke
                dag bereikbaar van 9:00 tot 22:00 en antwoorden meestal binnen het uur.
              </p>
            </div>
          </section>
        </div>

        {/* ------------------------------------------------------ afdelingen */}
        <section className="mt-12">
          <h2 className="display text-[clamp(1.4rem,3.5vw,2rem)]">Waar je kunt kijken</h2>
          <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {cats.map((c) => (
              <li key={c.slug}>
                <Link href={`/collectie?cat=${c.slug}`} className="group block">
                  <span className="block overflow-hidden rounded-xl bg-surf-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={catBeeld(c.slug)}
                      alt=""
                      aria-hidden
                      className="aspect-[4/5] w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                      loading="lazy"
                    />
                  </span>
                  <span className="mt-2 block text-[14px] font-medium">{c.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* ----------------------------------------------------------- merken */}
        <section className="mt-12">
          <h2 className="display text-[clamp(1.4rem,3.5vw,2rem)]">Merken die we voeren</h2>
          <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {merken.map((m) => (
              <li key={m}>
                <Link href={`/collectie?merk=${encodeURIComponent(m)}`} className="group block">
                  <span className="block overflow-hidden rounded-xl bg-surf-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={merkBeeld(m)}
                      alt=""
                      aria-hidden
                      className="aspect-square w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                      loading="lazy"
                    />
                  </span>
                  <span className="mt-2 block text-[14px] font-medium">{m}</span>
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/merken" className="mt-5 inline-block text-[14px] font-medium underline">
            Bekijk alle merken
          </Link>
        </section>

        <Hulp tekst="Op zoek naar iets wat je hier niet ziet? Mail ons gerust; we weten vaak wat er binnenkomt." />
      </InfoBody>
    </>
  );
}
