import Link from "next/link";
import { Hulp, InfoBody, InfoKop } from "@/components/Info";
import { getBeheerd } from "@/lib/inhoud";

export const metadata = {
  title: "Maattabel",
  description: "De maten per categorie, zodat je in één keer de juiste bestelt.",
};

export const revalidate = 300;

export default async function Maattabel() {
  const beheerd = await getBeheerd();
  const tabellen = Object.entries(beheerd.maattabellen ?? {});

  return (
    <>
      <InfoKop
        kruimel="Maattabel"
        titel="Maattabel"
        lead="Meet jezelf op en vergelijk met de tabel hieronder. Twijfel je tussen twee maten, mail ons dan met het artikel erbij; dat scheelt een retour."
      />
      <InfoBody>
        {tabellen.length === 0 ? (
          <div className="rounded-2xl border border-line bg-surf-2 p-6 sm:p-8">
            <h2 className="text-[16px] font-bold tracking-tight">De tabellen worden ingevuld</h2>
            <p className="mt-2 max-w-[60ch] text-[14px] leading-relaxed text-mute">
              Wij zetten de maten per categorie op een rij. Tot die tijd: mail ons het artikel en je
              gebruikelijke maat, dan zoeken wij het voor je uit.
            </p>
          </div>
        ) : (
          <div className="space-y-10">
            {tabellen.map(([slug, t]) => (
              <section key={slug}>
                <h2 className="text-[17px] font-bold tracking-tight">{t.naam}</h2>
                <div className="mt-3 overflow-x-auto rounded-xl border border-line">
                  <table className="w-full min-w-[420px] text-[14px]">
                    <thead>
                      <tr className="border-b border-line bg-surf-2 text-left">
                        {t.kolommen.map((k) => (
                          <th key={k} className="px-4 py-3 font-semibold text-ink">
                            {k}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {t.rijen.map((rij, i) => (
                        <tr key={i} className="border-b border-line last:border-0">
                          {rij.map((cel, j) => (
                            <td
                              key={j}
                              className={`px-4 py-3 ${j === 0 ? "font-medium text-ink" : "tnum text-mute"}`}
                            >
                              {cel}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {t.toelichting && (
                  <p className="mt-2.5 text-[13px] leading-relaxed text-mute">{t.toelichting}</p>
                )}
              </section>
            ))}
          </div>
        )}

        <section className="mt-10">
          <h2 className="text-[17px] font-bold tracking-tight">Hoe je jezelf opmeet</h2>
          <div className="mt-3 max-w-[70ch] space-y-3 text-[14px] leading-relaxed text-mute">
            <p>
              Meet over je ondergoed, met een kleermakersmeetlint en niet te strak. Vergelijk bij
              twijfel met een kledingstuk dat je al hebt en dat goed zit: leg dat plat neer en meet
              het van naad tot naad.
            </p>
            <p>
              Maten verschillen per merk. Weten wij van een artikel dat het klein of juist ruim
              valt, dan zetten wij dat erbij op de{" "}
              <Link href="/collectie" className="font-medium text-ink underline">
                productpagina
              </Link>
              .
            </p>
          </div>
        </section>

        <Hulp tekst="Twijfel je over een maat? Mail ons het artikel en je gebruikelijke maat, dan denken we met je mee." />
      </InfoBody>
    </>
  );
}
