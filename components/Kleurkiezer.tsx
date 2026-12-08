import Link from "next/link";

/* ==========================================================================
   De kleurkiezer op de productpagina.

   Op de oude site staat boven de maatkeuze een regel "Kleur : Green" met
   daaronder een foto van elk model in de andere kleuren. Je klikt erop en
   je staat op dat artikel. Dat is hier nagebouwd, met twee verschillen
   die in ons voordeel werken:

   - De foto's komen uit onze eigen catalogus, niet uit de plugin. Dat
     scheelt een verzoek en het beeld is hetzelfde als op de kaart.

   - Of een kleur uitverkocht is weten we zelf, uit de voorraad die we al
     bijhouden. De plugin zet daar een streep door op basis van wat
     WooCommerce op dat moment zei; wij lopen dus niet achter.
   ========================================================================== */

export type KleurKeuze = {
  slug: string;
  naam: string;
  hex: string;
  /** De kaartfoto van dat artikel. Leeg als we die niet hebben; dan
   *  tonen we de kleur zelf als vlak, want een gebroken plaatje is
   *  lelijker dan een nette kleurvlek. */
  img: string;
  opVoorraad: boolean;
};

export default function Kleurkiezer({
  kleuren,
  huidig,
}: {
  kleuren: KleurKeuze[];
  /** De slug van het artikel dat nu op het scherm staat. */
  huidig: string;
}) {
  if (kleuren.length < 2) return null;
  const nu = kleuren.find((k) => k.slug === huidig);

  return (
    <div className="mt-6">
      <p className="text-[13px]">
        <span className="font-semibold">Kleur</span>
        <span className="text-mute"> : </span>
        <span>{nu?.naam ?? ""}</span>
        <span className="text-mute"> · {kleuren.length} kleuren</span>
      </p>

      <div className="mt-2.5 flex flex-wrap gap-2">
        {kleuren.map((k) => {
          const actief = k.slug === huidig;
          const binnen = (
            <>
              {k.img ? (
                <img
                  src={k.img}
                  alt={k.naam}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="block h-full w-full" style={{ background: k.hex }} />
              )}
              {!k.opVoorraad && (
                /* Uitverkocht: een dunne streep van hoek tot hoek, net als
                   in het beheerscherm van de winkel. Hij blijft klikbaar,
                   want de pagina erachter werkt gewoon en daar staat
                   "Mail mij" bij de maten. */
                <span
                  aria-hidden
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(to top right, transparent calc(50% - 0.5px), rgba(0,0,0,.45) 50%, transparent calc(50% + 0.5px))",
                  }}
                />
              )}
            </>
          );

          const klassen =
            "relative block h-[72px] w-[56px] overflow-hidden rounded-md bg-surf-2 transition";

          if (actief) {
            return (
              <span
                key={k.slug}
                aria-current="true"
                title={k.naam}
                className={`${klassen} ring-2 ring-bos`}
              >
                {binnen}
              </span>
            );
          }

          return (
            <Link
              key={k.slug}
              href={`/product/${k.slug}`}
              title={k.naam}
              aria-label={`Bekijk dit model in ${k.naam}${k.opVoorraad ? "" : ", uitverkocht"}`}
              className={`${klassen} ring-1 ring-line hover:ring-bos`}
            >
              {binnen}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
