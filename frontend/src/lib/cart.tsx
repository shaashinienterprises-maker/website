import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { CartItemIn, Product } from "./types";

export interface CartLine {
  product_id: string;
  name: string;
  image: string;
  price: number;
  mrp: number;
  stock: number;
  quantity: number;
}

export interface CartFlight {
  id: number;
  image: string;
  x: number;
  y: number;
  dx: number;
  dy: number;
}

interface CartCtx {
  lines: CartLine[];
  count: number;
  subtotal: number;
  add: (p: CartProduct, qty?: number, source?: HTMLElement) => void;
  flight: CartFlight | null;
  finishFlight: (id: number) => void;
  setQty: (productId: string, qty: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
  qtyOf: (productId: string) => number;
  asItems: () => CartItemIn[];
}

export type CartProduct = Pick<Product, "id" | "name" | "image" | "price" | "mrp" | "stock">;

const KEY = "shaashini-cart-v1";
const Ctx = createContext<CartCtx | null>(null);

function load(): CartLine[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as CartLine[]) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>(load);
  const [flight, setFlight] = useState<CartFlight | null>(null);
  const nextFlightId = useRef(0);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(lines));
  }, [lines]);

  const add = useCallback((p: CartProduct, qty = 1, source?: HTMLElement) => {
    if (source && p.stock > 0 && qty > 0 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const sourceRect = source.getBoundingClientRect();
      const targetRect = document.querySelector<HTMLElement>("[data-cart-target]")?.getBoundingClientRect();
      const fromX = sourceRect.left + sourceRect.width / 2;
      const fromY = sourceRect.top + sourceRect.height / 2;
      const toX = targetRect ? targetRect.left + targetRect.width / 2 : window.innerWidth - 36;
      const toY = targetRect ? targetRect.top + targetRect.height / 2 : 36;
      setFlight({
        id: ++nextFlightId.current,
        image: p.image,
        x: fromX - 28,
        y: fromY - 28,
        dx: toX - fromX,
        dy: toY - fromY,
      });
    }

    setLines((prev) => {
      if (p.stock <= 0 || qty <= 0) return prev;
      const found = prev.find((l) => l.product_id === p.id);
      if (found) {
        return prev.map((l) =>
          l.product_id === p.id ? { ...l, quantity: Math.min(l.quantity + qty, p.stock), stock: p.stock, price: p.price, mrp: p.mrp } : l,
        );
      }
      return [
        ...prev,
        { product_id: p.id, name: p.name, image: p.image, price: p.price, mrp: p.mrp, stock: p.stock, quantity: Math.min(qty, p.stock) },
      ];
    });
  }, []);

  const finishFlight = useCallback((id: number) => {
    setFlight((current) => current?.id === id ? null : current);
  }, []);

  const setQty = useCallback((productId: string, qty: number) => {
    setLines((prev) =>
      qty <= 0
        ? prev.filter((l) => l.product_id !== productId)
        : prev.map((l) => (l.product_id === productId ? { ...l, quantity: Math.min(qty, Math.max(l.stock, 1)) } : l)),
    );
  }, []);

  const remove = useCallback((productId: string) => {
    setLines((prev) => prev.filter((l) => l.product_id !== productId));
  }, []);

  const value = useMemo<CartCtx>(
    () => ({
      lines,
      count: lines.reduce((s, l) => s + l.quantity, 0),
      subtotal: lines.reduce((s, l) => s + l.quantity * l.price, 0),
      add,
      flight,
      finishFlight,
      setQty,
      remove,
      clear: () => setLines([]),
      qtyOf: (id) => lines.find((l) => l.product_id === id)?.quantity ?? 0,
      asItems: () => lines.map((l) => ({ product_id: l.product_id, quantity: l.quantity })),
    }),
    [lines, add, flight, finishFlight, setQty, remove],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart(): CartCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
