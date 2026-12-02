import { Blok, Hulp, InfoBody, InfoKop, Lijst, Stappen } from "@/components/Info";

export const metadata = {
  title: "Verzending en levering",
  description:
    "Voor 17:00 besteld is morgen in huis. Verzendkosten, levertijden en track & trace van Ryanfashion.",
};

const TARIEVEN = [
  { land: "Nederland", prijs: "€ 9,99", gratis: "Vanaf € 250 gratis", tijd: "Doorgaans de volgende werkdag" },
  { land: "België", prijs: "€ 14,99", gratis: "Vanaf € 250 gratis", tijd: "Doorgaans binnen 1 tot 3 werkdagen" },
  { land: "Duitsland", prijs: "€ 14,99", gratis: "—", tijd: "Doorgaans binnen 2 tot 5 werkdagen" },
];

export default function Verzending() {
  return (
    <>
      <InfoKop
        kruimel="Verzending en levering"
        titel="Verzending en levering"
        lead="Voor 17:00 besteld, morgen in huis. Wij verzenden snel, verzekerd en met track & trace, zodat je precies weet waar je bestelling is."
      />
      <InfoBody>
        <Blok titel="Wat verzending kost">
          <div className="not-prose overflow-hidden rounded-xl border border-line">
            <table className="w-full text-[14px]">
              <thead>
                <tr className="border-b border-line bg-surf-2 text-left">
                  <th className="px-4 py-3 font-semibold text-ink">Bezorgland</th>
                  <th className="px-4 py-3 font-semibold text-ink">Kosten</th>
                  <th className="px-4 py-3 font-semibold text-ink">Gratis vanaf</th>
                  <th className="hidden px-4 py-3 font-semibold text-ink sm:table-cell">Levertijd</th>
                </tr>
              </thead>
              <tbody>
                {TARIEVEN.map((t) => (
                  <tr key={t.land} className="border-b border-line last:border-0">
                    <td className="px-4 py-3 font-medium text-ink">{t.land}</td>
                    <td className="tnum px-4 py-3">{t.prijs}</td>
                    <td className="px-4 py-3">{t.gratis}</td>
                    <td className="hidden px-4 py-3 sm:table-cell">{t.tijd}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            Bestel je voor € 250 of meer, dan verzenden wij gratis naar Nederland en België. Naar
            Duitsland geldt dat niet; daar blijft het € 14,99.
          </p>
          <p>
            Het bedrag dat je betaalt zie je in de kassa, zodra je je postcode en woonplaats hebt
            ingevuld. In je winkelwagen zie je ook hoeveel er nog bij moet voor de gratis grens.
          </p>
        </Blok>

        <Blok titel="Voor 17:00 besteld, morgen in huis">
          <p>
            Bestellingen die op werkdagen vóór 17:00 uur zijn geplaatst én betaald gaan dezelfde dag
            nog de deur uit. In Nederland heb je je pakket dan doorgaans de volgende werkdag.
          </p>
          <Lijst
            items={[
              ["Werkdagen.", "Bestel je na 17:00 uur of in het weekend, dan gaat je pakket op de eerstvolgende werkdag weg."],
              ["Na betaling.", "De verzenddag telt vanaf het moment dat je betaling binnen is, niet vanaf het plaatsen van de bestelling."],
              ["Op voorraad.", "Dit geldt voor artikelen die direct leverbaar zijn. Is iets toch niet voorradig, dan horen we het meteen van je."],
            ]}
          />
        </Blok>

        <Blok titel="Track & trace">
          <p>
            Zodra je pakket is aangemeld bij de vervoerder krijg je automatisch je track &amp;
            trace-code. Daarmee volg je je bestelling van ons magazijn tot aan je voordeur.
          </p>
          <p>
            Geen code ontvangen? Mail ons je bestelnummer, dan sturen wij hem je direct toe.
          </p>
        </Blok>

        <Blok titel="Hoe de bezorging loopt">
          <Stappen
            stappen={[
              ["Bestelling geplaatst", "Je krijgt meteen een bevestiging met een overzicht van je bestelling."],
              ["Zorgvuldig ingepakt", "Je artikelen worden gecontroleerd en verpakt zoals je van een merkkledingzaak mag verwachten."],
              ["Onderweg naar jou", "Je krijgt je track & trace-code en volgt de bezorging live."],
              ["Geleverd", "Niet thuis? De vervoerder biedt het pakket opnieuw aan of levert het bij een afhaalpunt in de buurt."],
            ]}
          />
        </Blok>

        <Blok titel="Goed om te weten">
          <Lijst
            items={[
              ["Controleer je adres.", "Bij een onjuist adres zijn de kosten van opnieuw verzenden voor eigen rekening."],
              ["Verzekerd verzonden.", "Alle pakketten gaan verzekerd en met track & trace de deur uit."],
              ["Levertijd is een richtlijn.", "Drukte bij de vervoerder, feestdagen of het weer kunnen de bezorging vertragen."],
              ["Pakket beschadigd?", "Neem binnen 48 uur na ontvangst contact op, dan lossen wij het voor je op."],
            ]}
          />
        </Blok>

        <Hulp tekst="Vragen over je bezorging? Mail ons je bestelnummer, dan zoeken we het voor je uit. We zijn elke dag bereikbaar van 9:00 tot 22:00." />
      </InfoBody>
    </>
  );
}
