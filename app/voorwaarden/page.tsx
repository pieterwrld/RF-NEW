import Link from "next/link";
import { Blok, Hulp, InfoBody, InfoKop, Lijst } from "@/components/Info";
import content from "@/data/content.json";

export const metadata = {
  title: "Algemene voorwaarden",
  description:
    "De voorwaarden waaronder je bij Ryanfashion bestelt: prijzen, levering, betaling, retouren en garantie.",
};

/* De bedrijfsgegevens staan in het beheerpaneel. Zolang ze er niet in
   staan laten wij dat blok weg: een lege regel met "KvK:" erachter is
   erger dan geen regel. */
const bedrijf = content.shop.bedrijf;
const heeftBedrijf = Boolean(bedrijf?.naam || bedrijf?.kvk);

export default function Voorwaarden() {
  return (
    <>
      <InfoKop
        kruimel="Algemene voorwaarden"
        titel="Algemene voorwaarden"
        lead="Deze voorwaarden gelden voor elke bestelling die je bij Ryanfashion plaatst. Ze staan hier in gewone taal, zodat je ze ook echt kunt lezen."
      />
      <InfoBody>
        {heeftBedrijf && (
          <Blok nr="01" titel="Wie wij zijn">
            <Lijst
              items={[
                ...(bedrijf.naam ? ([["Naam", `— ${bedrijf.naam}`]] as [string, string][]) : []),
                ...(bedrijf.adres ? ([["Adres", `— ${bedrijf.adres}`]] as [string, string][]) : []),
                ...(bedrijf.kvk ? ([["KvK", `— ${bedrijf.kvk}`]] as [string, string][]) : []),
                ...(bedrijf.btw ? ([["Btw-nummer", `— ${bedrijf.btw}`]] as [string, string][]) : []),
                ["E-mail", "— support@ryanfashionshop.com"],
              ]}
            />
          </Blok>
        )}

        <Blok nr={heeftBedrijf ? "02" : "01"} titel="Je bestelling">
          <p>
            Een overeenkomst komt tot stand zodra je bestelling door ons is bevestigd. Je krijgt
            daarvan altijd een bevestiging per e-mail, met een overzicht van wat je hebt besteld.
          </p>
          <p>
            Wij houden onze voorraad bij per maat. Mocht een artikel na je bestelling toch niet
            leverbaar blijken, dan laten wij dat zo snel mogelijk weten en krijg je het bedrag van
            dat artikel terug.
          </p>
        </Blok>

        <Blok nr={heeftBedrijf ? "03" : "02"} titel="Prijzen">
          <p>
            Alle prijzen op deze site zijn in euro&apos;s en inclusief btw. Verzendkosten komen daar
            apart bij; wat je betaalt zie je in de kassa voordat je afrekent.
          </p>
          <p>
            Wij doen ons best om prijzen en beschrijvingen juist weer te geven. Bij een duidelijke
            fout, bijvoorbeeld een artikel van honderden euro&apos;s dat voor een paar euro in de
            winkel staat, zijn wij niet verplicht de bestelling tegen die prijs uit te voeren. Wij
            nemen dan contact met je op en je krijgt je geld terug.
          </p>
        </Blok>

        <Blok nr={heeftBedrijf ? "04" : "03"} titel="Betalen">
          <p>
            Je betaalt direct bij het afrekenen, via de betaalmethodes die in de kassa staan. De
            betaling wordt afgehandeld door onze betaalprovider; wij bewaren je betaalgegevens niet
            zelf. Wij versturen je bestelling pas nadat de betaling is bevestigd.
          </p>
        </Blok>

        <Blok nr={heeftBedrijf ? "05" : "04"} titel="Levering">
          <p>
            Bestel je op een werkdag vóór 17:00 uur en is je betaling binnen, dan gaat je pakket
            dezelfde dag nog weg. Levertijden zijn een richtlijn en geen harde toezegging: drukte
            bij de vervoerder, feestdagen en het weer kunnen de bezorging vertragen.
          </p>
          <p>
            Het risico van beschadiging of verlies ligt bij ons tot het moment waarop het pakket bij
            jou of bij een door jou aangewezen afhaalpunt is afgeleverd. Vul je adres zorgvuldig in:
            bij een onjuist adres zijn de kosten van opnieuw verzenden voor eigen rekening.
          </p>
          <p>
            Alle details staan op{" "}
            <Link href="/verzending" className="font-medium text-ink underline">
              Verzending en levering
            </Link>
            .
          </p>
        </Blok>

        <Blok nr={heeftBedrijf ? "06" : "05"} titel="Retourneren">
          <p>
            Je kunt binnen 14 dagen na ontvangst een retour aanmelden. Wij keren geen geld uit en
            sturen geen vervangend artikel op: een goedgekeurde retour wordt een tegoedcode ter
            waarde van het bedrag dat je voor het artikel hebt betaald. Daarmee bestel je zelf
            opnieuw op de site, tegen de prijs die op dat moment geldt. Het artikel moet nieuw en
            ongedragen zijn, met de labels er nog aan en in de originele verpakking. De
            retourkosten zijn voor eigen rekening.
          </p>
          <p>
            De volledige voorwaarden en de stappen staan op{" "}
            <Link href="/retourneren" className="font-medium text-ink underline">
              Retourneren
            </Link>
            .
          </p>
        </Blok>

        <Blok nr={heeftBedrijf ? "07" : "06"} titel="Garantie">
          <p>
            Je hebt recht op een artikel dat doet wat je ervan mag verwachten. Is er sprake van een
            fabricagefout, neem dan contact met ons op met je bestelnummer en foto&apos;s van het
            probleem. Wij lossen het dan op: herstellen, vervangen of een tegoedcode.
          </p>
          <p>
            Schade door normaal gebruik, verkeerd wassen of een ongeluk valt hier niet onder.
          </p>
        </Blok>

        <Blok nr={heeftBedrijf ? "08" : "07"} titel="Klachten">
          <p>
            Ben je ergens niet tevreden over, laat het ons dan weten via
            support@ryanfashionshop.com. Wij reageren doorgaans binnen enkele werkdagen en zoeken
            samen met je naar een oplossing. Komen we er onderling niet uit, dan kun je je klacht
            voorleggen aan de geschillencommissie of aan het Europese
            ODR-platform.
          </p>
        </Blok>

        <Blok nr={heeftBedrijf ? "09" : "08"} titel="Privacy">
          <p>
            Hoe wij met je gegevens omgaan staat in ons{" "}
            <Link href="/privacy" className="font-medium text-ink underline">
              privacybeleid
            </Link>
            .
          </p>
        </Blok>

        <Blok nr={heeftBedrijf ? "10" : "09"} titel="Toepasselijk recht">
          <p>
            Op deze voorwaarden en op elke overeenkomst tussen jou en ons is Nederlands recht van
            toepassing.
          </p>
        </Blok>

        <Hulp tekst="Iets onduidelijk in deze voorwaarden? Mail ons gerust, dan leggen we het in gewone taal uit." />
      </InfoBody>
    </>
  );
}
