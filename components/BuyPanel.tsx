"use client";

import { maatSleutel } from "@/lib/maat";
import { AnimatePresence, motion } from "framer-motion";
import { useActionState, useEffect, useRef, useState } from "react";
import { meldVoorMaat, type MeldUit } from "@/app/acties";
import { useCart } from "@/lib/cart";
import { discount, euro } from "@/lib/format";
import { Bag, Bel, Check } from "./icons";

export type BuyInfo = {
  id: number;
  slug: string;
  name: string;
  brand: string;
  img: string;
  price: number;
  regular: number;
  sizes: string[];
  sizeKind: string;
  inStock: boolean;
  /** Per maat de variant-id en of hij er nog ligt, op de maat in kleine
   *  letters. Leeg als WooCommerce het niet wilde zeggen; dan tonen we
   *  alle maten gewoon. De variant-id reist mee tot in de winkelwagen,
   *  want zonder die id weet WooCommerce bij het afrekenen niet welk
   *  artikel het is. */
  perMaat: Record<string, { id: number; opVoorraad: boolean }>;
};

const SPRING = { type: "spring" as const, stiffness: 420, damping: 36 };

export default function BuyPanel({ p }: { p: BuyInfo }) {
  /** Of deze maat te bestellen is. Weet WooCommerce het niet, dan ja. */
  const teKoop = (s: string) => p.perMaat[maatSleutel(s)]?.opVoorraad !== false;
  const eerste = p.sizes.filter(teKoop);

  const [size, setSize] = useState<string | null>(eerste.length === 1 ? eerste[0] : null);
  /* De maat waarvoor iemand gemaild wil worden. Los van `size`, want een
     uitverkochte maat kies je niet om te kopen. */
  const [wacht, setWacht] = useState<string | null>(null);
  const [melding, meld, bezig] = useActionState<MeldUit | null, FormData>(meldVoorMaat, null);
  const [warn, setWarn] = useState(false);
  const [stuck, setStuck] = useState(false);
  const btnRef = useRef<HTMLDivElement>(null);
  const { add, setOpen } = useCart();
  const off = discount(p.regular, p.price);

  // De vaste koopbalk op mobiel verschijnt zodra de echte knop uit beeld is.
  useEffect(() => {
    const el = btnRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setStuck(!e.isIntersecting), {
      rootMargin: "-80px 0px 0px 0px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* Of er überhaupt iets te kiezen valt. Een artikel zonder maten, of
     een artikel waarvan elke maat op is, hoort niet om een maat te
     vragen: daar valt niets te kiezen en dan is die melding alleen maar
     verwarrend. */
  const kiezen = eerste.length > 0;

  function buy() {
    if (kiezen && !size) {
      setWarn(true);
      return;
    }
    add({
      id: p.id,
      slug: p.slug,
      name: p.name,
      brand: p.brand,
      img: p.img,
      price: p.price,
      regular: p.regular,
      size: size ?? "",
      variatieId: size ? (p.perMaat[maatSleutel(size)]?.id ?? null) : null,
    });
    setOpen(true);
  }

  const sizeLabel = p.sizeKind === "Schoenmaat" ? "Schoenmaat" : "Maat";

  return (
    <>
      <div className="mt-7">
        {p.sizes.length > 0 && (
          <div ref={btnRef}>
            <div className="mb-2.5 flex items-baseline justify-between">
              <p className="text-[13px] font-medium">
                {sizeLabel}
                {size && <span className="ml-1.5 text-mute">{size}</span>}
              </p>
            </div>
            {/* Blokkig, zoals op de oude winkel. Een uitverkochte maat
                verdwijnt niet maar blijft staan, doorgestreept, met
                "Mail mij" eronder. Zonder dat woord is een grijze knop
                alleen maar dood: je ziet dan wel dat de maat op is, maar
                niet dat je er iets mee kunt. Alle knoppen zijn even hoog,
                anders springt de rij uit elkaar. */}
            <div className="flex flex-wrap gap-1.5">
              {p.sizes.map((s) => {
                const kan = teKoop(s);
                const aan = kan ? size === s : wacht === s;
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      if (kan) {
                        setSize(s);
                        setWacht(null);
                      } else {
                        setWacht(wacht === s ? null : s);
                        setSize(null);
                      }
                      setWarn(false);
                    }}
                    aria-pressed={aan}
                    aria-label={kan ? `Maat ${s}` : `Maat ${s} is uitverkocht, laat je mailen`}
                    className={`relative flex min-h-[56px] min-w-[58px] flex-col items-center justify-center gap-[1px] rounded-lg border px-3 py-2 transition ${
                      aan
                        ? "border-bos bg-bos text-white"
                        : !kan
                          ? "border-line bg-surf-2 text-mute hover:border-bos hover:text-ink"
                          : warn
                            ? "border-bos/40"
                            : "border-line hover:border-bos"
                    }`}
                  >
                    <span
                      className={`tnum text-[13px] font-medium leading-none ${
                        !kan && !aan ? "line-through decoration-mute-2" : ""
                      }`}
                    >
                      {s}
                    </span>
                    {!kan && (
                      <span
                        className={`text-[10px] leading-none ${
                          aan ? "text-white/75" : "text-mute-2"
                        }`}
                      >
                        Mail mij
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <AnimatePresence>
              {warn && (
                <motion.p
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden text-[13px] font-medium"
                >
                  <span className="mt-2 block">Kies eerst een {sizeLabel.toLowerCase()}.</span>
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* De koopknop blijft staan, ook bij een uitverkochte maat. Hij
            verdween eerst helemaal, en dan lijkt het alsof de pagina kapot
            is in plaats van dat die ene maat op is. */}
        <button
          type="button"
          onClick={buy}
          disabled={Boolean(wacht) || !p.inStock || (p.sizes.length > 0 && !kiezen)}
          className="knop glim mt-6 flex h-[56px] w-full items-center justify-center gap-2.5 whitespace-nowrap rounded-xl bg-bos px-4 text-[12px] font-bold text-white transition hover:bg-bos-2 disabled:cursor-not-allowed disabled:bg-line disabled:text-mute disabled:hover:bg-line sm:text-[13.5px]"
        >
          {/* Een tasje ervoor in plaats van de prijs erachter. De prijs
              staat al groot boven deze knop; hem hier herhalen maakte de
              regel zo breed dat hij op een telefoon in tweeën brak. Bij
              een uitverkochte maat blijft het label staan; het paneel
              eronder legt al uit wat er aan de hand is. */}
          <Bag className="h-[18px] w-[18px] shrink-0 stroke-current" />
          <span>
            {p.inStock && (kiezen || p.sizes.length === 0)
              ? "Toevoegen aan winkelwagen"
              : "Uitverkocht"}
          </span>
        </button>

        <AnimatePresence initial={false}>
          {(wacht || !p.inStock) && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden"
            >
              <MailMij
                product={p.slug}
                artikel={p.name}
                maat={wacht ?? ""}
                maatLabel={sizeLabel}
                melding={melding}
                meld={meld}
                bezig={bezig}
              />
            </motion.div>
          )}
        </AnimatePresence>

        <ul className="mt-6 space-y-2 text-[13px] text-mute">
          {/* Twee punten die niet al in het blok eronder staan. Vijf keer
              hetzelfde argument op een pagina overtuigt niemand. */}
          {[
            "Gratis verzending vanaf €250",
            "Op voorraad, vandaag verzonden",
          ].map((t) => (
            <li key={t} className="flex items-center gap-2">
              <Check className="h-4 w-4 shrink-0 stroke-bos" />
              {t}
            </li>
          ))}
        </ul>
      </div>

      {/* ---------------- vaste koopbalk op mobiel ---------------- */}
      <AnimatePresence>
        {stuck && p.inStock && (
          <motion.div
            initial={{ y: "120%" }}
            animate={{ y: 0 }}
            exit={{ y: "120%" }}
            transition={SPRING}
            className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl lg:hidden"
          >
            <div className="flex items-center gap-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-medium">{p.name}</p>
                <p className="tnum flex items-baseline gap-2 text-[13px]">
                  <span className="font-semibold">{euro(p.price)}</span>
                  {off > 0 && <s className="text-[12px] text-mute">{euro(p.regular)}</s>}
                </p>
              </div>
              <button
                type="button"
                onClick={buy}
                className="knop glim flex h-12 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-bos px-5 text-[12px] font-bold text-white"
              >
                <Bag className="h-4 w-4 shrink-0 stroke-current" />
                {!kiezen || size ? "Toevoegen" : `Kies ${sizeLabel.toLowerCase()}`}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </>
  );
}

/* ------------------------------------------------------------- mail mij
   Zelfde belofte als op de oude winkel: mail me als er weer voorraad is.
   Alleen gaat het adres hier niet naar WordPress maar naar onze eigen
   opslag, en staat het in het beheerpaneel onder Wachtlijst.

   Naam erbij, niet alleen een adres. Een lijst met alleen mailadressen is
   onbruikbaar zodra je iemand wil aanschrijven, en met een naam kun je
   terugmailen als een mens in plaats van als een systeem.

   De velden staan onder elkaar en vullen de breedte. Het adresveld stond
   eerst naast de knop op één regel; op een telefoon werd dat een smal
   hokje waar je adres niet in paste. */

function Veld({
  naam,
  label,
  type = "text",
  autoComplete,
  placeholder,
}: {
  naam: string;
  label: string;
  type?: string;
  autoComplete?: string;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[12px] font-medium text-mute">{label}</span>
      <input
        type={type}
        name={naam}
        required
        autoComplete={autoComplete}
        placeholder={placeholder}
        className="h-[46px] w-full rounded-lg border border-line bg-white px-3.5 text-[14px] outline-none transition placeholder:text-mute-2 focus:border-bos"
      />
    </label>
  );
}

function MailMij({
  product,
  artikel,
  maat,
  maatLabel,
  melding,
  meld,
  bezig,
}: {
  product: string;
  artikel: string;
  maat: string;
  maatLabel: string;
  melding: MeldUit | null;
  meld: (f: FormData) => void;
  bezig: boolean;
}) {
  return (
    <div className="mt-3 rounded-xl border border-line bg-surf-2 p-4 sm:p-5">
      <div className="flex items-start gap-2.5">
        <Bel className="mt-[2px] h-[18px] w-[18px] shrink-0 stroke-bos" />
        <div className="min-w-0">
          <p className="text-[14px] font-semibold leading-snug">
            Mail me als er weer voorraad is
          </p>
          <p className="mt-0.5 text-[13px] text-mute">
            {maat ? `${maatLabel} ${maat}. ` : ""}Je hoort het als eerste, en we
            gebruiken je gegevens nergens anders voor.
          </p>
        </div>
      </div>

      {melding?.ok ? (
        <p className="mt-4 flex items-start gap-2 rounded-lg bg-white p-3.5 text-[13px] font-medium">
          <Check className="mt-[2px] h-4 w-4 shrink-0 stroke-bos" />
          {melding.bericht}
        </p>
      ) : (
        <form action={meld} className="mt-4 space-y-3">
          <input type="hidden" name="product" value={product} />
          <input type="hidden" name="artikel" value={artikel} />
          <input type="hidden" name="maat" value={maat} />
          <Veld naam="klant" label="Jouw naam" autoComplete="name" placeholder="Voor- en achternaam" />
          <Veld
            naam="email"
            label="E-mailadres"
            type="email"
            autoComplete="email"
            placeholder="jij@voorbeeld.nl"
          />
          <button
            type="submit"
            disabled={bezig}
            className="knop h-[50px] w-full rounded-lg bg-bos text-[14px] font-bold text-white transition hover:bg-bos-2 disabled:bg-line disabled:text-mute"
          >
            {bezig ? "Bezig…" : "Houd me op de hoogte"}
          </button>
          {melding && !melding.ok && (
            <p className="text-[13px] font-medium">{melding.bericht}</p>
          )}
        </form>
      )}
    </div>
  );
}
