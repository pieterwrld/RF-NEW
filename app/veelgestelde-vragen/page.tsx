import Link from "next/link";
import Accordion from "@/components/Accordion";
import { Hulp, InfoBody, InfoKop } from "@/components/Info";

export const metadata = {
  title: "Veelgestelde vragen",
  description:
    "Antwoord op de vragen die wij het vaakst krijgen: bezorging, maten, retourneren, betalen en de echtheid van onze merken.",
};

const GROEPEN: { kop: string; vragen: { q: string; a: string }[] }[] = [
  {
    kop: "Bestellen en betalen",
    vragen: [
      {
        q: "Hoe weet ik of mijn maat nog op voorraad is?",
        a: "Op elke productpagina staan de maten die er nog zijn. Een maat die op is staat doorgestreept met 'Mail mij' eronder; vul daar je naam en e-mailadres in en je krijgt bericht zodra hij terug is.",
      },
      {
        q: "Hoe kan ik betalen?",
        a: "In de kassa zie je de betaalmethodes die onze winkel aanbiedt. Je rondt de betaling af bij je eigen bank; wij krijgen je betaalgegevens nooit te zien.",
      },
      {
        q: "Kan ik mijn bestelling nog aanpassen?",
        a: "Zolang het pakket nog niet weg is lukt dat meestal. Mail ons zo snel mogelijk je bestelnummer en wat er anders moet. Is hij al verzonden, dan kun je na ontvangst een retour aanmelden.",
      },
      {
        q: "Krijg ik een factuur?",
        a: "Ja, de bevestiging die je per e-mail krijgt is tegelijk je factuur, met de btw erop gespecificeerd.",
      },
    ],
  },
  {
    kop: "Bezorging",
    vragen: [
      {
        q: "Wanneer heb ik mijn bestelling in huis?",
        a: "Bestel je op een werkdag vóór 17:00 uur en is je betaling binnen, dan gaat je pakket dezelfde dag nog weg. In Nederland heb je het doorgaans de volgende werkdag.",
      },
      {
        q: "Wat kost de verzending?",
        a: "Binnen Nederland € 9,99, naar België en Duitsland € 14,99. Vanaf € 250 is de verzending gratis naar Nederland en België. Het exacte bedrag zie je in de kassa zodra je je postcode en woonplaats hebt ingevuld.",
      },
      {
        q: "Kan ik mijn pakket volgen?",
        a: "Ja. Zodra je pakket is aangemeld bij de vervoerder krijg je automatisch je track & trace-code per e-mail.",
      },
      {
        q: "Ik was niet thuis, wat nu?",
        a: "De vervoerder biedt het pakket nog een keer aan of levert het bij een afhaalpunt in de buurt. In je track & trace zie je wat er is gebeurd.",
      },
    ],
  },
  {
    kop: "Maten en pasvorm",
    vragen: [
      {
        q: "Welke maat moet ik hebben?",
        a: "Op de productpagina staat per artikel wat we erover weten. Twijfel je tussen twee maten, mail ons dan even met het artikel erbij; dat scheelt een retour.",
      },
      {
        q: "Vallen de maten normaal uit?",
        a: "Dat verschilt per merk. Bij een artikel waarvan wij weten dat het klein of ruim valt, zeggen wij dat erbij op de productpagina.",
      },
    ],
  },
  {
    kop: "Retourneren",
    vragen: [
      {
        q: "Kan ik mijn bestelling terugsturen?",
        a: "Je kunt binnen 14 dagen een retour aanmelden. Wij keren geen geld uit en sturen geen vervangend artikel op. Je krijgt een tegoedcode ter waarde van wat je hebt betaald, waarmee je zelf opnieuw bestelt. Die code verloopt niet.",
      },
      {
        q: "Wie betaalt de retourkosten?",
        a: "Die zijn voor eigen rekening, en dat geldt ook voor de verzendkosten van de bestelling die je daarna met je tegoedcode plaatst. Bewaar altijd je verzendbewijs en track & trace.",
      },
      {
        q: "Hoe meld ik een retour aan?",
        a: "Mail ons binnen 14 dagen je bestelnummer en de reden. Je krijgt dan het retouradres en een bevestiging van je keuze.",
      },
    ],
  },
  {
    kop: "Onze artikelen",
    vragen: [
      {
        q: "Zijn jullie artikelen echt?",
        a: "Ja. Alles wat je hier ziet ligt in ons eigen magazijn en is op echtheid gecontroleerd voordat het online gaat. Is er ooit twijfel, dan horen we het graag meteen.",
      },
      {
        q: "Waarom zijn de prijzen lager dan in de winkel?",
        a: "Wij kopen per partij in en hebben geen dure winkelpanden. Dat verschil geven we door.",
      },
      {
        q: "Komt een uitverkocht artikel terug?",
        a: "Soms wel, soms niet; het hangt ervan af wat we kunnen inkopen. Laat je e-mailadres achter bij de maat die je zoekt, dan krijg je als eerste bericht.",
      },
    ],
  },
];

export default function Faq() {
  return (
    <>
      <InfoKop
        kruimel="Veelgestelde vragen"
        titel="Veelgestelde vragen"
        lead="De vragen die wij het vaakst krijgen, met een eerlijk antwoord. Staat jouw vraag er niet bij, mail ons dan gerust."
      />
      <InfoBody>
        <div className="grid gap-10 lg:grid-cols-[220px_1fr] lg:gap-14">
          <nav className="lg:sticky lg:top-[calc(var(--vast-h)+1.5rem)] lg:self-start">
            <p className="micro mb-3 text-mute">Onderwerpen</p>
            <ul className="space-y-1.5 text-[14px]">
              {GROEPEN.map((g) => (
                <li key={g.kop}>
                  <a href={`#${g.kop.toLowerCase().replace(/\s+/g, "-")}`} className="text-mute hover:text-ink">
                    {g.kop}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="min-w-0 space-y-9">
            {GROEPEN.map((g) => (
              <section key={g.kop} id={g.kop.toLowerCase().replace(/\s+/g, "-")} className="scroll-mt-28">
                <h2 className="text-[17px] font-bold tracking-tight">{g.kop}</h2>
                <div className="mt-3">
                  <Accordion panels={g.vragen.map((v) => ({ title: v.q, body: v.a }))} />
                </div>
              </section>
            ))}

            <p className="text-[14px] text-mute">
              Meer weten over bezorging of retouren? Die staan uitgebreid op{" "}
              <Link href="/verzending" className="font-medium text-ink underline">
                Verzending en levering
              </Link>{" "}
              en{" "}
              <Link href="/retourneren" className="font-medium text-ink underline">
                Retourneren
              </Link>
              .
            </p>
          </div>
        </div>

        <Hulp tekst="Staat je vraag er niet tussen? Mail ons. We zijn elke dag bereikbaar van 9:00 tot 22:00 en antwoorden meestal binnen het uur." />
      </InfoBody>
    </>
  );
}
