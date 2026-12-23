import Link from "next/link";
import { notFound } from "next/navigation";
import Gallery from "@/components/Gallery";
import BuyPanel from "@/components/BuyPanel";
import Kleurkiezer, { type KleurKeuze } from "@/components/Kleurkiezer";
import Accordion from "@/components/Accordion";
import Collecties, { type CatTab, type PoolItem } from "@/components/Collecties";
import Seen from "@/components/Seen";
import Reveal from "@/components/Reveal";
import Trust from "@/components/Trust";
import TikTok from "@/components/TikTok";
import {
  GeenAntwoord,
  TrustpilotBalk,
  UspLijst,
  Voorraad,
  Kwaliteit,
  VRAGEN,
  VragenKop,
} from "@/components/ProductExtra";
import { content, getCatalog, merkTegels, toCard, type Product } from "@/lib/catalog";
import { haalArtikel, maatVoorraad } from "@/lib/woo";
import { getTikTok } from "@/lib/tiktok";
import { discount, euro, stripBrand } from "@/lib/format";
import { maatSleutel } from "@/lib/maat";

export const dynamicParams = true;

export async function generateStaticParams() {
  /* Alleen de eerste paar vooraf bouwen. Elke pagina die hier bij komt is
     tijdens de bouw een extra ronde langs de winkel, en die staat op
     gedeelde hosting. De rest wordt bij het eerste bezoek gemaakt en
     daarna net zo goed bewaard. */
  const { products } = await getCatalog();
  return products.slice(0, 12).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { products } = await getCatalog();
  const p = products.find((x) => x.slug === slug) ?? (await haalArtikel(slug));
  if (!p) return { title: "Niet gevonden" };
  const titel = `${p.brand} ${stripBrand(p.name, p.brand)}`.trim();
  const omschrijving =
    p.desc?.slice(0, 160) ||
    `${titel} bij Ryanfashion. Voor 17:00 besteld is morgen in huis, gratis verzending vanaf € 250.`;
  return {
    title: titel,
    description: omschrijving,
    /* Eén adres per artikel. Zonder dit ziet Google /product/x en
       /product/x?iets als twee pagina's met dezelfde inhoud, en kiest hij
       zelf welke hij toont. */
    alternates: { canonical: `/product/${p.slug}` },
    openGraph: {
      type: "website",
      title: titel,
      description: omschrijving,
      url: `/product/${p.slug}`,
      images: p.images[0]?.s ? [{ url: p.images[0].s }] : undefined,
    },
  };
}

/** Categorieën die eerder een etiket zijn dan een afdeling; die horen niet
 *  als tabblad onder een product. */
