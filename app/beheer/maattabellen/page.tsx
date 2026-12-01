import { redirect } from "next/navigation";
import { isIngelogd } from "@/lib/beheer-auth";
import { getBeheerd } from "@/lib/inhoud";
import { navCats } from "@/lib/catalog";
import { Bewaar, Blok, Veld } from "@/components/beheer/Velden";
import { bewaarMaattabel, koppelProductMaat, verwijderMaattabel } from "../acties";

export const dynamic = "force-dynamic";

/* ==========================================================================
   Maattabellen.

   Eén tabel kan door meerdere categorieën gedeeld worden, want een maat M
   bij truien is dezelfde als bij shirts. Daarom staan de tabellen op een
   eigen sleutel en koppel je ze daarna aan een categorie of aan een los
   artikel.

   Welke tabel een product krijgt, wordt in die volgorde bepaald:
     1. een tabel die expliciet aan dat product hangt
     2. de tabel van een van zijn categorieën
     3. de tabel onder de sleutel "standaard", als die er is
   Vindt hij niets, dan verschijnt er ook geen maattabelknop.
   ========================================================================== */

export default async function Maattabellen() {
  if (!(await isIngelogd())) redirect("/beheer/inloggen");
  const [beheerd, cats] = await Promise.all([getBeheerd(), navCats(40)]);
  const tabellen = beheerd.maattabellen ?? {};
  const koppeling = beheerd.maatPerProduct ?? {};

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-[24px] font-bold tracking-tight">Maattabellen</h1>
        <p className="mt-2 max-w-[66ch] text-[14px] leading-relaxed text-mute">
          Geef een tabel de sleutel van een categorie, dan krijgt elk artikel uit die categorie
          hem vanzelf. De sleutel <code className="rounded bg-surf-2 px-1">standaard</code> geldt
          voor alles waar niets anders voor is ingesteld. Onderaan kun je voor een los artikel
          een afwijkende tabel kiezen.
        </p>
      </div>

      {/* ------------------------------------------------ bestaande tabellen */}
      {Object.entries(tabellen).map(([sleutel, t]) => (
        <form key={sleutel} action={bewaarMaattabel} className="space-y-4">
          <input type="hidden" name="sleutel" value={sleutel} />
          <Blok titel={`${t.naam} — ${sleutel}`}>
            <Veld naam="naam" label="Naam in de winkel" waarde={t.naam} />
            <Veld
              naam="kolommen"
              label="Kolommen"
              waarde={t.kolommen.join("; ")}
              hint="Gescheiden door een puntkomma, bijvoorbeeld: Maat; Borst; Lengte"
            />
            <label className="block">
              <span className="text-[13px] font-medium">Rijen</span>
              <textarea
                name="rijen"
                rows={Math.min(14, Math.max(4, t.rijen.length + 1))}
                defaultValue={t.rijen.map((r) => r.join("; ")).join("\n")}
                className="mt-1.5 w-full rounded-lg border border-line bg-surf px-3 py-2 font-mono text-[13px] outline-none focus:border-bos"
              />
              <span className="mt-1 block text-[12px] text-mute">
                Eén maat per regel, waarden gescheiden door een puntkomma. Plakken vanuit een
                spreadsheet werkt ook.
              </span>
            </label>
            <Veld naam="toelichting" label="Toelichting onder de tabel" waarde={t.toelichting} lang />

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Bewaar />
              <button
                type="submit"
                formAction={verwijderMaattabel}
                className="text-[13px] text-mute transition hover:text-red-700"
              >
                Verwijderen
              </button>
            </div>
          </Blok>
        </form>
      ))}

      {/* ------------------------------------------------------ nieuwe tabel */}
      <form action={bewaarMaattabel} className="space-y-4">
        <Blok
          titel="Nieuwe maattabel"
          uitleg="Gebruik als sleutel de slug van een categorie, of het woord standaard."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Veld
              naam="sleutel"
              label="Sleutel"
              hint={`Bestaande categorieën: ${cats.slice(0, 8).map((c) => c.slug).join(", ")}`}
            />
            <Veld naam="naam" label="Naam in de winkel" />
          </div>
          <Veld
            naam="kolommen"
            label="Kolommen"
            hint="Bijvoorbeeld: Maat; Borst (cm); Lengte (cm)"
          />
          <label className="block">
            <span className="text-[13px] font-medium">Rijen</span>
            <textarea
              name="rijen"
              rows={6}
              placeholder={"S; 96; 70\nM; 102; 72\nL; 108; 74"}
              className="mt-1.5 w-full rounded-lg border border-line bg-surf px-3 py-2 font-mono text-[13px] outline-none focus:border-bos"
            />
          </label>
          <Veld naam="toelichting" label="Toelichting onder de tabel" lang />
          <Bewaar label="Tabel toevoegen" />
        </Blok>
      </form>

      {/* ------------------------------------------------- per product */}
      <form action={koppelProductMaat} className="space-y-4">
        <Blok
          titel="Afwijkende tabel voor één artikel"
          uitleg="Voor een stuk dat anders valt dan de rest van zijn categorie. Laat de tabel leeg om de koppeling weer te verwijderen."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Veld
              naam="slug"
              label="Productslug"
              hint="Het laatste deel van de productlink, bijvoorbeeld prada-american-cup-sneakers-black"
            />
            <Veld
              naam="tabel"
              label="Sleutel van de tabel"
              hint={
                Object.keys(tabellen).length
                  ? `Beschikbaar: ${Object.keys(tabellen).join(", ")}`
                  : "Maak eerst een tabel aan"
              }
            />
          </div>
          <Bewaar label="Koppeling opslaan" />
        </Blok>
      </form>

      {Object.keys(koppeling).length > 0 && (
        <Blok titel="Huidige koppelingen per artikel">
          <ul className="space-y-1.5 text-[13.5px]">
            {Object.entries(koppeling).map(([slug, tabel]) => (
              <li key={slug} className="flex flex-wrap gap-x-2">
                <code className="rounded bg-surf-2 px-1.5">{slug}</code>
                <span className="text-mute">krijgt</span>
                <strong>{tabel}</strong>
              </li>
            ))}
          </ul>
        </Blok>
      )}
    </div>
  );
}
