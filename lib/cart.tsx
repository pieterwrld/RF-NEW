"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

export type Line = {
  key: string;
  id: number;
  slug: string;
  name: string;
  brand: string;
  img: string;
  price: number;
  regular: number;
  size: string;
  /** De WooCommerce-variant-id van deze maat. Zonder die id kan de
   *  winkelwagen niet worden overgedragen aan WooCommerce bij het
   *  afrekenen: een maat als tekst is daar niet genoeg. Null bij een
   *  artikel zonder maten, of als WooCommerce de varianten niet gaf. */
  variatieId: number | null;
  qty: number;
};

type Ctx = {
  lines: Line[];
  count: number;
  total: number;
  saved: number;
  open: boolean;
  setOpen: (v: boolean) => void;
  add: (l: Omit<Line, "key" | "qty">) => void;
  step: (key: string, by: number) => void;
  remove: (key: string) => void;
  /** De wagen leegmaken na een gelukte bestelling. */
  leeg: () => void;
  toast: string | null;
};

const CartCtx = createContext<Ctx | null>(null);
const KEY = "rf-cart-v1";
/* Een tweede exemplaar onder een eigen naam. Niet omdat één opslag niet
   genoeg zou zijn, maar omdat de ene wel eens stuk is en de andere dan
   niet: een afgebroken schrijfactie laat halve JSON achter, en Safari
   gooit onder druk wel eens iets weg. Kost een paar kilobyte. */
const SPIEGEL = "rf-cart-v1-kopie";

type Opslag = { lines: Line[]; op: number };

