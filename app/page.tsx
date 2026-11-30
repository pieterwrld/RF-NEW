import Link from "next/link";
import HeroSlides, { type Slide } from "@/components/HeroSlides";
import { Marquee, RondeCats, ZoWerktHet } from "@/components/Bands";
import ProductRail from "@/components/ProductRail";
import ProductCard from "@/components/ProductCard";
import Editorial from "@/components/Editorial";
import Trust from "@/components/Trust";
import TikTok from "@/components/TikTok";
import Reveal, { Stagger, StaggerItem } from "@/components/Reveal";
import { Arrow } from "@/components/icons";
import { content, getCatalog, rondeCats, toCard } from "@/lib/catalog";

export default async function Home() {
  const [{ products, facets }, ronde] = await Promise.all([getCatalog(), rondeCats()]);

  const tel = (slug: string) => facets.cats.find((c) => c.slug === slug)?.count ?? 0;
  const foto = (n: number) => content.lifestyle[n % content.lifestyle.length];

  const nieuw = products.filter((p) => p.cats.includes("nieuw") && p.inStock).slice(0, 14);
  const sale = products
    .filter((p) => p.regular > p.price && p.inStock)
    .sort((a, b) => (b.regular - b.price) / b.regular - (a.regular - a.price) / a.regular)
    .slice(0, 14);
  const best = products.filter((p) => p.cats.includes("bestsellers")).slice(0, 8);
  const vulling = products.filter((p) => p.inStock).slice(0, 8);
  const bestsellers = best.length >= 8 ? best : vulling;

  /* De slides komen uit de echte cijfers. Verandert de voorraad, dan
     verandert de tekst mee en staat er nooit een getal dat niet klopt. */
  const slides: Slide[] = [
    {
      img: foto(0),
      eyebrow: "Herfst winter 26",
      titel: "Morgen in huis",
      sub: `${products.length} artikelen van ${facets.brands.length} merken, uit eigen voorraad. Voor 17:00 besteld op werkdagen is het de volgende dag bij je thuis.`,
      cta: "Shop de collectie",
      href: "/collectie",
    },
    {
      img: foto(3),
      eyebrow: "Net toegevoegd",
      titel: "Nieuw binnen",
      sub: `${tel("nieuw")} stukken in de categorie nieuw. De beste maten zijn meestal binnen een dag weg.`,
      cta: "Shop nieuw",
      href: "/collectie?cat=nieuw",
    },
    {
      img: foto(5),
      eyebrow: "Sale",
      titel: "Nu afgeprijsd",
      sub: `${tel("sale")} artikelen met korting, zolang de voorraad strekt. Geen oude collectie, gewoon scherper geprijsd.`,
      cta: "Shop sale",
      href: "/collectie?cat=sale",
    },
    {
      img: foto(8),
      eyebrow: "Schoenen",
      titel: "Van onderen",
      sub: `${tel("schoenen")} paar op voorraad, van sneakers tot loafers. Twijfel je over de maat, dan denken we mee via WhatsApp.`,
      cta: "Shop schoenen",
      href: "/collectie?cat=schoenen",
    },
  ];

  return (
    <>
      <HeroSlides
        slides={slides}
        rating={content.shop.rating}
        customers={content.shop.customers}
      />

      <Marquee regels={content.marquee} />

      {/* ------------------------------------------------ eerst echte spullen */}
      <section className="wrap pt-16 sm:pt-20">
        <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="display text-[clamp(1.9rem,4.6vw,3.1rem)]">Nieuw binnen</h2>
            <p className="mt-2.5 max-w-[44ch] text-[15px] text-mute">
              Kies je maat op de kaart, dan ligt het meteen in je winkelwagen.
            </p>
          </div>
          <Link href="/collectie?cat=nieuw" className="pb-1 text-[13px] font-semibold text-bos">
            <span className="ul-draw">Alles van nieuw</span>
          </Link>
        </Reveal>
        <ProductRail items={nieuw.map(toCard)} />
      </section>

      <RondeCats tegels={ronde} />

      {/* --------------------------------------------------------- verhaal */}
      <section className="wrap pt-20 sm:pt-28">
        <Editorial a={foto(6)} b={foto(7)} />
      </section>

      {/* ------------------------------------------------------ bestsellers */}
      <section className="wrap pt-20 sm:pt-28">
        <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h2 className="display text-[clamp(1.9rem,4.6vw,3.1rem)]">Het meest verkocht</h2>
          <Link href="/collectie?sort=korting" className="pb-1 text-[13px] font-semibold text-bos">
            <span className="ul-draw">Hoogste korting eerst</span>
          </Link>
        </Reveal>
        <Stagger className="grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 xl:grid-cols-4">
          {bestsellers.map((p) => (
            <StaggerItem key={p.id}>
              <ProductCard p={toCard(p)} />
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* ------------------------------------------------------- kortingen */}
      {sale.length > 0 && (
        <section className="wrap pt-20 sm:pt-28">
          <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="display text-[clamp(1.9rem,4.6vw,3.1rem)]">Scherper geprijsd</h2>
              <p className="mt-2.5 max-w-[44ch] text-[15px] text-mute">
                Alleen artikelen waar de oude prijs echt hoger lag.
              </p>
            </div>
            <Link href="/collectie?cat=sale" className="pb-1 text-[13px] font-semibold text-bos">
              <span className="ul-draw">Alles in de sale</span>
            </Link>
          </Reveal>
          <ProductRail items={sale.map(toCard)} />
        </section>
      )}

      <Trust
        reviews={content.reviews}
        rating={content.shop.rating}
        customers={content.shop.customers}
      />

      <TikTok
        shots={content.lifestyle.slice(0, 8)}
        url={content.tiktok.url || undefined}
        handle={content.tiktok.handle || undefined}
      />

      <ZoWerktHet />

      {/* ------------------------------------------------------------ slot */}
      <section className="wrap pt-20 sm:pt-28">
        <Reveal className="relative overflow-hidden rounded-[28px] bg-bos px-6 py-16 text-center text-white sm:px-12 sm:py-24">
          <div
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-0 h-[400px] w-[700px] -translate-x-1/2 rounded-full opacity-40 blur-[120px]"
            style={{ background: "radial-gradient(circle, #1c7a5e 0%, transparent 70%)" }}
          />
          <div className="relative">
            <h2
              className="display mx-auto max-w-[15ch]"
              style={{ fontSize: "clamp(2.1rem,6.5vw,4.6rem)" }}
            >
              Vandaag besteld, morgen in huis
            </h2>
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
