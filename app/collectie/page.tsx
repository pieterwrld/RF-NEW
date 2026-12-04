import Link from "next/link";
import { Suspense } from "react";
import FilterBar from "@/components/FilterBar";
import ProductCard from "@/components/ProductCard";
import GridIn from "@/components/GridIn";
import ToonMeer from "@/components/ToonMeer";
import { getBeheerd } from "@/lib/inhoud";
import {
  apply,
  bannerVoor,
  brandsIn,
  getCatalog,
  navCats,
  sizeGroups,
  toCard,
} from "@/lib/catalog";

export const metadata = { title: "Collectie" };

type SP = Record<string, string | string[] | undefined>;

const asList = (v: string | string[] | undefined) =>
  v == null ? [] : Array.isArray(v) ? v : [v];
const asOne = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function Collectie({ searchParams }: { searchParams: Promise<SP> }) {
  const [sp, { products, facets }] = await Promise.all([searchParams, getCatalog()]);

  const cat = asOne(sp.cat);
  const brand = asList(sp.brand);
  const size = asList(sp.size);
  const sort = asOne(sp.sort);
  const max = asOne(sp.max);
  /* De zoekterm uit de zoekbalk in de header. Die werd hier eerst niet
     gelezen, dus wie onderaan het zoekpaneel op "alles" klikte kwam op de
     hele winkel uit en zag van zijn zoekopdracht niets meer terug. */
  const q = asOne(sp.q).trim();
  const n = Math.min(Number(asOne(sp.n)) || 48, 240);

  /* De eigen volgorde uit het beheerpaneel, voor deze categorie. */
  const beheerd = await getBeheerd();
  const vooraan = cat ? (beheerd.volgorde ?? {})[cat] : undefined;

  const list = apply(products, {
    cat: cat || undefined,
    vooraan,
    brand: brand.length ? brand : undefined,
    size: size.length ? size : undefined,
    max: max ? Number(max) * 100 : undefined,
    q: q || undefined,
    sort,
  });

  const page = list.slice(0, n);
  const more = list.length > n;

  const scope = cat ? apply(products, { cat }) : products;
  const brandOpts = brandsIn(scope).slice(0, 60);

  /* De zoekterm zoals hij in de kop past. Iemand typt "dior" of
     "STONE ISLAND"; in een letter van zes centimeter hoog hoort dat als
     een naam te staan, niet als wat er net is ingetypt. */
  const netjes = (t: string) =>
    t.replace(/\S+/g, (w) => w[0].toUpperCase() + w.slice(1).toLowerCase());

  const titel = q
    ? netjes(q)
    : cat
      ? (facets.cats.find((c) => c.slug === cat)?.name ?? cat)
      : brand.length === 1
        ? brand[0]
        : "Alle artikelen";

  /* De banner krijgt het beeld van de categorie uit WordPress, en als dat
     er niet staat het best gefotografeerde artikel uit die categorie. Bij
     een merkfilter pakken we een stuk van dat merk. */
  const bannerSlug = cat || "";
  const merkBeeld = brand.length === 1
    ? (products.find((p) => p.brand === brand[0] && p.inStock && p.images.length >= 3) ??
       products.find((p) => p.brand === brand[0]))?.images[0]?.s ?? ""
    : "";
  const banner = merkBeeld || (await bannerVoor(bannerSlug));

  const nextParams = new URLSearchParams();
  if (cat) nextParams.set("cat", cat);
  brand.forEach((b) => nextParams.append("brand", b));
  size.forEach((s) => nextParams.append("size", s));
  if (sort) nextParams.set("sort", sort);
  if (max) nextParams.set("max", max);
  if (q) nextParams.set("q", q);
  nextParams.set("n", String(n + 48));

  return (
    <div>
      {/* ======================================================== banner === */}
      <section className="on-dark relative isolate flex min-h-[clamp(300px,36vw,420px)] items-end overflow-hidden bg-bos pt-[var(--bar-h)]">
        <div className="shot dark absolute inset-0" data-label="Ryanfashion">
          {banner && <img src={banner} alt="" fetchPriority="high" />}
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-bos/92 via-bos/45 to-bos/35" />

        <div className="wrap relative w-full pb-9 pt-12">
          <nav aria-label="Kruimelpad" className="mb-4 text-[12px] text-white/60">
            <Link href="/" className="hover:text-white">
              Home
            </Link>
            <span className="px-1.5">/</span>
            {q ? (
              <>
                <Link href="/collectie" className="hover:text-white">
                  Collectie
                </Link>
                <span className="px-1.5">/</span>
                <span className="text-white">Zoeken</span>
              </>
            ) : (
              <span className="text-white">{titel}</span>
            )}
          </nav>

          <h1 className="display text-white" style={{ fontSize: "clamp(2.4rem,8vw,6rem)" }}>
            {titel}
          </h1>

          <p className="tnum mt-3 text-[14px] text-white/70">
            {q
              ? `${list.length} ${list.length === 1 ? "artikel" : "artikelen"} gevonden`
              : `${list.length} ${list.length === 1 ? "artikel" : "artikelen"}`}
            {brand.length > 1 ? ` van ${brand.length} merken` : ""}
            {/* "van vijftig merken" hoort bij de hele collectie, niet bij
                een zoekopdracht of een afdeling. */}
            {q || cat || brand.length ? "" : ` van ${facets.brands.length} merken`}
          </p>
        </div>
      </section>

      <div className="wrap">
        <Suspense fallback={<div className="h-[72px]" />}>
          <FilterBar
            cats={await navCats(16)}
            brands={brandOpts}
            sizes={await sizeGroups()}
            total={list.length}
            shown={page.length}
          />
        </Suspense>

        {page.length === 0 ? (
          <div className="py-28 text-center">
            <p className="display-500 text-[22px]">
              {q ? `Niets gevonden voor "${q}"` : "Niets gevonden met deze filters"}
            </p>
            <p className="mx-auto mt-2.5 max-w-[40ch] text-[14px] text-mute">
              {q
                ? `Probeer een merknaam of een categorie. De hele collectie telt ${products.length} artikelen.`
                : `Probeer een maat of een merk los te laten. De hele collectie telt ${products.length} artikelen.`}
            </p>
            <Link
              href="/collectie"
              className="knop mt-7 inline-grid h-12 place-items-center rounded-full bg-bos px-7 text-[14px] font-bold text-white"
            >
              Alle filters wissen
            </Link>
          </div>
        ) : (
          <>
            <GridIn>
              {page.map((p, i) => (
                <ProductCard key={p.id} p={toCard(p)} priority={i < 8} />
              ))}
            </GridIn>

            {more && (
              <div className="mt-14 flex flex-col items-center gap-3">
                <p className="tnum text-[13px] text-mute">
                  {page.length} van {list.length} getoond
                </p>
                <ToonMeer
                  href={`/collectie?${nextParams.toString()}`}
                  hoeveel={Math.min(48, list.length - page.length)}
                />
              </div>
            )}
          </>
        )}

        {!brand.length && (
          <section className="mt-24 border-t border-line pt-12">
            <h2 className="micro mb-5 text-mute">Shop op merk</h2>
            <div className="flex flex-wrap gap-1.5">
              {facets.brands.slice(0, 30).map((b) => (
                <Link
                  key={b.name}
                  href={`/collectie?brand=${encodeURIComponent(b.name)}`}
                  className="rounded-full border border-line px-3.5 py-2 text-[13px] transition hover:border-bos hover:bg-bos hover:text-white"
                >
                  {b.name}
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