function lees(naam: string): Line[] | null {
  try {
    const rauw = localStorage.getItem(naam);
    if (!rauw) return null;
    const d = JSON.parse(rauw) as Opslag | Line[];
    /* De oude vorm was een kale lijst. Die moet blijven werken, anders
       verliest iedereen die nu iets in zijn wagen heeft het alsnog. */
    const lijst = Array.isArray(d) ? d : d?.lines;
    if (!Array.isArray(lijst)) return null;
    /* Eén kapotte regel mag de rest niet meesleuren. */
    return lijst.filter(
      (l): l is Line =>
        !!l && typeof l === "object" && typeof l.key === "string" && typeof l.id === "number"
    );
  } catch {
    return null;
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<Line[]>([]);
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  /* Of de wagen leeg mag worden opgeslagen. Hij staat alleen open nadat
     de bezoeker zelf iets heeft weggehaald of afgerekend.

     Hier zat het gat waardoor een wagen zomaar leeg kon raken. De oude
     versie bewaarde onvoorwaardelijk wat er in de staat stond. Kon de
     opslag één keer niet gelezen worden - kapotte JSON, een tab die
     Safari onder druk had weggegooid, opslag die even dicht zat - dan
     begon de winkel met een lege lijst en schreef die er meteen
     overheen. Daarmee was de wagen echt weg, en niet alleen even
     onleesbaar. Nu overschrijven we een gevulde wagen nooit met niets
     tenzij de bezoeker dat zelf heeft gedaan. */
  const legenMag = useRef(false);

  useEffect(() => {
    /* Eerst de gewone opslag, en als die niets of onzin oplevert de
       kopie. Zo overleeft de wagen één kapotte van de twee. */
    const uit = lees(KEY) ?? lees(SPIEGEL);
    if (uit?.length) setLines(uit);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    /* Niets wegschrijven zolang we leeg staan zonder dat iemand daarom
       heeft gevraagd. */
    if (!lines.length && !legenMag.current) return;
    try {
      const pakket = JSON.stringify({ lines, op: Date.now() } satisfies Opslag);
      localStorage.setItem(KEY, pakket);
      localStorage.setItem(SPIEGEL, pakket);
    } catch {
      /* niets aan te doen, de winkelwagen werkt deze sessie gewoon door */
    }
  }, [lines, ready]);

  /* De artikelen die erin zitten, als één vaste sleutel. Hierop hangt de
     verversing hieronder: verandert alleen de prijs, dan blijft deze
     sleutel gelijk en gaat hij niet opnieuw lopen. */
  const idsSleutel = useMemo(
    () => [...new Set(lines.map((l) => l.id))].sort((a, b) => a - b).join(","),
    [lines]
  );

  /* De prijzen bijwerken naar wat ze nu zijn.

     De winkelwagen bewaarde de prijs van het moment waarop je iets erin
     legde en keek daarna nooit meer. Zet je daarna een artikel in de sale,
     dan bleef bij iedereen die het er al in had de oude prijs staan, en
     kwam het echte bedrag pas op de kassa tevoorschijn, want dat komt van
     WooCommerce. Zo werd het gemeld: een vest van 109,99 dat 59,99 kostte.

     Lukt het ophalen niet, dan blijft staan wat er stond. Een winkelwagen
     die het even zonder verse prijzen moet doen is beter dan een lege. */
  useEffect(() => {
    if (!ready || !idsSleutel) return;
    let levend = true;

    fetch(`/api/prijzen?ids=${idsSleutel}`, { headers: { accept: "application/json" } })
      .then((r) => (r.ok ? r.json() : null))
      .then((verse: { id: number; prijs: number; regulier: number; weg?: true }[] | null) => {
        if (!levend || !Array.isArray(verse)) return;
        const bij = new Map(
          verse.filter((v) => !v.weg && v.prijs > 0).map((v) => [v.id, v])
        );
        if (!bij.size) return;

        setLines((prev) => {
          let anders = false;
          const nieuw = prev.map((l) => {
            const v = bij.get(l.id);
            if (!v || (v.prijs === l.price && v.regulier === l.regular)) return l;
            anders = true;
            return { ...l, price: v.prijs, regular: v.regulier };
          });
          return anders ? nieuw : prev;
        });
      })
      .catch(() => {
        /* winkel even niet bereikbaar; de oude prijzen blijven staan */
      });

    return () => {
      levend = false;
    };
  }, [ready, idsSleutel]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const add = useCallback((l: Omit<Line, "key" | "qty">) => {
    const key = `${l.id}-${l.size}`;
    setLines((prev) => {
      const hit = prev.find((x) => x.key === key);
      if (hit) return prev.map((x) => (x.key === key ? { ...x, qty: x.qty + 1 } : x));
      return [...prev, { ...l, key, qty: 1 }];
    });
    setToast(l.size ? `${l.name}, maat ${l.size}` : l.name);
  }, []);

  const step = useCallback((key: string, by: number) => {
    legenMag.current = true;
    setLines((prev) =>
      prev
        .map((x) => (x.key === key ? { ...x, qty: x.qty + by } : x))
        .filter((x) => x.qty > 0)
    );
  }, []);

  const remove = useCallback((key: string) => {
    legenMag.current = true;
    setLines((prev) => prev.filter((x) => x.key !== key));
  }, []);

  /* Na een betaalde bestelling. Deed de winkel nog niet: wie had betaald
     kwam terug op een site met zijn oude wagen er nog in, en kon dus
     zonder het te merken hetzelfde nog een keer afrekenen. */
  const leeg = useCallback(() => {
    legenMag.current = true;
    setLines([]);
  }, []);

  const { count, total, saved } = useMemo(() => {
    let count = 0;
    let total = 0;
    let saved = 0;
    for (const l of lines) {
      count += l.qty;
      total += l.price * l.qty;
      if (l.regular > l.price) saved += (l.regular - l.price) * l.qty;
    }
    return { count, total, saved };
  }, [lines]);

  const value = useMemo(
    () => ({ lines, count, total, saved, open, setOpen, add, step, remove, leeg, toast }),
    [lines, count, total, saved, open, add, step, remove, leeg, toast]
  );

  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}

export function useCart() {
  const c = useContext(CartCtx);
  if (!c) throw new Error("useCart buiten CartProvider");
  return c;
}
