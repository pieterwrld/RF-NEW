import Link from "next/link";
import { InfoKop } from "@/components/Info";
import { getCatalog } from "@/lib/catalog";
import { merkBeeld } from "@/lib/beeld";

export const metadata = {
  title: "Alle merken",
  description: "Elk merk dat Ryanfashion op voorraad heeft, met het aantal artikelen erbij.",
};

export const revalidate = 3600;

export default async function Merken() {
  const { products } = await getCatalog();

  const tel = new Map<string, { aantal: number; opVoorraad: number }>();
  for (const p of products) {
    if (!p.brand) continue;
    const r = tel.get(p.brand) ?? { aantal: 0, opVoorraad: 0 };
    r.aantal += 1;
    if (p.inStock) r.opVoorraad += 1;
    tel.set(p.brand, r);
  }

  /* Merken met voorraad eerst, en binnen die groep het grootste aanbod
     bovenaan. Een merk waar niets meer van ligt hoort niet voorop. */
  const merken = [...tel.entries()]
    .map(([naam, r]) => ({ naam, ...r }))
    .sort((a, b) =>
      b.opVoorraad - a.opVoorraad || b.aantal - a.aantal || a.naam.localeCompare(b.naam, "nl")
    );

  return (
    <>
      <InfoKop
        kruimel="Alle merken"
        titel="Alle merken"
        lead={`${merken.length} merken op voorraad, van Stone Island en Loro Piana tot Prada en Moncler. Klik op een merk om alles te zien wat er nu van ligt.`}
      />
      <div className="wrap py-10 sm:py-14">
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {merken.map((m) => (
            <li key={m.naam}>
              <Link href={`/collectie?merk=${encodeURIComponent(m.naam)}`} className="group block">
                <span className="block overflow-hidden rounded-xl bg-surf-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={merkBeeld(m.naam)}
                    alt=""
                    aria-hidden
                    className="aspect-square w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                    loading="lazy"
                  />
                </span>
                <span className="mt-2 block text-[14px] font-medium leading-snug">{m.naam}</span>
                <span className="block text-[12px] text-mute">
                  {m.opVoorraad > 0
                    ? `${m.opVoorraad} ${m.opVoorraad === 1 ? "artikel" : "artikelen"}`
                    : "nu uitverkocht"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
