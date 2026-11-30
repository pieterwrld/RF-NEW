import Link from "next/link";
import HeroSlides from "@/components/HeroSlides";
import { Banners, Marquee, RondeCats, Stappen } from "@/components/Bands";
import Collecties, { type Tab } from "@/components/Collecties";
import ProductRail from "@/components/ProductRail";
import Over from "@/components/Over";
import Trust from "@/components/Trust";
import TikTok from "@/components/TikTok";
import Reveal from "@/components/Reveal";
import Kop from "@/components/Kop";
import { Arrow } from "@/components/icons";
import {
  content,
  getCatalog,
  navData,
  toCard,
  type CardData,
  type Product,
  type Tegelje,
} from "@/lib/catalog";
import { getTikTok } from "@/lib/tiktok";

/** De tabbladen van de collectiesectie. Categorieen eerst, want zo zoeken
 *  de meeste mensen; merken ernaast voor wie al weet wat hij wil. */
const TAB_CATS = [
  "heren",
  "dames",
  "jassen",
  "truien",
  "t-shirts",
  "broeken",
  "sneakers",
  "trainingspakken",
  "accessoires",
  "sale",
];

const PER_TAB = 12;

export default async function Home() {
  const tegelSlugs = [...content.cirkels, ...content.banners].map((t) => t.slug);
  const [{ products, facets }, tiktok, beelden] = await Promise.all([
    getCatalog(),
    getTikTok(),
    navData(tegelSlugs),
  ]);

  /* Een tegel zonder eigen foto krijgt het beeld van zijn categorie. Levert
     dat niets op, dan valt de tegel weg: een lege tegel is erger dan een
     tegel minder. */
  const metBeeld = (lijst: Tegelje[]) =>
    lijst
      .map((t) => ({ ...t, img: t.img || beelden.beeld[t.slug] || "" }))
      .filter((t): t is Required<Tegelje> => t.img !== "");

  /* ------------------------------------------------------- collectietabs
     De producten reizen een keer mee als platte lijst. Elk tabblad bewaart
     alleen de nummers, anders staat hetzelfde artikel in vijf tabbladen en
     wordt de pagina onnodig zwaar. */
  const gekozen = new Map<number, CardData>();
  const neem = (lijst: Product[]) => {
    const ids: number[] = [];
    for (const p of lijst.slice(0, PER_TAB)) {
      if (!gekozen.has(p.id)) gekozen.set(p.id, toCard(p));
      ids.push(p.id);
    }
    return ids;
  };

  const opVoorraad = products.filter((p) => p.inStock);

  const catTabs: Tab[] = TAB_CATS.flatMap((slug) => {
    const cat = facets.cats.find((c) => c.slug === slug);
    if (!cat) return [];
    const lijst = opVoorraad.filter((p) => p.cats.includes(slug));
    if (lijst.length < 4) return [];
    return [{ key: slug, label: cat.name, ids: neem(lijst), href: `/collectie?cat=${slug}` }];
  });

  const merkTabs: Tab[] = facets.brands.slice(0, 10).flatMap((b) => {
    const lijst = opVoorraad.filter((p) => p.brand === b.name);
    if (lijst.length < 4) return [];
    return [
      {
        key: b.name,
        label: b.name,
        ids: neem(lijst),
        href: `/collectie?brand=${encodeURIComponent(b.name)}`,
      },
    ];
  });

  /* ----------------------------------------------------------- de rijen */
  const bestsellers = (() => {
    const echt = opVoorraad.filter((p) => p.cats.includes("bestsellers"));
    return (echt.length >= 8 ? echt : opVoorraad).slice(0, 14).map(toCard);
  })();

  const sale = opVoorraad
    .filter((p) => p.regular > p.price)
    .sort((a, b) => (b.regular - b.price) / b.regular - (a.regular - a.price) / a.regular)
    .slice(0, 14)
    .map(toCard);

  return (
    <>
      <HeroSlides slides={content.hero} />

      <Marquee regels={content.marquee} />

      {/* Eerst kiezen waar je heen wilt, dan pas de spullen */}
      <Collecties
        producten={[...gekozen.values()]}
        cats={catTabs}
        merken={merkTabs}
      />

      <RondeCats tegels={metBeeld(content.cirkels)} />

      <Banners items={metBeeld(content.banners)} />

      <Over
        kop={content.over.kop}
        lead={content.over.lead}
        tekst={content.over.tekst}
        slot={content.over.slot}
        foto={content.over.foto}
        usps={content.usps}
      />

      {/* Direct na het verhaal het bewijs */}
      <Trust
        reviews={content.reviews}
        rating={content.shop.rating}
        customers={content.shop.customers}
      />

      <section className="wrap pt-20 sm:pt-28">
        <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <Kop dun="Het meest" vet="verkocht" className="text-[clamp(1.6rem,3.6vw,2.5rem)]" />
          <Link href="/collectie?cat=bestsellers" className="pb-1 text-[13px] font-semibold text-bos">
            <span className="ul-draw">Alle bestsellers</span>
          </Link>
        </Reveal>
        <div className="min-w-0">
          <ProductRail items={bestsellers} />
        </div>
      </section>

      {sale.length > 0 && (
        <section className="wrap pt-16 sm:pt-24">
          <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <Kop dun="Scherper" vet="geprijsd" className="text-[clamp(1.6rem,3.6vw,2.5rem)]" />
              <p className="mt-2.5 max-w-[44ch] text-[15px] text-mute">
                Alleen artikelen waar de oude prijs echt hoger lag.
              </p>
            </div>
            <Link href="/collectie?cat=sale" className="pb-1 text-[13px] font-semibold text-bos">
              <span className="ul-draw">Alles in de sale</span>
            </Link>
          </Reveal>
          <div className="min-w-0">
            <ProductRail items={sale} />
          </div>
        </section>
      )}

      {tiktok && <TikTok p={tiktok} />}

      <Stappen stappen={content.stappen} />

      {/* ------------------------------------------------------------ slot */}
      <section className="wrap pt-20 sm:pt-28">
        <Reveal className="relative overflow-hidden rounded-[28px] bg-bos px-6 py-16 text-center text-white sm:px-12 sm:py-24">
          <div
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-0 h-[400px] w-[700px] -translate-x-1/2 rounded-full opacity-40 blur-[120px]"
            style={{ background: "radial-gradient(circle, #1c7a5e 0%, transparent 70%)" }}
          />
          <div className="relative">
            <Kop
              dun="Vandaag besteld,"
              vet="morgen in huis"
              className="mx-auto max-w-[16ch]"
              style={{ fontSize: "clamp(1.7rem,4.8vw,3.4rem)" }}
            />
            <p className="mx-auto mt-5 max-w-[46ch] text-[15px] leading-relaxed text-white/70">
              Bestel voor 17:00 op werkdagen. Gratis verzending vanaf {"€"}250 en 14 dagen
              bedenktijd.
            </p>
            <Link
              href="/collectie"
              className="mt-9 inline-flex h-[56px] items-center gap-2.5 rounded-full bg-white px-9 text-[15px] font-semibold text-bos transition hover:bg-white/88"
            >
              Shop de collectie
              <Arrow className="h-[18px] w-[18px] stroke-current" />
            </Link>
          </div>
        </Reveal>
      </section>
    </>
  );
}
