import { Blok, Hulp, InfoBody, InfoKop, Lijst, Stappen } from "@/components/Info";

export const metadata = {
  title: "Retourneren",
  description:
    "Binnen 14 dagen ruilen of een tegoedbon. Zo meld je je retour aan bij Ryanfashion en dit zijn de voorwaarden.",
};

export default function Retourneren() {
  return (
    <>
      <InfoKop
        kruimel="Retourneren"
        titel="Retourneren"
        lead="Niet helemaal tevreden? Je kunt binnen 14 dagen een retour aanmelden. Hieronder lees je precies hoe het werkt en waar je artikel aan moet voldoen."
      />
      <InfoBody>
        <Blok titel="Je hebt twee mogelijkheden">
          <div className="not-prose grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-line p-5">
              <span className="micro text-bos">Meest gekozen</span>
              <p className="mt-1.5 text-[16px] font-bold tracking-tight text-ink">Ruilen</p>
              <p className="mt-2 text-[14px] leading-relaxed">
                Andere maat, of liever een ander artikel? Wij sturen het vervangende artikel naar je
                toe. De verzendkosten daarvan zijn voor eigen rekening.
              </p>
            </div>
            <div className="rounded-xl border border-line p-5">
              <span className="micro text-bos">Onbeperkt geldig</span>
              <p className="mt-1.5 text-[16px] font-bold tracking-tight text-ink">Tegoedbon</p>
              <p className="mt-2 text-[14px] leading-relaxed">
                Kies je voor een tegoedbon, dan krijg je de waarde van je aankoopbedrag als tegoed.
                Die tegoedbon verloopt niet.
              </p>
            </div>
          </div>
          <p>
            Wij keren geen geld terug. Een retour wordt dus altijd een ruiling of een tegoedbon.
          </p>
        </Blok>

        <Blok titel="Waar je artikel aan moet voldoen">
          <p>
            Wij verkopen exclusieve merkkleding. Om de kwaliteit te kunnen garanderen nemen wij
            alleen retouren aan die aan al deze punten voldoen.
          </p>
          <Lijst
            items={[
              ["Nieuw en ongedragen.", "Geen gebruikssporen, geurtjes of wasbeurt."],
              ["Labels en tickets er nog aan.", "Een artikel waarvan de labels eraf zijn kunnen wij niet ruilen."],
              ["Originele verpakking.", "Inclusief doos, hoes, stofzak en eventuele accessoires."],
              ["Binnen 14 dagen aangemeld.", "Gerekend vanaf de dag waarop je de bestelling hebt ontvangen."],
              ["Onbeschadigd verzonden.", "Verpak je retour stevig, zoals je het artikel zelf hebt ontvangen."],
            ]}
          />
          <p>
            Voldoet een retour hier niet aan, dan kunnen wij hem helaas niet aannemen. Het artikel
            gaat dan op jouw kosten terug.
          </p>
        </Blok>

        <Blok titel="Wat een retour kost">
          <p>
            De retourkosten zijn voor eigen rekening, en het risico van de zending ligt bij jou
            totdat het pakket bij ons binnen is. Bewaar daarom altijd je verzendbewijs en je track
            &amp; trace. Kies je voor ruilen, dan zijn ook de verzendkosten van het vervangende
            artikel voor eigen rekening.
          </p>
        </Blok>

        <Blok titel="Zo meld je je retour aan">
          <Stappen
            stappen={[
              ["Neem contact op", "Mail ons binnen 14 dagen je bestelnummer en de reden van je retour."],
              ["Ontvang instructies", "Je krijgt het retouradres en een bevestiging van je keuze: ruilen of een tegoedbon."],
              ["Verstuur je pakket", "Verpak het artikel zorgvuldig, verstuur het met track & trace en bewaar je verzendbewijs."],
              ["Wij handelen het af", "Na ontvangst en controle verwerken wij je retour binnen enkele werkdagen."],
            ]}
          />
        </Blok>

        <Blok titel="Niet te retourneren">
          <ul className="space-y-2">
            {[
              "Artikelen die zijn gedragen, gewassen of beschadigd",
              "Artikelen zonder originele labels of verpakking",
              "Parfum en cosmetica waarvan de verzegeling is verbroken",
              "Sieraden en accessoires waarvan de verzegeling is verbroken",
              "Op maat gemaakte of gepersonaliseerde artikelen",
            ].map((t) => (
              <li key={t} className="flex gap-2.5">
                <span aria-hidden className="mt-[9px] h-[5px] w-[5px] shrink-0 rounded-full bg-bos" />
                {t}
              </li>
            ))}
          </ul>
        </Blok>

        <Hulp tekst="Twijfel je over een maat voordat je bestelt? Mail ons gerust, dan denken we met je mee. Dat scheelt een retour." />
      </InfoBody>
    </>
  );
}
