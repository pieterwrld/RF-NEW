import Link from "next/link";
import Bedankt from "./Bedankt";

/* De titel noemt alleen dat het een bevestiging is. Het bestelnummer en
   de bestelsleutel horen niet in een titel of een meta-tag: die worden
   door browsers, geschiedenis en gedeelde schermen meegedragen. */
export const metadata = {
  title: "Bedankt voor je bestelling",
  robots: { index: false, follow: false, nocache: true },
};

export const dynamic = "force-dynamic";

export default async function Pagina({
  searchParams,
}: {
  searchParams: Promise<{ bestelling?: string; sleutel?: string }>;
}) {
  const sp = await searchParams;
  const bestelling = (sp.bestelling ?? "").trim();
  const sleutel = (sp.sleutel ?? "").trim();

  /* Ontbreekt er iets, dan is dit geen fout maar iemand die hier
     verdwaald is. Dus geen technische melding, gewoon de weg terug. */
  if (!/^\d+$/.test(bestelling) || !sleutel) {
    return (
      <div className="wrap py-16 text-center sm:py-24">
        <h1 className="display text-[clamp(1.8rem,5.5vw,2.8rem)]">
          Bedankt voor je bestelling
        </h1>
        <p className="mx-auto mt-4 max-w-[48ch] text-[15px] leading-relaxed text-mute">
          Je bevestiging staat in je mail, met je bestelnummer en een overzicht van wat je hebt
          besteld. Heb je die niet gekregen of klopt er iets niet, laat het ons dan weten.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-2.5">
          <Link
            href="/collectie"
            className="knop inline-flex h-12 items-center rounded-xl bg-bos px-6 text-[14px] font-bold text-white transition hover:bg-bos-2"
          >
            Naar de winkel
          </Link>
          <Link
            href="/contact"
            className="knop inline-flex h-12 items-center rounded-xl border border-line px-6 text-[14px] font-bold transition hover:border-bos"
          >
            Contact
          </Link>
        </div>
      </div>
    );
  }

  /* De sleutel gaat hier alleen door naar de browser, die hem
     rechtstreeks aan WordPress vraagt. Onze server bewaart of logt hem
     niet. */
  return <Bedankt bestelling={bestelling} sleutel={sleutel} />;
}
