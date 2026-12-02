/* ==========================================================================
   Footer.

   Vier delen onder elkaar: een belofte met inschrijving, de kolommen,
   de betaalmethodes, en onderaan het woordmerk dat de regel precies vult.

   Dat vullen gaat via SVG: de tekst krijgt een vaste textLength, dus hij
   past bij elke schermbreedte exact in het vak. Geen gemeten deelgetal dat
   bij een andere letter weer scheef staat.
   ========================================================================== */

import Link from "next/link";
import Logo from "./Logo";
import { Clock, Instagram, Lock, Retour, Shield, Support, Tiktok, Truck } from "./icons";

const SOCIAL = {
  tiktok: "https://www.tiktok.com/@ryanfashion_",
  instagram: "https://www.instagram.com/ryanfashion_",
};

const BELOFTES = [
  { icoon: Truck, titel: "Morgen in huis", sub: "Voor 17:00 besteld op werkdagen" },
  { icoon: Retour, titel: "14 dagen retour", sub: "Ongedragen en met labels" },
  { icoon: Shield, titel: "Garantie", sub: "Bij fabricagefouten" },
  { icoon: Lock, titel: "Veilig betalen", sub: "iDEAL, via je eigen bank" },
];

const HULP: [string, string][] = [
  ["Verzending en levering", "/verzending"],
  ["Retourneren", "/retourneren"],
  ["Maattabel", "/maattabel"],
  ["Veelgestelde vragen", "/veelgestelde-vragen"],
];

const OVER: [string, string][] = [
  ["Over Ryanfashion", "/over"],
  ["Alle merken", "/merken"],
  ["Beoordelingen", "/beoordelingen"],
  ["Algemene voorwaarden", "/voorwaarden"],
  ["Privacy", "/privacy"],
];

/* De logo's van de betaalmethodes waar de winkel echt mee werkt. Eerder
   stonden hier tekstbolletjes, met PayPal en Klarna erbij die we helemaal
   niet aanbieden. */
const BETAAL = [
  { src: "/betaal/ideal.png", alt: "iDEAL" },
  { src: "/betaal/bancontact.png", alt: "Bancontact" },
  { src: "/betaal/applepay.png", alt: "Apple Pay" },
  { src: "/betaal/mastercard.png", alt: "Mastercard" },
  { src: "/betaal/visa.png", alt: "Visa" },
  { src: "/betaal/postnl.png", alt: "PostNL" },
];

