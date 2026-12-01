"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/lib/cart";
import { discount, euro } from "@/lib/format";
import { Check, Close } from "./icons";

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
};

const SPRING = { type: "spring" as const, stiffness: 420, damping: 36 };

export default function BuyPanel({ p }: { p: BuyInfo }) {
  const [size, setSize] = useState<string | null>(p.sizes.length === 1 ? p.sizes[0] : null);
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
            <div className="flex flex-wrap gap-1.5">
              {p.sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    setSize(s);
                    setWarn(false);
                  }}
                  aria-pressed={size === s}
                  className={`tnum relative min-w-[52px] rounded-full border px-3.5 py-2.5 text-[13px] font-medium transition ${
                    size === s
                      ? "border-bos bg-bos text-white"
                      : warn
                        ? "border-bos/40"
                        : "border-line hover:border-bos"
                  }`}
                >
                  {s}
                </button>
              ))}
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

        <button
          type="button"
          onClick={buy}
          disabled={!p.inStock}
          className="mt-6 flex h-[58px] w-full items-center justify-between gap-4 rounded-full bg-bos px-7 text-[15px] font-semibold text-white transition hover:bg-bos-2 disabled:cursor-not-allowed disabled:bg-line disabled:text-mute"
        >
          <span>{p.inStock ? "Toevoegen aan winkelwagen" : "Uitverkocht"}</span>
          {p.inStock && <span className="tnum opacity-80">{euro(p.price)}</span>}
        </button>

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
                className="h-12 shrink-0 rounded-full bg-bos px-7 text-[14px] font-semibold text-white"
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
