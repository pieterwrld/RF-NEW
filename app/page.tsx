import Link from "next/link";
import HeroSlides from "@/components/HeroSlides";
import Sneeuw from "@/components/Sneeuw";
import { Afdelingen, Marquee, RondeCats, Stappen, UspBand } from "@/components/Bands";
import Collecties, { type CatTab, type PoolItem } from "@/components/Collecties";
import ProductRail from "@/components/ProductRail";
import Over from "@/components/Over";
import Trust from "@/components/Trust";
import TikTok from "@/components/TikTok";
import Reveal from "@/components/Reveal";
import SectieKop from "@/components/SectieKop";
import { Arrow } from "@/components/icons";
import {
  content,
  getCatalog,
  merkTegels,
  navData,
  toCard,
  type Product,
  type Tegelje,
} from "@/lib/catalog";
import { getTikTok } from "@/lib/tiktok";

/** De afdelingen die als knop boven de collectiesectie staan. In deze
 *  volgorde, want dit is de route die de meeste bezoekers nemen. */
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

/* Hoeveel artikelen er per afdeling en per merk meereizen naar de browser.
   Genoeg om elke combinatie te kunnen tonen, weinig genoeg om de pagina
   licht te houden. */
const PER_CAT = 14;
const PER_MERK = 8;