export default function Footer({ cats }: { cats: { slug: string; name: string }[] }) {
  return (
    <footer className="on-dark relative mt-20 overflow-hidden bg-bos text-white sm:mt-28">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-32 top-[-30%] h-[460px] w-[460px] rounded-full opacity-40 blur-[110px]"
        style={{ background: "radial-gradient(circle, #1c7a5e 0%, transparent 70%)" }}
      />

      <div className="wrap relative">
        {/* ------------------------------------------------------- beloftes */}
        <ul className="grid gap-x-8 gap-y-7 border-b border-white/12 py-12 sm:grid-cols-2 lg:grid-cols-4">
          {BELOFTES.map((b) => {
            const Icoon = b.icoon;
            return (
              <li key={b.titel} className="flex items-start gap-3.5">
                <span className="glas-groen grid h-11 w-11 shrink-0 place-items-center rounded-full text-trust">
                  <Icoon className="h-[20px] w-[20px] stroke-current" />
                </span>
                <span>
                  <span className="display-500 block text-[16px]">{b.titel}</span>
                  <span className="mt-0.5 block text-[13px] text-white/60">{b.sub}</span>
                </span>
              </li>
            );
          })}
        </ul>

        {/* ---------------------------------------------------- inschrijven */}
        <div className="grid gap-10 border-b border-white/12 py-14 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
          <div>
            <h2 className="display max-w-[20ch] text-[clamp(1.55rem,3.4vw,2.3rem)]">
              Meld je aan voor de nieuwsbrief
            </h2>
            <p className="mt-4 max-w-[46ch] text-[15px] leading-relaxed text-white/65">
              Ontvang als eerste bericht over nieuwe collecties, exclusieve drops en kortingsacties.
            </p>
          </div>

          <div className="lg:pt-3">
            {/* Nog niet aangesloten op een verzendlijst. De velden staan klaar,
                de actie komt zodra de koppeling er is. */}
            <form className="flex flex-col gap-2.5 sm:flex-row" aria-label="Nieuwsbrief">
              <label className="sr-only" htmlFor="nb-mail">
                Je e-mailadres
              </label>
              <input
                id="nb-mail"
                type="email"
                required
                placeholder="jouw@email.nl"
                className="glas-groen h-[54px] flex-1 rounded-full px-5 text-[14px] text-white outline-none placeholder:text-white/45 focus-visible:border-white/60"
              />
              <button
                type="submit"
                className="h-[54px] shrink-0 rounded-full bg-white px-7 text-[14px] font-semibold text-bos transition hover:bg-white/88"
              >
                Hou me op de hoogte
              </button>
            </form>
            <p className="mt-3 flex items-center gap-1.5 text-[12px] text-white/45">
              <Clock className="h-3.5 w-3.5 stroke-current" />
              Een of twee mails per maand, afmelden met een klik.
            </p>
          </div>
        </div>

        {/* ------------------------------------------------------- kolommen
            Het woordmerk staat hier, niet alleen als waterteken onderaan.
            Dat waterteken is sfeer; dit is het logo. */}
        <div className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.15fr_repeat(4,minmax(0,1fr))]">
          <div className="sm:col-span-2 lg:col-span-1">
            <Link href="/" aria-label="Ryanfashion, naar de homepage" className="inline-block">
              <Logo size={30} />
            </Link>
            <p className="mt-6 max-w-[30ch] text-[14px] leading-relaxed text-white/55">
              Merkkleding uit eigen voorraad. Wat je hier ziet ligt in het magazijn en gaat
              vandaag nog mee.
            </p>
            <ul className="mt-6 flex gap-2.5">
              {[
                /* TikTok is een gevuld merkteken, Instagram een lijntekening.
                   Dezelfde klasse op allebei maakt van Instagram een blokje. */
                { naam: "TikTok", href: SOCIAL.tiktok, Icoon: Tiktok, vorm: "fill-current" },
                {
                  naam: "Instagram",
                  href: SOCIAL.instagram,
                  Icoon: Instagram,
                  vorm: "stroke-current",
                },
              ].map(({ naam, href, Icoon, vorm }) => (
                <li key={naam}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer noopener"
                    aria-label={naam}
                    className="glas-groen grid h-11 w-11 place-items-center rounded-full text-white transition hover:bg-white/20"
                  >
                    <Icoon className={`h-[18px] w-[18px] ${vorm}`} />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="micro mb-4 text-white/40">Shop</p>
            <ul className="space-y-2">
              {cats.map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/collectie?cat=${c.slug}`}
                    className="text-[14px] text-white/80 hover:text-white"
                  >
                    <span className="ul-draw">{c.name}</span>
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/collectie" className="text-[14px] text-white/80 hover:text-white">
                  <span className="ul-draw">Alle artikelen</span>
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="micro mb-4 text-white/40">Hulp</p>
            <ul className="space-y-2 text-[14px] text-white/80">
              {HULP.map(([naam, pad]) => (
                <li key={pad}>
                  <Link href={pad} className="hover:text-white">
                    {naam}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="micro mb-4 text-white/40">Ryanfashion</p>
            <ul className="space-y-2 text-[14px] text-white/80">
              {OVER.map(([naam, pad]) => (
                <li key={pad}>
                  <Link href={pad} className="hover:text-white">
                    {naam}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="micro mb-4 text-white/40">Contact</p>
            <a
              href="mailto:support@ryanfashionshop.com"
              className="glas-groen inline-flex h-11 items-center gap-2.5 rounded-full px-4 text-[14px] font-medium text-white transition hover:bg-white/20"
            >
              <Support className="h-[18px] w-[18px] stroke-current text-trust" />
              Stuur een bericht
            </a>
            <p className="mt-4 text-[14px] text-white/80">support@ryanfashionshop.com</p>
            <p className="mt-3 max-w-[24ch] text-[13px] leading-relaxed text-white/45">
              Elke dag bereikbaar van 9:00 tot 22:00. Meestal binnen het uur antwoord.
            </p>
          </div>
        </div>

        {/* --------------------------------------------------- betaalmethodes */}
        <ul className="flex flex-wrap items-center gap-2 border-t border-white/12 py-8">
          {BETAAL.map((b) => (
            <li
              key={b.alt}
              className="grid h-[38px] w-[58px] place-items-center rounded-lg bg-white px-2"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={b.src} alt={b.alt} title={b.alt} className="max-h-[22px] w-auto" />
            </li>
          ))}
        </ul>

        <div className="flex flex-wrap items-center justify-between gap-3 pb-7 text-[12px] text-white/40">
          <p>&copy; {new Date().getFullYear()} Ryanfashion</p>
          <p className="flex gap-4">
            <Link href="/voorwaarden" className="hover:text-white/70">
              Voorwaarden
            </Link>
            <Link href="/privacy" className="hover:text-white/70">
              Privacy
            </Link>
          </p>
        </div>
      </div>

      {/* ------------------------------------------------------- woordmerk --
          textLength zet de breedte vast op de volledige viewBox, dus de
          naam vult de regel bij elke schermbreedte precies. */}
      <div className="px-[var(--gut)] pb-6">
        <svg
          viewBox="0 0 640 96"
          role="img"
          aria-label="Ryanfashion"
          className="block w-full"
        >
          <text
            x="0"
            y="78"
            textLength="640"
            lengthAdjust="spacingAndGlyphs"
            fontSize="100"
            fontWeight="700"
            fill="rgba(255,255,255,0.14)"
            style={{ fontFamily: "var(--font-display)", textTransform: "uppercase" }}
          >
            RYANFASHION
          </text>
        </svg>
      </div>
    </footer>
  );
}
