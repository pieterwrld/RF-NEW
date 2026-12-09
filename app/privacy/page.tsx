import { Blok, Hulp, InfoBody, InfoKop, Lijst } from "@/components/Info";

export const metadata = {
  title: "Privacybeleid",
  description:
    "Welke gegevens Ryanfashion verzamelt, waarom, met wie we ze delen en welke rechten je hebt.",
};

export default function Privacy() {
  return (
    <>
      <InfoKop
        kruimel="Privacy"
        titel="Privacybeleid"
        lead="Wij gaan zorgvuldig om met je gegevens. Op deze pagina lees je welke gegevens wij verzamelen, waarom wij dat doen en welke rechten je hebt."
      />
      <InfoBody>
        <Blok nr="01" titel="Welke gegevens wij verzamelen">
          <p>
            Wij verzamelen alleen wat nodig is om je bestelling te verwerken en je goed te kunnen
            helpen.
          </p>
          <Lijst
            items={[
              ["Naam", "— om je bestelling en verzending op naam te zetten."],
              ["Adresgegevens", "— om je bestelling te kunnen bezorgen."],
              ["E-mailadres", "— voor je orderbevestiging en je track & trace."],
              ["Telefoonnummer", "— zodat de vervoerder je kan bereiken bij de bezorging."],
              ["Betaalgegevens", "— verwerkt door onze betaalprovider; wij bewaren die niet zelf."],
              ["Bestelgeschiedenis", "— om je te kunnen helpen bij vragen, garantie of retouren."],
            ]}
          />
        </Blok>

        <Blok nr="02" titel="Waarom wij deze gegevens gebruiken">
          <ul className="space-y-2">
            {[
              "Het verwerken en bezorgen van je bestelling",
              "Het afhandelen van je betaling",
              "Het beantwoorden van je vragen",
              "Het afhandelen van retouren, tegoedcodes en garantie",
              "Het voldoen aan onze wettelijke administratieplicht",
            ].map((t) => (
              <li key={t} className="flex gap-2.5">
                <span aria-hidden className="mt-[9px] h-[5px] w-[5px] shrink-0 rounded-full bg-bos" />
                {t}
              </li>
            ))}
          </ul>
          <p className="font-medium text-ink">
            Wij gebruiken je gegevens niet voor advertenties en verkopen ze nooit aan derden.
          </p>
        </Blok>

        <Blok nr="03" titel="Met wie wij gegevens delen">
          <p>Alleen met partijen die nodig zijn om je bestelling uit te voeren:</p>
          <Lijst
            items={[
              ["Vervoerders", "— voor de bezorging krijgen zij je naam, adres en telefoonnummer."],
              ["Betaalprovider", "— voor het veilig afhandelen van je betaling."],
              ["Hostingpartij", "— onze website en bestellingen staan op een beveiligde server."],
            ]}
          />
          <p>
            Deze partijen mogen je gegevens uitsluitend gebruiken voor het uitvoeren van hun
            opdracht, en niet voor eigen doeleinden.
          </p>
        </Blok>

        <Blok nr="04" titel="Cookies">
          <p>
            Onze website gebruikt cookies. Wij zetten geen trackingcookies in en gebruiken geen
            advertentiepixels of analysetools zoals Google Analytics.
          </p>
          <p>
            De cookies die wij plaatsen zijn functioneel en nodig om de webshop te laten werken:
            het onthouden van je winkelwagen en het netjes afhandelen van het bestelproces. Zonder
            die cookies werkt de site niet goed. Je kunt cookies op elk moment verwijderen via de
            instellingen van je browser.
          </p>
        </Blok>

        <Blok nr="05" titel="Hoelang wij je gegevens bewaren">
          <p>
            Niet langer dan nodig. Ordergegevens bewaren wij zeven jaar, omdat wij daartoe
            wettelijk verplicht zijn vanuit de fiscale administratieplicht. Correspondentie bewaren
            wij zolang dat nodig is om je goed te kunnen helpen, en daarna niet langer.
          </p>
        </Blok>

        <Blok nr="06" titel="Beveiliging">
          <p>
            Onze website werkt met een beveiligde verbinding en wij treffen passende technische en
            organisatorische maatregelen om misbruik, verlies of onbevoegde toegang tegen te gaan.
          </p>
          <p>
            Heb je het idee dat je gegevens niet goed beveiligd zijn, of zijn er aanwijzingen van
            misbruik? Neem dan direct contact met ons op.
          </p>
        </Blok>

        <Blok nr="07" titel="Jouw rechten">
          <p>Je hebt op elk moment het recht om:</p>
          <ul className="space-y-2">
            {[
              "Je gegevens in te zien",
              "Je gegevens te laten corrigeren",
              "Je gegevens te laten verwijderen",
              "Bezwaar te maken tegen de verwerking van je gegevens",
              "Je gegevens over te laten dragen aan een andere partij",
            ].map((t) => (
              <li key={t} className="flex gap-2.5">
                <span aria-hidden className="mt-[9px] h-[5px] w-[5px] shrink-0 rounded-full bg-bos" />
                {t}
              </li>
            ))}
          </ul>
          <p>
            Stuur je verzoek naar{" "}
            <a className="font-medium text-ink underline" href="mailto:info@ryanfashionshop.com">
              info@ryanfashionshop.com
            </a>
            . Wij reageren binnen vier weken. Om zeker te weten dat het verzoek van jou komt, kunnen
            wij je vragen jezelf te identificeren.
          </p>
          <p>
            Ben je niet tevreden over hoe wij met je gegevens omgaan, dan heb je het recht een
            klacht in te dienen bij de Autoriteit Persoonsgegevens.
          </p>
        </Blok>

        <Hulp tekst="Vragen over je privacy? Neem gerust contact op. Wij reageren doorgaans binnen enkele werkdagen." />
      </InfoBody>
    </>
  );
}
