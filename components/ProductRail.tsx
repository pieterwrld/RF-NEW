"use client";

import { useRef, useState, useEffect } from "react";
import ProductCard from "./ProductCard";
import type { CardData } from "@/lib/catalog";
import { Arrow } from "./icons";

/** Horizontale rij met echte scroll en snap. Pijlen op desktop, vegen op
 *  mobiel. Geen carrousel-bibliotheek nodig. */
export default function ProductRail({ items }: { items: CardData[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const check = () => {
    const el = ref.current;
    if (!el) return;
    setEdge({
      start: el.scrollLeft < 8,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8,
    });
  };

  useEffect(() => {
    check();
    const el = ref.current;
    if (!el) return;
    el.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      el.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, []);

  const nudge = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    const card = el.firstElementChild as HTMLElement | null;
    const step = card ? card.offsetWidth + 14 : el.clientWidth * 0.8;
    el.scrollBy({ left: step * dir * 2, behavior: "smooth" });
  };

  return (
    <div className="relative">
      <div
        ref={ref}
        /* scroll-pl hoort hier echt bij: zonder die regel legt de browser de
           eerste kaart tegen de rand van het scrollvak en negeert hij de
           padding, waardoor de rij meteen 52 pixels verschoven staat en de
           eerste kaart half buiten beeld begint. */
        className="no-bar -mx-[var(--gut)] flex snap-x snap-mandatory gap-3.5 overflow-x-auto scroll-pl-[var(--gut)] px-[var(--gut)] pb-1"
      >
        {items.map((p, i) => (
          <div
            key={p.id}
            className="w-[46vw] shrink-0 snap-start sm:w-[30vw] lg:w-[21vw] xl:w-[16.5vw]"
          >
            <ProductCard p={p} priority={i < 3} />
          </div>
        ))}
      </div>

      <div className="mt-5 hidden gap-2 lg:flex">
        <button
          type="button"
          onClick={() => nudge(-1)}
          disabled={edge.start}
          aria-label="Vorige"
          className="grid h-11 w-11 place-items-center rounded-full border border-line transition hover:border-bos disabled:opacity-25"
        >
          <Arrow className="h-[18px] w-[18px] rotate-180 stroke-current" />
        </button>
        <button
          type="button"
          onClick={() => nudge(1)}
          disabled={edge.end}
          aria-label="Volgende"
          className="grid h-11 w-11 place-items-center rounded-full border border-line transition hover:border-bos disabled:opacity-25"
        >
          <Arrow />
        </button>
      </div>
    </div>
  );
}
