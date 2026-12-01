"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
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
  toast: string | null;
};

const CartCtx = createContext<Ctx | null>(null);
const KEY = "rf-cart-v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<Line[]>([]);
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved) setLines(JSON.parse(saved));
    } catch {
      /* opslag kan geblokkeerd zijn, dan start de winkelwagen leeg */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(lines));
    } catch {
      /* niets aan te doen, de winkelwagen werkt deze sessie gewoon door */
    }
  }, [lines, ready]);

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
    setLines((prev) =>
      prev
        .map((x) => (x.key === key ? { ...x, qty: x.qty + by } : x))
        .filter((x) => x.qty > 0)
    );
  }, []);

  const remove = useCallback((key: string) => {
    setLines((prev) => prev.filter((x) => x.key !== key));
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
    () => ({ lines, count, total, saved, open, setOpen, add, step, remove, toast }),
    [lines, count, total, saved, open, add, step, remove, toast]
  );

  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}

export function useCart() {
  const c = useContext(CartCtx);
  if (!c) throw new Error("useCart buiten CartProvider");
  return c;
}
