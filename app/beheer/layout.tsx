import Link from "next/link";
import { isIngelogd } from "@/lib/beheer-auth";
import { uitloggen } from "./acties";
import Zijbalk from "@/components/beheer/Zijbalk";

export const metadata = { title: "Beheer", robots: { index: false, follow: false } };

/* ==========================================================================
   Omlijsting van het beheerpaneel.

   Dit ligt bewust náást de winkel en niet erin. De winkelheader en de
   footer komen uit de hoofdlayout en worden hier met één CSS-regel
   weggelaten, zodat er aan de winkel zelf niets hoefde te veranderen. Als
   het paneel straks blijft, is het netter om de winkel in een eigen
   routegroep te zetten; dan kan deze regel weg.
   ========================================================================== */

export default async function BeheerLayout({ children }: { children: React.ReactNode }) {
  const ingelogd = await isIngelogd();

  return (
    <div className="beheer-root min-h-screen bg-surf">
      {ingelogd && (
        <header className="sticky top-0 z-20 border-b border-line bg-surf/95 backdrop-blur-md">
          <div className="mx-auto flex max-w-[1240px] items-center gap-4 px-5 py-3">
            <Link href="/beheer" className="text-[15px] font-bold tracking-tight">
              Ryanfashion <span className="font-normal text-mute">beheer</span>
            </Link>
            <div className="ml-auto flex items-center gap-3">
              <Link
                href="/"
                target="_blank"
                className="text-[13px] font-medium text-bos hover:underline"
              >
                Bekijk de winkel
              </Link>
              <form action={uitloggen}>
                <button
                  type="submit"
                  className="rounded-full border border-line px-3.5 py-1.5 text-[12.5px] font-medium transition hover:border-bos"
                >
                  Uitloggen
                </button>
              </form>
            </div>
          </div>
        </header>
      )}

      {ingelogd ? (
        <div className="mx-auto grid max-w-[1240px] gap-8 px-5 py-7 lg:grid-cols-[230px_1fr] lg:gap-10">
          <aside className="lg:sticky lg:top-[72px] lg:self-start">
            <Zijbalk />
          </aside>
          <main className="min-w-0">{children}</main>
        </div>
      ) : (
        <main className="mx-auto max-w-[1100px] px-5 py-8">{children}</main>
      )}
    </div>
  );
}
