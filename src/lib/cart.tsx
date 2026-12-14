import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type CartItem = { slug: string; name: string; qty: number };
type Ctx = {
  items: CartItem[];
  count: number;
  add: (item: { slug: string; name: string }, qty?: number) => void;
  setQty: (slug: string, qty: number) => void;
  remove: (slug: string) => void;
  clear: () => void;
};
const CartCtx = createContext<Ctx | null>(null);
const KEY = "effer-cart";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    try {
      const s = localStorage.getItem(KEY);
      if (s) setItems(JSON.parse(s) as CartItem[]);
    } catch {
      /* ignore */
    }
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) localStorage.setItem(KEY, JSON.stringify(items));
  }, [items, loaded]);

  const value: Ctx = {
    items,
    count: items.reduce((n, i) => n + i.qty, 0),
    add: (item, qty = 1) =>
      setItems((prev) => {
        const ex = prev.find((i) => i.slug === item.slug);
        return ex
          ? prev.map((i) => (i.slug === item.slug ? { ...i, qty: i.qty + qty } : i))
          : [...prev, { ...item, qty }];
      }),
    setQty: (slug, qty) =>
      setItems((prev) => prev.map((i) => (i.slug === slug ? { ...i, qty: Math.max(1, qty) } : i))),
    remove: (slug) => setItems((prev) => prev.filter((i) => i.slug !== slug)),
    clear: () => setItems([]),
  };
  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}

export function useCart() {
  const c = useContext(CartCtx);
  if (!c) throw new Error("useCart must be used inside CartProvider");
  return c;
}

export function cartMessage(items: CartItem[]) {
  return (
    "Olá! Gostaria de solicitar uma cotação dos seguintes produtos:\n\n" +
    items.map((i) => `• ${i.qty}x ${i.name}`).join("\n")
  );
}
