"use client";

import { useEffect } from "react";

/** Houdt bij welke producten je bekeken hebt. Blijft in de browser van de
 *  bezoeker, gaat nergens heen. */
export default function Seen({ slug }: { slug: string }) {
  useEffect(() => {
    try {
      const key = "rf-seen";
      const prev: string[] = JSON.parse(localStorage.getItem(key) ?? "[]");
      const next = [slug, ...prev.filter((s) => s !== slug)].slice(0, 12);
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      /* opslag kan uit staan, dan slaan we het over */
    }
  }, [slug]);

  return null;
}
