import Link from "next/link";
import { redirect } from "next/navigation";
import { isIngelogd } from "@/lib/beheer-auth";
import { getBeheerd } from "@/lib/inhoud";
import { versCatalogus } from "./acties";

export const dynamic = "force-dynamic";

const KAARTEN = [
  {
    href: "/beheer/teksten",
    titel: "Teksten",
    uitleg: "Sectiekoppen, de hero-slides, het verhaal over de winkel en de servicepunten.",
  },
  {
    href: "/beheer/maattabellen",
    titel: "Maattabellen",
    uitleg:
      "Eén tabel per categorie, met de mogelijkheid om er voor een los artikel van af te wijken.",
  },
  {
    href: "/beheer/volgorde",
    titel: "Volgorde",
    uitleg: "Bepaal zelf welke artikelen vooraan staan binnen een categorie.",
  },
  {
    href: "/beheer/koppeling",
    titel: "Koppeling",
    uitleg:
      "Wat er in WooCommerce aan staat: de webhook, de betaalmethodes, de verzendtarieven en de laatste bestellingen.",
  },
  {
    href: "/beheer/wachtlijst",
    titel: "Wachtlijst",
    uitleg:
      "Wie gemaild wil worden zodra een uitverkochte maat terug is, gegroepeerd per artikel.",
  },
];

export default async function BeheerStart() {
  if (!(await isIngelogd())) redirect("/beheer/inloggen");
  const beheerd = await getBeheerd();

  const bijgewerkt = beheerd.bijgewerkt
    ? new Date(beheerd.bijgewerkt).toLocaleString("nl-NL", {
        dateStyle: "long",
        timeStyle: "short",
      })
    : null;

  return (
    <div>
      <h1 className="text-[24px] font-bold tracking-tight">Overzicht</h1>
      <p className="mt-2 max-w-[62ch] text-[14px] leading-relaxed text-mute">
        Wat je hier aanpast staat binnen een minuut op de winkel, zonder dat er opnieuw gebouwd
        hoeft te worden. Producten, prijzen en voorraad blijven in WooCommerce: die worden hier
        alleen getoond, nooit overschreven.
      </p>

      <p className="mt-3 text-[13px] text-mute">
        {bijgewerkt ? `Laatst opgeslagen op ${bijgewerkt}.` : "Er is nog niets aangepast."}
      </p>

      <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {KAARTEN.map((k) => (
          <Link
            key={k.href}
            href={k.href}
            className="group rounded-xl border border-line bg-surf p-5 transition hover:border-bos/40"
          >
            <p className="text-[15px] font-bold tracking-tight group-hover:text-bos">{k.titel}</p>
            <p className="mt-1.5 text-[13px] leading-relaxed text-mute">{k.uitleg}</p>
          </Link>
        ))}
      </div>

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
            { href: "https://ryanfashionshop.com/wp-admin/edit.php?post_type=product", l: "Producten" },
            { href: "https://ryanfashionshop.com/wp-admin/admin.php?page=wc-orders", l: "Bestellingen" },
            {
              href: "https://ryanfashionshop.com/wp-admin/edit-tags.php?taxonomy=product_cat&post_type=product",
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