export default async function Home() {
  const tegelSlugs = [...content.cirkels, ...content.banners].map((t) => t.slug);
  const [{ products, facets }, tiktok, beelden, merken] = await Promise.all([
    getCatalog(),
    getTikTok(),
    navData(tegelSlugs),
    merkTegels(16),
  ]);

  const merkBeeld: Record<string, string> = {};
  for (const m of merken) if (m.img) merkBeeld[m.name] = m.img;

  const s = content.secties;
  const opVoorraad = products.filter((p) => p.inStock);

  /* ------------------------------------------------------------ de vijver
     Eén platte lijst die de browser filtert op afdeling en merk tegelijk.
     Per afdeling en per merk een greep, zodat elke combinatie iets oplevert
     zonder dat de hele catalogus meereist. */
  const vijver = new Map<number, PoolItem>();
  const voegToe = (lijst: Product[], n: number) => {
    for (const p of lijst.slice(0, n)) {
      if (!vijver.has(p.id)) vijver.set(p.id, { ...toCard(p), cats: p.cats });
    }
  };

  const catTabs: CatTab[] = [];
  for (const slug of TAB_CATS) {
    const cat = facets.cats.find((c) => c.slug === slug);
    if (!cat) continue;
    const lijst = opVoorraad.filter((p) => p.cats.includes(slug));
    if (lijst.length < 4) continue;
    catTabs.push({ slug, label: cat.name });
    voegToe(lijst, PER_CAT);
  }

  for (const b of facets.brands.slice(0, 12)) {
    voegToe(
      opVoorraad.filter((p) => p.brand === b.name),
      PER_MERK
    );
  }
  voegToe(opVoorraad, 16);

  /* ----------------------------------------------------------- de tegels */
  /* Welk beeld een tegel krijgt, hangt af van zijn vorm.

     Vierkante tegels, de cirkels en de zes afdelingen, krijgen het vaste
     beeld uit data/beeld.json: het product plat op lichtgrijs, op schaal,
     gemaakt om naast elkaar te liggen. Dat wint van de handmatige foto in
     content.json, want dat zijn juist de drukke uitsnedes van de oude site.
     Die blijft er wel achter staan als terugval.

     De eerste afdelingstegel is de brede: op een groot scherm 25:8. Een
     staand 4:5-beeld wordt daar een reepje stof, dus die houdt zijn eigen
     foto. */
  const vierkant = (lijst: Tegelje[]) =>
    lijst
      .map((t) => ({ ...t, img: beelden.beeld[t.slug] || t.img || "" }))
      .filter((t): t is Required<Tegelje> => t.img !== "");

  const afdelingen = content.banners
    .map((t, n) =>
      n === 0
        ? { ...t, img: t.img || beelden.afgeleid[t.slug] || "" }
        : { ...t, img: beelden.beeld[t.slug] || t.img || "" }
    )
    .filter((t): t is Required<Tegelje> => t.img !== "");

  const sale = opVoorraad
    .filter((p) => p.regular > p.price)
    .sort((a, b) => (b.regular - b.price) / b.regular - (a.regular - a.price) / a.regular)
    .slice(0, 14)
    .map(toCard);

  return (
    <>
      {/* Sneeuw over de hele pagina. Ligt boven de inhoud maar vangt
          geen klikken; wie bewegende beelden heeft uitgezet ziet niets. */}
      <Sneeuw />

      <HeroSlides slides={content.hero} />

      <Marquee regels={content.marquee} />

      <Collecties
        pool={[...vijver.values()]}
        cats={catTabs}
        beelden={merkBeeld}
        eyebrow={s.collectie.eyebrow}
        kop={s.collectie.kop}
        lead={s.collectie.lead ?? ""}
      />

      <RondeCats
        tegels={vierkant(content.cirkels)}
        eyebrow={s.cirkels.eyebrow}
        kop={s.cirkels.kop}
      />

      <Afdelingen
        items={afdelingen}
        eyebrow={s.afdelingen.eyebrow}
        kop={s.afdelingen.kop}
      />

      <Trust
        reviews={content.reviews}
        rating={content.shop.rating}
        customers={content.shop.customers}
      />

      <Over
        kop={content.over.kop}
        lead={content.over.lead}
        tekst={content.over.tekst}
        slot={content.over.slot}
        foto={content.over.foto}
      />

      <UspBand usps={content.usps} />

      {tiktok && (
        <TikTok
          p={tiktok}
          eyebrow={s.tiktok.eyebrow}
          kop={s.tiktok.kop}
          lead={s.tiktok.lead ?? ""}
        />
      )}

      {sale.length > 0 && (
        <section className="wrap pt-16 sm:pt-24">
          <SectieKop
            eyebrow={s.sale.eyebrow}
            kop={s.sale.kop}
            lead={s.sale.lead}
            className="mb-8"
            actie={
              <Link href="/collectie?cat=sale" className="pb-1 text-[13px] font-semibold text-bos">
                <span className="ul-draw">Alles in de sale</span>
              </Link>
            }
          />
          <div className="min-w-0">
            <ProductRail items={sale} />
          </div>
        </section>
      )}

      <Stappen
        stappen={content.stappen}
        eyebrow={s.stappen.eyebrow}
        kop={s.stappen.kop}
        lead={s.stappen.lead ?? ""}
      />

      {/* ------------------------------------------------------------ slot */}
      <section className="wrap pt-20 sm:pt-28">
        <Reveal className="relative overflow-hidden rounded-[28px] bg-bos px-6 py-16 text-center text-white sm:px-12 sm:py-24">
          <div
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-0 h-[400px] w-[700px] -translate-x-1/2 rounded-full opacity-40 blur-[120px]"
            style={{ background: "radial-gradient(circle, #1c7a5e 0%, transparent 70%)" }}
          />
          <div className="relative">
            <p className="micro mb-4 text-trust">Nog even dit</p>
            <h2
              className="display mx-auto max-w-[18ch]"
              style={{ fontSize: "clamp(1.6rem,4vw,3rem)" }}
            >
              Vandaag besteld, morgen in huis
            </h2>
            <p className="mx-auto mt-5 max-w-[46ch] text-[15px] leading-relaxed text-white/70">
              Bestel voor 17:00 op werkdagen. Gratis verzending vanaf {"€"}250 en veertien
              dagen om je te bedenken.
            </p>
            <Link
              href="/collectie"
              className="knop group mt-9 inline-flex h-[56px] items-center gap-2.5 rounded-full bg-white px-9 text-[15px] font-bold text-bos transition hover:bg-white/88"
            >
              Shop de collectie
              <Arrow className="h-[18px] w-[18px] stroke-current transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-x-1" />
            </Link>
          </div>
        </Reveal>
      </section>
    </>
  );
}
