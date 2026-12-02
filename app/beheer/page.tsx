import Link from "next/link";
import { redirect } from "next/navigation";
import { isIngelogd } from "@/lib/beheer-auth";
import { getBeheerd } from "@/lib/inhoud";
import { getCatalog } from "@/lib/catalog";
import { getWachtlijst } from "@/lib/wachtlijst";
import { GROEPEN } from "@/components/beheer/menu";
import { WP } from "@/lib/wp";
import { versCatalogus } from "./acties";

export const dynamic = "force-dynamic";

export default async function BeheerStart() {
  if (!(await isIngelogd())) redirect("/beheer/inloggen");

  const [beheerd, { products, facets }, wachtlijst] = await Promise.all([
    getBeheerd(),
    getCatalog(),
    getWachtlijst().catch(() => []),
  ]);

  const opVoorraad = products.filter((p) => p.inStock).length;
  const afgeprijsd = products.filter((p) => p.regular > p.price).length;
  const geordend = Object.keys(beheerd.volgorde ?? {}).length;

  const bijgewerkt = beheerd.bijgewerkt
    ? new Date(beheerd.bijgewerkt).toLocaleString("nl-NL", {
        dateStyle: "long",
        timeStyle: "short",
      })
    : null;

  /* De cijfers waar je 's ochtends naar kijkt. Ze komen rechtstreeks uit
     de winkel, dus ze kloppen met wat een bezoeker ziet. */
  const CIJFERS: [string, string, string][] = [
    [String(products.length), "artikelen in de winkel", ""],
    [String(opVoorraad), "op voorraad", `${products.length - opVoorraad} uitverkocht`],
    [String(afgeprijsd), "in de sale", ""],
    [String(facets.brands.length), "merken", `${facets.cats.length} afdelingen`],
    [String(wachtlijst.length), "op de wachtlijst", wachtlijst.length ? "wacht op bericht" : ""],
    [String(geordend), "afdelingen geordend", "de rest op winkelvolgorde"],
  ];

  return (
    <div>
      <h1 className="text-[24px] font-bold tracking-tight">Overzicht</h1>
      <p className="mt-2 max-w-[62ch] text-[14px] leading-relaxed text-mute">
        Wat je hier aanpast staat binnen een minuut op de winkel, zonder dat er opnieuw gebouwd
        hoeft te worden. Producten, prijzen en voorraad blijven in WooCommerce: die worden hier
        alleen getoond, nooit overschreven.
      </p>

      <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {CIJFERS.map(([getal, wat, bij]) => (
          <li key={wat} className="rounded-xl border border-line p-4">
            <span className="display-500 block text-[24px] leading-none">{getal}</span>
            <span className="mt-1.5 block text-[12.5px] leading-snug">{wat}</span>
            {bij && <span className="mt-0.5 block text-[11.5px] text-mute">{bij}</span>}
          </li>
        ))}
      </ul>

      <p className="mt-3 text-[13px] text-mute">
        {bijgewerkt ? `Laatst opgeslagen op ${bijgewerkt}.` : "Er is nog niets aangepast."}
      </p>

      {GROEPEN.map((g) => (
        <section key={g.kop} className="mt-7">
          <h2 className="text-[15px] font-bold tracking-tight">{g.kop}</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {g.items
              .filter((k) => k.href !== "/beheer")
              .map((k) => (
                <Link
                  key={k.href}
                  href={k.href}
                  className="group rounded-xl border border-line p-5 transition hover:border-bos/40"
                >
                  <p className="text-[15px] font-bold tracking-tight group-hover:text-bos">
                    {k.label}
                  </p>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-mute">{k.uitleg}</p>
                </Link>
              ))}
          </div>
        </section>
      ))}

      {/* Vers ophalen. De catalogus wordt elk uur vanzelf opnieuw
          opgehaald; deze knop is voor als je net een prijs hebt aangepast
          en niet wil wachten. */}
      <section className="mt-8 rounded-xl border border-line bg-surf p-5">
        <h2 className="text-[15px] font-bold tracking-tight">Prijzen en voorraad verversen</h2>
        <p className="mt-1.5 max-w-[62ch] text-[13px] leading-relaxed text-mute">
          De winkel haalt de catalogus elk uur opnieuw op bij WooCommerce. Heb je
          daar net iets aangepast en wil je het meteen zien, druk dan hier. Er
          verandert niets in WooCommerce; we vergeten alleen wat we wisten.
        </p>
        <form action={versCatalogus} className="mt-4">
          <button
            type="submit"
            className="h-11 rounded-lg bg-bos px-5 text-[14px] font-semibold text-white transition hover:bg-bos-2"
          >
            Nu verversen
          </button>
        </form>
      </section>

      <section className="mt-4 rounded-xl border border-line bg-surf p-5">
        <h2 className="text-[15px] font-bold tracking-tight">In WooCommerce</h2>
        <p className="mt-1.5 max-w-[62ch] text-[13px] leading-relaxed text-mute">
          Artikelen toevoegen, prijzen wijzigen, voorraad bijwerken en bestellingen afhandelen doe
          je in WordPress. Dat blijft de bron: zo kan er hier niets stukgaan aan je catalogus of
          je orders.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {[
            { href: `${WP}/wp-admin/edit.php?post_type=product`, l: "Producten" },
            { href: `${WP}/wp-admin/admin.php?page=wc-orders`, l: "Bestellingen" },
            {
              href: `${WP}/wp-admin/edit-tags.php?taxonomy=product_cat&post_type=product`,
              l: "Categorieën",
            },
          ].map((x) => (
            <a
              key={x.l}
              href={x.href}
              target="_blank"
              rel="noreferrer noopener"
              className="rounded-full border border-line px-3.5 py-1.5 text-[12.5px] font-medium transition hover:border-bos"
            >
              {x.l}
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
