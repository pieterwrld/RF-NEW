import Link from "next/link";
import { Hulp, InfoBody, InfoKop } from "@/components/Info";
import { TrustStar } from "@/components/icons";
import { STORE_API } from "@/lib/wp";
import content from "@/data/content.json";

export const metadata = {
  title: "Beoordelingen",
  description: `Ryanfashion staat op ${content.shop.rating} bij ruim ${content.shop.customers} klanten.`,
};

export const revalidate = 1800;

type Review = {
  id: number;
  product_name: string;
  reviewer: string;
  review: string;
  rating: number;
  date_created: string;
  product_permalink?: string;
};

/* De beoordelingen komen uit WooCommerce zelf. Staan er nog geen in, dan
   zegt deze pagina dat eerlijk in plaats van een lijst te verzinnen.
   Zodra er wel beoordelingen binnenkomen verschijnen ze hier vanzelf. */
async function haalReviews(): Promise<Review[]> {
  try {
    const res = await fetch(
      `${STORE_API}/products/reviews?per_page=24&orderby=date_gmt&order=desc`,
      { next: { revalidate: 1800, tags: ["catalogus"] }, headers: { accept: "application/json" } }
    );
    if (!res.ok) return [];
    const d = (await res.json()) as unknown;
    return Array.isArray(d) ? (d as Review[]) : [];
  } catch {
    return [];
  }
}

function Sterren({ n }: { n: number }) {
  return (
    <span className="flex gap-0.5" aria-label={`${n} van de 5 sterren`}>
      {Array.from({ length: 5 }, (_, i) => (
        <TrustStar key={i} className={i < n ? "h-4 w-4 text-trust" : "h-4 w-4 text-line"} />
      ))}
    </span>
  );
}

export default async function Beoordelingen() {
  const reviews = await haalReviews();

  return (
    <>
      <InfoKop
        kruimel="Beoordelingen"
        titel="Wat klanten zeggen"
        lead={`Ryanfashion staat op ${String(content.shop.rating).replace(".", ",")} van de 5, beoordeeld door ruim ${content.shop.customers} klanten.`}
      />
      <InfoBody>
        <div className="flex flex-wrap items-center gap-5 rounded-2xl border border-line p-6">
          <span className="display text-[clamp(2.4rem,7vw,3.4rem)] leading-none">
            {String(content.shop.rating).replace(".", ",")}
          </span>
          <span>
            <Sterren n={5} />
            <span className="mt-1.5 block text-[13px] text-mute">
              {content.shop.ratingLabel} · {content.shop.customers} klanten
            </span>
          </span>
        </div>

        {reviews.length > 0 ? (
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {reviews.map((r) => (
              <li key={r.id} className="rounded-xl border border-line p-5">
                <Sterren n={Math.round(r.rating)} />
                <p
                  className="mt-3 text-[14px] leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: r.review }}
                />
                <p className="mt-3 text-[12px] text-mute">
                  {r.reviewer} · {r.product_name}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-8 rounded-2xl border border-line bg-surf-2 p-6 sm:p-8">
            <h2 className="text-[16px] font-bold tracking-tight">
              Losse beoordelingen per artikel staan er nog niet
            </h2>
            <p className="mt-2 max-w-[60ch] text-[14px] leading-relaxed text-mute">
              Het cijfer hierboven komt van onze klanten als geheel. Per artikel verzamelen wij de
              beoordelingen nog; zodra er een binnenkomt staat hij hier vanzelf tussen.
            </p>
            <p className="mt-3 max-w-[60ch] text-[14px] leading-relaxed text-mute">
              Heb je iets bij ons gekocht? We horen graag wat je ervan vond, ook als er iets niet
              goed ging.
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <a
                href="mailto:support@ryanfashionshop.com?subject=Mijn%20ervaring%20met%20Ryanfashion"
                className="knop inline-flex h-12 items-center rounded-xl bg-bos px-6 text-[14px] font-bold text-white transition hover:bg-bos-2"
              >
                Deel je ervaring
              </a>
              <Link
                href="/collectie"
                className="knop inline-flex h-12 items-center rounded-xl border border-line px-6 text-[14px] font-bold transition hover:border-bos"
              >
                Naar de collectie
              </Link>
            </div>
          </div>
        )}

        <Hulp tekst="Iets niet goed gegaan met je bestelling? Laat het ons weten, dan lossen we het op. Dat horen we liever dan dat je het ergens anders schrijft." />
      </InfoBody>
    </>
  );
}
