import Link from "next/link";
import Kassa from "./Kassa";
import { Lock } from "@/components/icons";

export const metadata = {
  title: "Afrekenen",
  robots: { index: false, follow: false },
};

/* Afrekenen heeft zijn eigen, kale kop. Geen menu, geen zoekbalk, geen
   winkelwagenknop: iemand die gaat betalen moet niet meer worden
   weggeleid. Alleen het logo terug naar de winkel, en de melding dat het
   over een beveiligde verbinding gaat. */
export default function Pagina() {
  return (
    <div className="kassa-root">
      <header className="border-b border-line">
        <div className="wrap flex h-[62px] items-center justify-between">
          <Link href="/" className="display text-[19px] tracking-tight">
            Ryanfashion
          </Link>
          <span className="flex items-center gap-1.5 text-[12px] text-mute">
            <Lock className="h-4 w-4 stroke-bos" />
            Beveiligd afrekenen
          </span>
        </div>
      </header>
      <Kassa />
      <footer className="border-t border-line py-6">
        <div className="wrap flex flex-wrap items-center justify-between gap-3 text-[12px] text-mute">
          <span>Ryanfashion · ryanfashionshop.com</span>
          <span className="flex gap-4">
            <Link href="/collectie" className="hover:text-ink">
              Verder shoppen
            </Link>
            <a href="mailto:support@ryanfashionshop.com" className="hover:text-ink">
              Hulp nodig?
            </a>
          </span>
        </div>
      </footer>
    </div>
  );
}
