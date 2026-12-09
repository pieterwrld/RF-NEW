import Link from "next/link";
import { Blok, InfoBody, InfoKop } from "@/components/Info";
import { Clock, Support, Truck } from "@/components/icons";

export const metadata = {
  title: "Contact",
  description:
    "Vragen over je bestelling, een maat of een retour? Mail ons, we antwoorden meestal binnen het uur.",
  alternates: { canonical: "/contact" },
};

const SNEL = [
  { Icoon: Truck, kop: "Waar is mijn pakket?", tekst: "Je track & trace komt per mail zodra het pakket is aangemeld.", naar: "/verzending", link: "Verzending en levering" },
  { Icoon: Support, kop: "Ik wil retourneren", tekst: "Binnen 14 dagen aanmelden, met je bestelnummer erbij.", naar: "/retourneren", link: "Retourneren" },
  { Icoon: Clock, kop: "Welke maat moet ik hebben?", tekst: "Vergelijk met de tabel, of mail ons het artikel en je gebruikelijke maat.", naar: "/maattabel", link: "Maattabel" },
];

export default function Contact() {
  return (
    <>
      <InfoKop
        kruimel="Contact"
        titel="Contact"
        lead="Elke dag bereikbaar van 9:00 tot 22:00. Meestal heb je binnen het uur antwoord, ook in het weekend."
      />
      <InfoBody>
        <Blok titel="Stuur ons een bericht">
          <p>
            Mail is het snelst, en dan hebben we het meteen zwart op wit. Zet je bestelnummer
            erbij als je vraag over een bestelling gaat; dan hoeven we niets terug te vragen.
          </p>
          <div className="not-prose mt-4 flex flex-wrap gap-2.5">
            <a
              href="mailto:support@ryanfashionshop.com"
              className="knop inline-flex h-12 items-center rounded-xl bg-bos px-6 text-[14px] font-bold text-white transition hover:bg-bos-2"
            >
              support@ryanfashionshop.com
            </a>
          </div>
        </Blok>

        <Blok titel="Misschien staat je antwoord er al">
          <div className="not-prose grid gap-3 sm:grid-cols-3">
            {SNEL.map(({ Icoon, kop, tekst, naar, link }) => (
              <div key={kop} className="rounded-xl border border-line p-5">
                <Icoon className="h-5 w-5 stroke-bos" />
                <p className="mt-2.5 text-[15px] font-semibold text-ink">{kop}</p>
                <p className="mt-1.5 text-[13px] leading-relaxed">{tekst}</p>
                <Link href={naar} className="mt-2.5 inline-block text-[13px] font-medium text-ink underline">
                  {link}
                </Link>
              </div>
            ))}
          </div>
          <p className="mt-4">
            Of loop de{" "}
            <Link href="/veelgestelde-vragen" className="font-medium text-ink underline">
              veelgestelde vragen
            </Link>{" "}
            door; daar staat het meeste al in.
          </p>
        </Blok>

        <Blok titel="Hoe snel we antwoorden">
          <p>
            Op werkdagen meestal binnen het uur, in het weekend wat rustiger maar we lezen mee.
            Gaat het over een bestelling die vandaag nog weg moet, mail dan vóór 17:00 uur.
          </p>
        </Blok>
      </InfoBody>
    </>
  );
}
