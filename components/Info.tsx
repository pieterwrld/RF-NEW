import Link from "next/link";
import type { ReactNode } from "react";

/* ==========================================================================
   Het omhulsel van de informatiepagina's: verzending, retourneren,
   voorwaarden, privacy en de rest.

   Eén vorm voor allemaal, zodat ze er ook als één winkel uitzien en er
   niet per pagina opnieuw over nagedacht hoeft te worden.
   ========================================================================== */

export function InfoKop({
  kruimel,
  titel,
  lead,
}: {
  kruimel: string;
  titel: string;
  lead?: string;
}) {
  /* De sitebalk staat vast bovenaan en neemt geen ruimte in de pagina
     in. Zonder deze marge schuift de kop eronder en lees je de titel
     niet. */
  return (
    <header className="border-b border-line bg-surf-2 pt-[var(--kop-h)]">
      <div className="wrap py-8 sm:py-12">
        <nav className="micro flex items-center gap-1.5 text-mute">
          <Link href="/" className="hover:text-ink">
            Home
          </Link>
          <span aria-hidden>/</span>
          <span className="text-ink">{kruimel}</span>
        </nav>
        <h1 className="display mt-3 text-[clamp(1.9rem,6vw,3.2rem)] leading-[1.02]">{titel}</h1>
        {lead && (
          <p className="mt-4 max-w-[62ch] text-[15px] leading-relaxed text-mute">{lead}</p>
        )}
      </div>
    </header>
  );
}

export function InfoBody({ children }: { children: ReactNode }) {
  return <div className="wrap py-10 sm:py-14">{children}</div>;
}

/** Een blok met een kop en lopende tekst. */
export function Blok({
  nr,
  titel,
  children,
}: {
  nr?: string;
  titel: string;
  children: ReactNode;
}) {
  return (
    <section className="border-t border-line py-7 first:border-t-0 first:pt-0">
      <h2 className="flex items-baseline gap-2.5 text-[17px] font-bold tracking-tight">
        {nr && <span className="tnum text-[13px] font-semibold text-mute-2">{nr}</span>}
        {titel}
      </h2>
      <div className="mt-3 max-w-[70ch] space-y-3 text-[14px] leading-relaxed text-mute">
        {children}
      </div>
    </section>
  );
}

/** Een opsomming waarbij het eerste deel van elke regel vet is. */
export function Lijst({ items }: { items: [string, string][] }) {
  return (
    <ul className="space-y-2.5">
      {items.map(([kop, uitleg]) => (
        <li key={kop} className="flex gap-2.5">
          <span aria-hidden className="mt-[9px] h-[5px] w-[5px] shrink-0 rounded-full bg-bos" />
          <span>
            <strong className="font-semibold text-ink">{kop}</strong> {uitleg}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** De stappen van een proces, genummerd. */
export function Stappen({ stappen }: { stappen: [string, string][] }) {
  return (
    <ol className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stappen.map(([titel, uitleg], i) => (
        <li key={titel} className="rounded-xl border border-line p-4">
          <span className="tnum text-[12px] font-semibold text-mute-2">
            {String(i + 1).padStart(2, "0")}
          </span>
          <p className="mt-1.5 text-[14px] font-semibold">{titel}</p>
          <p className="mt-1 text-[13px] leading-relaxed text-mute">{uitleg}</p>
        </li>
      ))}
    </ol>
  );
}

/** De afsluiter met de vraag waar je terechtkunt. */
export function Hulp({ tekst }: { tekst: string }) {
  return (
    <section className="mt-10 rounded-2xl border border-line bg-surf-2 p-6 sm:p-8">
      <h2 className="display text-[clamp(1.2rem,3vw,1.6rem)]">Nog een vraag?</h2>
      <p className="mt-2 max-w-[52ch] text-[14px] leading-relaxed text-mute">{tekst}</p>
      <div className="mt-5 flex flex-wrap gap-2.5">
        <a
          href="mailto:support@ryanfashionshop.com"
          className="knop inline-flex h-12 items-center rounded-xl bg-bos px-6 text-[14px] font-bold text-white transition hover:bg-bos-2"
        >
          Stuur een bericht
        </a>
        <Link
          href="/veelgestelde-vragen"
          className="knop inline-flex h-12 items-center rounded-xl border border-line px-6 text-[14px] font-bold transition hover:border-bos"
        >
          Veelgestelde vragen
        </Link>
      </div>
    </section>
  );
}
