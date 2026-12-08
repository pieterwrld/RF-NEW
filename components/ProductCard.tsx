"use client";

import { maatSleutel } from "@/lib/maat";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useState } from "react";
import Kleurstippen from "./Kleurstippen";
import { useCart } from "@/lib/cart";
import { discount, euro, stripBrand } from "@/lib/format";
import type { CardData } from "@/lib/catalog";

export type { CardData };

export default function ProductCard({
  p,
  priority,
  compact,
}: {
  p: CardData;
  priority?: boolean;
  compact?: boolean;
}) {
  const [bad, setBad] = useState(false);
  const [over, setOver] = useState(false);
  /* Op een scherm zonder muis bestaat zweven niet: de eerste tik telt
     dan als "muis erboven" en pas de tweede als klik. Daardoor moest je
     twee keer tikken voordat je bij het artikel was. Het maatvlak
     verschijnt daarom alleen waar er echt een muis is. */
  const [muis, setMuis] = useState(false);
  useEffect(() => {
    setMuis(window.matchMedia("(hover: hover) and (pointer: fine)").matches);
  }, []);
  const { add } = useCart();
  const off = discount(p.regular, p.price);
  const second = p.images[1]?.c;
  const title = stripBrand(p.name, p.brand);

  return (
    <article
      className="group relative flex flex-col"
      onMouseEnter={() => muis && setOver(true)}
      onMouseLeave={() => setOver(false)}
    >
      <Link
        href={`/product/${p.slug}`}
        className="relative block overflow-hidden rounded-xl bg-surf-2"
        aria-label={`${p.brand} ${title}`}
      >
        {/* Het vlak op 3:4 en de foto vult hem.

            3:4 is niet willekeurig: van een steekproef van 220 foto's uit
            de catalogus is dat de helft, een vijfde is 4:5 en een vijfde
            vierkant. Het oude vlak van 4:5 sneed 47 procent van de foto's
            verticaal af; bij 3:4 is dat nog 15 procent.

            Eerder stond hier object-contain, zodat er nooit iets afviel.
            Dat gaf een rand in een andere kleur rond elke foto waarvan de
            eigen achtergrond niet precies die van de kaart was, en dat
            viel meer op dan het bijsnijden. Dus weer vullen. */}
        <div
          className="shot aspect-[3/4] w-full"
          data-bad={bad ? "1" : undefined}
          data-label={p.brand || "Ryanfashion"}
        >
          <span className="absolute inset-0 block">
            <motion.img
              src={p.images[0]?.c}
              alt={`${p.brand} ${title}`}
              className="h-full w-full object-cover"
              loading={priority ? "eager" : "lazy"}
              decoding="async"
              onError={() => setBad(true)}
              animate={{ scale: over ? 1.045 : 1, opacity: over && second ? 0 : 1 }}
              transition={{ scale: { duration: 0.9, ease: [0.16, 1, 0.3, 1] }, opacity: { duration: 0.4 } }}
            />
            {second && (
              <motion.img
                src={second}
                alt=""
                aria-hidden
                loading="lazy"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover"
                initial={{ opacity: 0 }}
                animate={{ opacity: over ? 1 : 0, scale: over ? 1.045 : 1 }}
                transition={{ duration: 0.45 }}
              />
            )}
          </span>
        </div>

        {off > 0 && (
          <span className="knop tnum absolute left-2.5 top-2.5 rounded-full bg-bos px-2.5 py-1 text-[10px] font-bold text-white">
            {"−" + off + "%"}
          </span>
        )}
        {!p.inStock && (
          <span className="absolute inset-0 grid place-items-center bg-white/70 text-[11px] font-semibold uppercase tracking-[0.14em]">
            Uitverkocht
          </span>
        )}

        {/* Maten verschijnen over de foto zodra je er met de muis op komt.
            Je maat kiezen is meteen toevoegen. */}
        {!compact && muis && p.inStock && p.sizes.length > 0 && (
          <AnimatePresence>
            {over && (
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 14 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-x-2 bottom-2 hidden rounded-lg bg-white/92 p-1.5 backdrop-blur-md lg:block"
              >
                <div className="flex flex-wrap gap-1">
                  {p.sizes.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        add({
                          id: p.id,
                          slug: p.slug,
                          name: title,
                          brand: p.brand,
                          img: p.images[0]?.c ?? "",
                          price: p.price,
                          regular: p.regular,
                          size: s,
                          variatieId: p.maatIds?.[maatSleutel(s)] ?? null,
                        });
                      }}
                      className="tnum min-w-[34px] rounded px-1.5 py-1.5 text-[11px] font-medium transition hover:bg-bos hover:text-white"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-0.5 pt-2.5">
        {p.brand && <p className="micro text-mute">{p.brand}</p>}
        <h3 className="text-[13px] leading-snug">
          <Link href={`/product/${p.slug}`} className="hover:text-mute">
            {title}
          </Link>
        </h3>
        {/* De kleurstippen staan hier, buiten de grote fotolink: een link
            in een link mag niet. Zo staan ze ook op de oude site. */}
        <Kleurstippen kleuren={p.kleuren} huidig={p.slug} totaal={p.kleurenTotaal} />
        <p className="tnum mt-auto flex items-baseline gap-2 pt-1 text-[14px]">
          <span className="font-semibold">{euro(p.price)}</span>
          {off > 0 && <s className="text-[12px] text-mute">{euro(p.regular)}</s>}
        </p>
        {/* op mobiel staan de maten er gewoon onder, want daar is geen hover */}
        {!compact && p.inStock && p.sizes.length > 0 && (
          <div className="mt-1 flex flex-wrap gap-1 lg:hidden">
            {p.sizes.slice(0, 6).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() =>
                  add({
                    id: p.id,
                    slug: p.slug,
                    name: title,
                    brand: p.brand,
                    img: p.images[0]?.c ?? "",
                    price: p.price,
                    regular: p.regular,
                    size: s,
                    variatieId: p.maatIds?.[maatSleutel(s)] ?? null,
                  })
                }
                className="tnum min-w-[34px] rounded border border-line px-1.5 py-1.5 text-[11px] font-medium"
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
