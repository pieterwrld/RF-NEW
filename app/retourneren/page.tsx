import { Blok, Hulp, InfoBody, InfoKop, Lijst, Stappen } from "@/components/Info";

export const metadata = {
  title: "Retourneren",
  description:
    "Binnen 14 dagen retour aanmelden bij Ryanfashion. Je krijgt een tegoedcode voor de webshop. Zo werkt het en dit zijn de voorwaarden.",
};

export default function Retourneren() {
  return (
    <>
      <InfoKop
        kruimel="Retourneren"
        titel="Retourneren"
        lead="Niet helemaal tevreden? Je kunt binnen 14 dagen een retour aanmelden. Je krijgt dan een tegoedcode voor de webshop, waarmee je zelf bestelt wat je wél wilt hebben."
      />
      <InfoBody>
        <Blok titel="Je krijgt een tegoedcode">
          <p>
            Wij keren geen geld terug en wij sturen ook geen vervangend artikel op. Een
            goedgekeurde retour wordt altijd een tegoedcode. Daarmee bestel je zelf op de site wat
            je wilt hebben: een andere maat, een ander model of iets heel anders.
          </p>
          <div className="not-prose grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-line p-5">
              <span className="micro text-bos">Onbeperkt geldig</span>
              <p className="mt-1.5 text-[16px] font-bold tracking-tight text-ink">Tegoedcode</p>
              <p className="mt-2 text-[14px] leading-relaxed">
                Je krijgt het bedrag dat je voor het artikel hebt betaald als code voor de webshop.
                Die code verloopt niet, dus je hoeft niets te overhaasten.
              </p>
            </div>
            <div className="rounded-xl border border-line p-5">
              <span className="micro text-bos">Goed om te weten</span>
              <p className="mt-1.5 text-[16px] font-bold tracking-tight text-ink">
                De prijs van vandaag geldt
              </p>
              <p className="mt-2 text-[14px] leading-relaxed">
                Je tegoed is een vast bedrag, geen vastgezette prijs. Kocht je tijdens een actie en
                is het artikel inmiddels weer vol tarief, dan betaal je het verschil bij.
              </p>
            </div>
          </div>
          <p>
            Je nieuwe bestelling loopt verder gewoon als een normale bestelling: de verzendkosten
            daarvan zijn voor eigen rekening, en vanaf {"€"}250 is de verzending gratis.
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
              ["Labels en tickets er nog aan.", "Een artikel waarvan de labels eraf zijn kunnen wij niet aannemen."],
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
            &amp; trace. De verzendkosten van de bestelling die je daarna met je tegoedcode plaatst
            zijn ook voor eigen rekening.
          </p>
        </Blok>

        <Blok titel="Zo meld je je retour aan">
          <Stappen
            stappen={[
              ["Neem contact op", "Mail ons binnen 14 dagen je bestelnummer en de reden van je retour."],
              ["Ontvang het retouradres", "Je krijgt van ons het retouradres en een bevestiging dat je retour in behandeling is."],
              ["Verstuur je pakket", "Verpak het artikel zorgvuldig, verstuur het met track & trace en bewaar je verzendbewijs."],
              ["Je krijgt je tegoedcode", "Na ontvangst en controle sturen wij je binnen enkele werkdagen je tegoedcode per mail."],
              ["Bestel wat je wilt", "Vul de code in de kassa in bij Kortingscode. Het bedrag gaat er meteen af."],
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
