import Link from "next/link";
import { notFound } from "next/navigation";
import Gallery from "@/components/Gallery";
import BuyPanel from "@/components/BuyPanel";
import Accordion from "@/components/Accordion";
import ProductRail from "@/components/ProductRail";
import Seen from "@/components/Seen";
import Reveal from "@/components/Reveal";
import Trust from "@/components/Trust";
import {
  GeenAntwoord,
  MaatHulp,
  OverOns,
  TrustRij,
  Voorraad,
  VRAGEN,
  VragenKop,
} from "@/components/ProductExtra";
import { content, getCatalog, relatedTo, toCard } from "@/lib/catalog";
import { discount, euro, stripBrand } from "@/lib/format";

export const dynamicParams = true;

export async function generateStaticParams() {
  const { products } = await getCatalog();
  return products.slice(0, 48).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { products } = await getCatalog();
  const p = products.find((x) => x.slug === slug);
  if (!p) return { title: "Niet gevonden" };
  return { title: `${p.brand} ${stripBrand(p.name, p.brand)}`.trim() };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { products, facets } = await getCatalog();
  const p = products.find((x) => x.slug === slug);
  if (!p) notFound();

  const titel = stripBrand(p.name, p.brand);
  const off = discount(p.regular, p.price);
  const zelfdeMerk = products.filter((x) => x.brand === p.brand && x.id !== p.id).slice(0, 10);
  const meer = relatedTo(products, p, 10);
  const cat = p.catNames.find((c) => !["Nieuw", "Bestsellers", "Sale"].includes(c));
  const catSlug = p.cats[p.catNames.indexOf(cat ?? "")] ?? p.cats[0];
  const sfeer = content.lifestyle[p.id % content.lifestyle.length];

  return (
    <div className="pt-[calc(var(--bar-h)+20px)]">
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
            {p.brand && (
              <Link
                href={`/collectie?brand=${encodeURIComponent(p.brand)}`}
                className="micro text-mute hover:text-bos"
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
                  <span className="rounded-full bg-bos px-2.5 py-1 text-[11px] font-semibold text-white">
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

            <Voorraad inStock={p.inStock} maten={p.sizes.length} />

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
              }}
            />

            <TrustRij />

            {/* Dicht bij openen: wie de beschrijving wil, klapt hem open.
                Een halve regel tekst die automatisch openstaat leest als een
                gat in de pagina. */}
            <div className="mt-7">
              <Accordion
                panels={[
                  {
                    title: "Beschrijving",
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
                              <dt className="text-mute">Maten</dt>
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
                        Dit artikel valt op maat. Zit je tussen twee maten in, neem dan de grotere.
                        Twijfel je nog, stuur dan een bericht via WhatsApp met je lengte en
                        gewicht, dan denken we mee.
                      </p>
                    ),
                  },
                  {
                    title: "Verzending",
                    body: (
                      <ul className="space-y-1.5">
                        <li>Voor 17:00 uur besteld op werkdagen is de volgende werkdag in huis.</li>
                        <li>Gratis verzending vanaf {"€"}250, daaronder {"€"}4,95.</li>
                        <li>Je ontvangt een track en trace zodra het pakket onderweg is.</li>
                      </ul>
                    ),
                  },
                  {
                    title: "Retour en garantie",
                    body: (
                      <ul className="space-y-1.5">
                        <li>14 dagen bedenktijd, mits ongedragen en met labels.</li>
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

      {/* --------------------------------------------------- meer van dit merk */}
      {zelfdeMerk.length > 0 && (
        <section className="wrap pt-20 sm:pt-28">
          <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <h2 className="display text-[clamp(1.6rem,3.6vw,2.5rem)]">Meer van {p.brand}</h2>
            <Link
              href={`/collectie?brand=${encodeURIComponent(p.brand)}`}
              className="pb-1 text-[13px] font-semibold text-bos"
            >
              <span className="ul-draw">Alles van {p.brand}</span>
            </Link>
          </Reveal>
          <ProductRail items={zelfdeMerk.map(toCard)} />
        </section>
      )}

      {/* ---------------------------------------------------------- maak het af */}
      {meer.length > 0 && (
        <section className="wrap pt-20 sm:pt-28">
          <Reveal className="mb-8">
            <h2 className="display text-[clamp(1.6rem,3.6vw,2.5rem)]">Maak het af</h2>
          </Reveal>
          <ProductRail items={meer.map(toCard)} />
        </section>
      )}

      <MaatHulp />

      <Trust
        reviews={content.reviews}
        rating={content.shop.rating}
        customers={content.shop.customers}
      />

      <OverOns
        foto={sfeer}
        artikelen={products.length}
        merken={facets.brands.length}
        rating={content.shop.rating}
        customers={content.shop.customers}
      />

      {/* ------------------------------------------------------------- vragen */}
      <section className="wrap pt-20 sm:pt-28">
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
  );
}