const LABELS = new Set(["nieuw", "bestsellers", "sale", "kleding", "accessories"]);

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  /* De voorraad per maat staat niet in de catalogus, alleen op de
     varianten. Dat is één extra verzoek, hier naast de rest opgehaald in
     plaats van erachteraan. */
  const [{ products, facets }, tiktok, merken, perMaat] = await Promise.all([
    getCatalog(),
    getTikTok(),
    merkTegels(16),
    maatVoorraad(slug),
  ]);
  /* Staat het artikel niet in de catalogus, dan halen we het los op. Dat
     is het geval bij een artikel dat net is toegevoegd en bij een artikel
     dat bewust buiten de etalage is gehouden. */
  const p = products.find((x) => x.slug === slug) ?? (await haalArtikel(slug));
  if (!p) notFound();

  /* De voorraad per maat komt uit twee bronnen, en de pagina mag nooit
     ruimer zijn dan de minst ruime.

     1. `perMaat` hierboven: rechtstreeks bij WooCommerce opgehaald, per
        variant. Dat is de verse stand, maar ging dat verzoek één keer
        mis, dan kwam er niets terug — en dan stonden alle maten gewoon
        te koop, ook de maten die er niet meer zijn. Die pagina bleef
        dan een uur staan.
     2. De catalogus: `matenOpVoorraad` en `maatIds`, uit de bewaarde
        voorraadlijst. Die staat ook onder de kaartjes in de collectie.

     Hieronder liggen ze over elkaar heen: wat WooCommerce zelf zei gaat
     voor, en voor elke maat waarover hij zweeg geldt de catalogus. Zo
     staat op de productpagina nooit een maat te koop die op de kaart al
     uitverkocht is, en reist het variantnummer altijd mee tot in de
     winkelwagen. */
  const liggenEr = new Set(p.matenOpVoorraad.map(maatSleutel));
  const maten: typeof perMaat = {};
  for (const m of p.sizes) {
    const sleutel = maatSleutel(m);
    const id = p.maatIds[sleutel];
    if (id !== undefined) maten[sleutel] = { id, opVoorraad: liggenEr.has(sleutel) };
  }
  for (const [sleutel, stand] of Object.entries(perMaat)) {
    /* Het variantnummer uit de catalogus blijft staan als WooCommerce er
       zelf geen gaf; zonder dat nummer valt de regel bij het afrekenen
       weg. */
    maten[sleutel] = { id: stand.id || (maten[sleutel]?.id ?? stand.id), opVoorraad: stand.opVoorraad };
  }

  /* De productgegevens in de taal die Google leest. Hiermee kan de prijs,
     de voorraad en de merknaam in het zoekresultaat zelf staan in plaats
     van alleen een blauwe link. */
  const gegevens = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${p.brand} ${stripBrand(p.name, p.brand)}`.trim(),
    image: p.images.map((i) => i.s).filter(Boolean),
    description: p.desc || undefined,
    sku: String(p.id),
    brand: p.brand ? { "@type": "Brand", name: p.brand } : undefined,
    offers: {
      "@type": "Offer",
      url: `https://ryanfashionshop.com/product/${p.slug}`,
      priceCurrency: "EUR",
      price: (p.price / 100).toFixed(2),
      availability: p.inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@type": "Organization", name: "Ryanfashion" },
    },
  };

  /* Hetzelfde model in andere kleuren, met de foto en de voorraad uit
     onze eigen catalogus erbij. Welke artikelen bij elkaar horen komt uit
     de plugin Kleurgroepen in WooCommerce; lib/kleuren.ts legt uit hoe we
     daarbij komen. */
  const kleuren: KleurKeuze[] = p.kleuren.map((k) => {
    const zus = products.find((x) => x.slug === k.slug);
    return {
      ...k,
      img: zus?.images[0]?.c ?? "",
      opVoorraad: zus?.inStock ?? true,
      prijs: zus?.price ?? 0,
    };
  });

  const titel = stripBrand(p.name, p.brand);
  const off = discount(p.regular, p.price);
  const cat = p.catNames.find((c) => !["Nieuw", "Bestsellers", "Sale"].includes(c));
  const catSlug = p.cats[p.catNames.indexOf(cat ?? "")] ?? p.cats[0];

  const merkBeeld: Record<string, string> = {};
  for (const m of merken) if (m.img) merkBeeld[m.name] = m.img;

  /* ------------------------------------------------------- ook interessant
     Dezelfde filterbare sectie als op de homepage, maar met een vijver die
     om dit artikel heen is gebouwd: eerst de categorieën waar het zelf in
     zit, dan hetzelfde merk, dan de rest van de afdeling. */
  const vijver = new Map<number, PoolItem>();
  const neem = (lijst: Product[], n: number) => {
    for (const x of lijst.slice(0, n)) {
      if (x.id !== p.id && !vijver.has(x.id)) vijver.set(x.id, { ...toCard(x), cats: x.cats });
    }
  };

  const opVoorraad = products.filter((x) => x.inStock && x.id !== p.id);
  const eigenCats = p.cats.filter((c) => !LABELS.has(c));

  const catTabs: CatTab[] = [];
  for (const c of eigenCats) {
    const naam = facets.cats.find((f) => f.slug === c)?.name;
    const lijst = opVoorraad.filter((x) => x.cats.includes(c));
    if (!naam || lijst.length < 4) continue;
    catTabs.push({ slug: c, label: naam });
    neem(lijst, 14);
  }
  if (p.brand) neem(opVoorraad.filter((x) => x.brand === p.brand), 14);
  for (const b of facets.brands.slice(0, 8)) {
    neem(opVoorraad.filter((x) => x.brand === b.name), 6);
  }

  return (
    <>
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: JSON.stringify(gegevens) }}
      />
    <div className="pt-[calc(var(--kop-h)+20px)]">
      <Seen slug={p.slug} />

      <div className="wrap">
        <nav aria-label="Kruimelpad" className="mb-5 text-[12px] text-mute">
          <Link href="/" className="hover:text-bos">
            Home
          </Link>
          <span className="px-1.5">/</span>
          <Link href={`/collectie?cat=${catSlug}`} className="hover:text-bos">
            {cat ?? "Collectie"}
          </Link>
          <span className="px-1.5">/</span>
          <span className="text-ink">{titel}</span>
        </nav>

        {/* minmax(0,1fr) en min-w-0, anders rekt de veegbare galerij de
            rasterkolom op en loopt de pagina horizontaal over */}
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-12 xl:grid-cols-[minmax(0,1fr)_420px]">
          <div className="min-w-0">
            <Gallery images={p.images} alt={`${p.brand} ${titel}`} />
          </div>

          {/* ------------------------------------------------------ koopblok */}
          <div className="lg:sticky lg:top-[calc(var(--bar-h)+24px)]">
            <TrustpilotBalk
              rating={content.shop.rating}
              customers={content.shop.customers}
            />

            {p.brand && (
              <Link
                href={`/collectie?brand=${encodeURIComponent(p.brand)}`}
                className="micro mt-5 inline-block text-mute hover:text-bos"
              >
                {p.brand}
              </Link>
            )}
            <h1 className="display-500 mt-2 text-[clamp(1.3rem,2.5vw,1.8rem)]">{titel}</h1>

            <div className="tnum mt-4 flex flex-wrap items-baseline gap-3">
              <span className="display text-[30px] text-bos">{euro(p.price)}</span>
              {off > 0 && (
                <>
                  <s className="text-[16px] text-mute">{euro(p.regular)}</s>
                  <span className="knop rounded-full bg-bos px-2.5 py-1 text-[11px] font-bold text-white">
                    {"−" + off + "%"}
                  </span>
                </>
              )}
            </div>
            {off > 0 && (
              <p className="tnum mt-1.5 text-[13px] font-medium text-bos">
                Je bespaart {euro(p.regular - p.price)}
              </p>
            )}

            <Voorraad inStock={p.inStock} lowStock={p.lowStock} />

            <Kleurkiezer kleuren={kleuren} huidig={p.slug} prijsNu={p.price} />

            <BuyPanel
              p={{
                id: p.id,
                slug: p.slug,
                name: titel,
                brand: p.brand,
                img: p.images[0]?.c ?? "",
                price: p.price,
                regular: p.regular,
                sizes: p.sizes,
                sizeKind: p.sizeKind,
                inStock: p.inStock,
                perMaat: maten,
              }}
            />

            <UspLijst usps={content.usps} />

            <div className="mt-7">
              <Accordion
                panels={[
                  {
                    title: "Productinformatie",
                    body: (
                      <>
                        <p>
                          {p.desc ||
                            `${p.brand} ${titel}. Dit artikel valt op maat en wordt compleet met bijbehorende accessoires geleverd.`}
                        </p>
                        <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 text-[13px]">
                          <dt className="text-mute">Merk</dt>
                          <dd>{p.brand || "Ryanfashion"}</dd>
                          <dt className="text-mute">Categorie</dt>
                          <dd>{p.catNames.slice(0, 3).join(", ")}</dd>
                          {p.sizes.length > 0 && (
                            <>
                              <dt className="text-mute">Beschikbare maten</dt>
                              <dd>{p.sizes.join(", ")}</dd>
                            </>
                          )}
                          <dt className="text-mute">Artikelnummer</dt>
                          <dd className="tnum">{p.id}</dd>
                        </dl>
                      </>
                    ),
                  },
                  {
                    title: "Maat en pasvorm",
                    body: (
                      <p>
                        Dit artikel valt op maat. Zit je tussen twee maten in, kies dan de grotere
                        maat. Twijfel je? Mail ons je lengte en gewicht, dan adviseren wij je.
                      </p>
                    ),
                  },
                  {
                    title: "Verzending en levering",
                    body: (
                      <ul className="space-y-1.5">
                        <li>Voor 17:00 uur besteld op werkdagen is de volgende werkdag in huis.</li>
                        <li>Gratis verzending vanaf {"€"}250, daaronder {"€"}9,99 in Nederland.</li>
                        <li>Je ontvangt een track en trace zodra het pakket onderweg is.</li>
                      </ul>
                    ),
                  },
                  {
                    title: "Retourneren en garantie",
                    body: (
                      <ul className="space-y-1.5">
                        <li>14 dagen retour, mits ongedragen en met labels. Je krijgt een tegoedcode.</li>
                        <li>Garantie geldt bij fabricagefouten.</li>
                        <li>Slijtage en verkeerd gebruik vallen buiten de garantie.</li>
                      </ul>
                    ),
                  },
                ]}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Eerst het oordeel van anderen, dan waar wij voor staan, dan het
          bewegende beeld, en pas daarna weer producten. */}
      <Trust
        reviews={content.reviews}
        rating={content.shop.rating}
        customers={content.shop.customers}
      />

      <Kwaliteit
        usps={content.kwaliteit}
        eyebrow={content.secties.kwaliteit.eyebrow}
        kop={content.secties.kwaliteit.kop}
      />

      {tiktok && (
        <TikTok
          p={tiktok}
          eyebrow={content.secties.tiktok.eyebrow}
          kop={content.secties.tiktok.kop}
          lead={content.secties.tiktok.lead ?? ""}
        />
      )}

      {vijver.size > 0 && (
        <Collecties
          pool={[...vijver.values()]}
          cats={catTabs}
          beelden={merkBeeld}
          eyebrow="Misschien ook iets voor jou"
          kop="Anderen bekeken ook"
          lead="Vergelijkbare artikelen uit dezelfde categorie en van hetzelfde merk."
        />
      )}

      {/* ------------------------------------------------------------- vragen */}
      <section className="wrap pt-16 sm:pt-24">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
          <Reveal>
            <VragenKop />
          </Reveal>
          <div>
            <Accordion panels={VRAGEN.map((v) => ({ title: v.v, body: <p>{v.a}</p> }))} />
            <GeenAntwoord />
          </div>
        </div>
      </section>
    </div>
    </>
  );
}
