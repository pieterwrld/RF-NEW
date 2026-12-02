import { redirect } from "next/navigation";
import { isIngelogd } from "@/lib/beheer-auth";
import { getInhoud } from "@/lib/inhoud";
import { Bewaar, Blok, Veld } from "@/components/beheer/Velden";
import { bewaarHero, bewaarOver, bewaarTeksten } from "../acties";

export const dynamic = "force-dynamic";

/** Nederlandse namen bij de interne sleutels, zodat je in het paneel ziet
 *  welk stuk van de pagina je aanpast. */
const SECTIENAAM: Record<string, string> = {
  collectie: "Collectiesectie op de homepage",
  cirkels: "Ronde categorieën",
  afdelingen: "De grote categorietegels",
  tiktok: "TikTok",
  stappen: "Zo werkt het",
  bestsellers: "Bestsellers",
  sale: "Sale",
  kwaliteit: "Kwaliteitsblok op de productpagina",
};

export default async function Teksten() {
  if (!(await isIngelogd())) redirect("/beheer/inloggen");
  const inhoud = await getInhoud();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-[24px] font-bold tracking-tight">Teksten</h1>
        <p className="mt-2 max-w-[62ch] text-[14px] leading-relaxed text-mute">
          Elke sectie heeft een klein label erboven, een kop en soms een zin eronder. Laat een
          veld leeg om dat onderdeel weg te laten.
        </p>
      </div>

      {/* ------------------------------------------------------- secties */}
      <form action={bewaarTeksten} className="space-y-4">
        {Object.entries(inhoud.secties ?? {}).map(([sleutel, s]) => (
          <Blok key={sleutel} titel={SECTIENAAM[sleutel] ?? sleutel}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Veld
                naam={`sectie.${sleutel}.eyebrow`}
                label="Label erboven"
                waarde={s.eyebrow}
              />
              <Veld naam={`sectie.${sleutel}.kop`} label="Kop" waarde={s.kop} />
            </div>
            <Veld naam={`sectie.${sleutel}.lead`} label="Zin eronder" waarde={s.lead} lang />
          </Blok>
        ))}
        <Bewaar label="Secties opslaan" />
      </form>

      {/* ---------------------------------------------------------- hero */}
      <form action={bewaarHero} className="space-y-4">
        <h2 className="text-[18px] font-bold tracking-tight">Hero-slides</h2>
        {(inhoud.hero ?? []).map((h, i) => (
          <Blok key={i} titel={`Slide ${i + 1}`}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Veld naam={`hero.${i}.eyebrow`} label="Label erboven" waarde={h.eyebrow} />
              <Veld naam={`hero.${i}.titel`} label="Kop" waarde={h.titel} />
            </div>
            <Veld naam={`hero.${i}.sub`} label="Zin eronder" waarde={h.sub} lang />
            <div className="grid gap-4 sm:grid-cols-2">
              <Veld naam={`hero.${i}.cta`} label="Knoptekst" waarde={h.cta} />
              <Veld
                naam={`hero.${i}.href`}
                label="Waar de knop heen gaat"
                waarde={h.href}
                hint="Bijvoorbeeld /collectie?cat=heren"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Veld
                naam={`hero.${i}.label`}
                label="Labeltje erboven"
                waarde={h.label}
                hint="Bijvoorbeeld New drop. Leeg laten mag."
              />
              <Veld
                naam={`hero.${i}.glans`}
                label="Woord dat oplicht"
                waarde={h.glans}
                hint="Moet het laatste woord van de kop zijn."
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Veld naam={`hero.${i}.cta2`} label="Tweede knop" waarde={h.cta2} />
              <Veld naam={`hero.${i}.href2`} label="Waar die knop heen gaat" waarde={h.href2} />
            </div>
            <Veld
              naam={`hero.${i}.img`}
              label="Foto"
              waarde={h.img}
              hint="Volledige link naar de afbeelding"
            />
          </Blok>
        ))}
        <Bewaar label="Hero opslaan" />
      </form>

      {/* ------------------------------------------------------ over ons */}
      <form action={bewaarOver} className="space-y-4">
        <h2 className="text-[18px] font-bold tracking-tight">Over ons en service</h2>
        <Blok titel="Over ons">
          <div className="grid gap-4 sm:grid-cols-2">
            <Veld
              naam="over.kop.dun"
              label="Kop, eerste deel"
              waarde={inhoud.over?.kop?.dun}
              hint="Staat dunner"
            />
            <Veld naam="over.kop.vet" label="Kop, tweede deel" waarde={inhoud.over?.kop?.vet} />
          </div>
          <Veld naam="over.lead" label="Eerste zin" waarde={inhoud.over?.lead} lang />
          <Veld naam="over.tekst" label="Lopende tekst" waarde={inhoud.over?.tekst} lang />
          <Veld naam="over.slot" label="Slotzin" waarde={inhoud.over?.slot} />
          <Veld naam="over.foto" label="Foto" waarde={inhoud.over?.foto} />
        </Blok>

        <Blok
          titel="Servicepunten"
          uitleg="Deze vier staan als band onder Over ons en in het blok op de productpagina."
        >
          {(inhoud.usps ?? []).map((u, i) => (
            <div key={i} className="grid gap-4 border-t border-line pt-4 first:border-0 first:pt-0 sm:grid-cols-[130px_1fr]">
              <Veld
                naam={`usp.${i}.icoon`}
                label="Icoon"
                waarde={u.icoon}
                hint="truck, lock, retour, support, clock, doos, hanger of ster"
              />
              <div className="space-y-4">
                <Veld naam={`usp.${i}.titel`} label="Titel" waarde={u.titel} />
                <Veld naam={`usp.${i}.tekst`} label="Tekst" waarde={u.tekst} lang />
              </div>
            </div>
          ))}
        </Blok>
        <Bewaar label="Over ons opslaan" />
      </form>
    </div>
  );
}
