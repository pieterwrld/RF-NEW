"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useActionState, useEffect, useRef, useState } from "react";
import { meldVoorMaat, type MeldUit } from "@/app/acties";
import { useCart } from "@/lib/cart";
import { discount, euro } from "@/lib/format";
import { Check } from "./icons";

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
  /** Per maat of hij er nog ligt, op de maat in kleine letters. Leeg als
   *  WooCommerce het niet wilde zeggen; dan tonen we alle maten gewoon. */
  perMaat: Record<string, boolean>;
};

const SPRING = { type: "spring" as const, stiffness: 420, damping: 36 };

export default function BuyPanel({ p }: { p: BuyInfo }) {
  /** Of deze maat te bestellen is. Weet WooCommerce het niet, dan ja. */
  const teKoop = (s: string) => p.perMaat[s.toLowerCase()] !== false;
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

  function buy() {
    if (p.sizes.length && !size) {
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
                verdwijnt niet maar wordt doorgestreept: dan zie je dat de
                maat bestaat en nu even op is, in plaats van je af te vragen
                of hij ooit gemaakt is. Klik erop en je kunt je laten
                mailen. */}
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
                    aria-label={kan ? `Maat ${s}` : `Maat ${s}, uitverkocht. Laat je mailen.`}
                    className={`tnum relative min-w-[52px] rounded-lg border px-3.5 py-2.5 text-[13px] font-medium transition ${
                      aan
                        ? "border-bos bg-bos text-white"
                        : !kan
                          ? "border-line bg-surf-2 text-mute-2 line-through decoration-mute-2/70 hover:border-mute"
                          : warn
                            ? "border-bos/40"
                            : "border-line hover:border-bos"
                    }`}
                  >
                    {s}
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

        {/* Is er een uitverkochte maat gekozen, of is het hele artikel weg,
            dan komt hier het mailformulier in plaats van de koopknop. */}
        {wacht || !p.inStock ? (
          <MailMij
            product={p.slug}
            naam={p.name}
            maat={wacht ?? ""}
            melding={melding}
            meld={meld}
            bezig={bezig}
          />
        ) : (
          <button
            type="button"
            onClick={buy}
            className="mt-6 flex h-[58px] w-full items-center justify-between gap-4 rounded-xl bg-bos px-7 text-[15px] font-semibold text-white transition hover:bg-bos-2"
          >
            <span>Toevoegen aan winkelwagen</span>
            <span className="tnum opacity-80">{euro(p.price)}</span>
          </button>
        )}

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
                className="h-12 shrink-0 rounded-xl bg-bos px-7 text-[14px] font-semibold text-white"
              >
                {size ? "Toevoegen" : "Kies maat"}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </>
  );
}

/* ------------------------------------------------------------- mail mij
   Zelfde belofte als op de oude winkel: "Mail me als er weer voorraad
   is." Alleen gaat het adres hier niet naar WordPress maar naar onze
   eigen opslag, en staat het in het beheerpaneel onder Wachtlijst. Deze
   frontend schrijft niet naar de winkel. */

function MailMij({
  product,
  naam,
  maat,
  melding,
  meld,
  bezig,
}: {
  product: string;
  naam: string;
  maat: string;
  melding: MeldUit | null;
  meld: (f: FormData) => void;
  bezig: boolean;
}) {
  return (
    <div className="mt-6 rounded-xl border border-line p-4">
      <p className="text-[14px] font-semibold">
        {maat ? `Maat ${maat} is uitverkocht` : "Dit artikel is uitverkocht"}
      </p>
      <p className="mt-1 text-[13px] text-mute">
        Mail me als er weer voorraad is. Je hoort het als eerste, en we
        gebruiken je adres nergens anders voor.
      </p>

      {melding?.ok ? (
        <p className="mt-3 flex items-center gap-2 text-[13px] font-medium">
          <Check className="h-4 w-4 shrink-0 stroke-bos" />
          {melding.bericht}
        </p>
      ) : (
        <form action={meld} className="mt-3">
          <input type="hidden" name="product" value={product} />
          <input type="hidden" name="naam" value={naam} />
          <input type="hidden" name="maat" value={maat} />
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="email"
              name="email"
              required
              autoComplete="email"
              placeholder="jouw@email.nl"
              aria-label="E-mailadres"
              className="h-12 min-w-0 flex-1 rounded-lg border border-line bg-white px-3.5 text-[14px] outline-none transition focus:border-bos"
            />
            <button
              type="submit"
              disabled={bezig}
              className="h-12 shrink-0 rounded-lg bg-bos px-6 text-[14px] font-semibold text-white transition hover:bg-bos-2 disabled:bg-line disabled:text-mute"
            >
              {bezig ? "Bezig…" : "Mail me"}
            </button>
          </div>
          {melding && !melding.ok && (
            <p className="mt-2 text-[13px] font-medium">{melding.bericht}</p>
          )}
        </form>
      )}
    </div>
  );
}
