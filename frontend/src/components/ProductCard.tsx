import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { Minus, Plus, ShoppingBag, Star } from "lucide-react";
import { useCart } from "@/lib/cart";
import { discountPct, inr } from "@/lib/catalog";
import type { Product } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function QtyStepper({
  id,
  qty,
  onChange,
  size = "md",
}: {
  id: string;
  qty: number;
  onChange: (quantity: number) => void;
  size?: "md" | "lg";
}) {
  const dimension = size === "lg" ? "size-11" : "size-9";
  return (
    <div className="inline-flex w-full items-center justify-between rounded-full border border-slate-200 bg-white p-1" aria-label="Quantity">
      <button
        type="button"
        aria-label={`Decrease quantity for ${id}`}
        disabled={qty <= 1}
        onClick={() => onChange(qty - 1)}
        className={cn("flex items-center justify-center rounded-full text-slate-700 hover:bg-rose-50 disabled:opacity-40", dimension)}
      >
        <Minus className="size-4" />
      </button>
      <span className="min-w-7 text-center text-sm font-bold" aria-live="polite">{qty}</span>
      <button
        type="button"
        aria-label={`Increase quantity for ${id}`}
        onClick={() => onChange(qty + 1)}
        className={cn("flex items-center justify-center rounded-full text-slate-700 hover:bg-rose-50", dimension)}
      >
        <Plus className="size-4" />
      </button>
    </div>
  );
}

export function ProductSkeleton() {
  return (
    <div className="overflow-hidden rounded-3xl border border-slate-100 bg-white p-3" aria-hidden="true">
      <div className="aspect-square animate-pulse rounded-2xl bg-slate-100" />
      <div className="mt-4 h-4 w-3/4 animate-pulse rounded bg-slate-100" />
      <div className="mt-2 h-4 w-1/3 animate-pulse rounded bg-slate-100" />
      <div className="mt-4 h-10 animate-pulse rounded-full bg-slate-100" />
    </div>
  );
}

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const { add, qtyOf } = useCart();
  const off = discountPct(product.price, product.mrp);
  const outOfStock = product.stock <= 0;
  const cartQty = qtyOf(product.id);

  function addToCart(source: HTMLButtonElement) {
    add(product, 1, source);
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.99 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ delay: Math.min(index * 0.035, 0.2) }}
      className="group overflow-hidden rounded-3xl border border-rose-100 bg-white shadow-sm transition-shadow hover:shadow-lg hover:shadow-rose-100/60"
      data-testid={`product-card-${product.id}`}
    >
      <Link to={`/products/${product.id}`} className="relative block aspect-square overflow-hidden bg-rose-50">
        <img
          src={product.image}
          alt={product.name}
          loading={index > 3 ? "lazy" : "eager"}
          className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {off > 0 && <span className="absolute left-3 top-3 rounded-full bg-brand px-3 py-1 text-xs font-extrabold text-white">{off}% OFF</span>}
        {product.tags.includes("bestseller") && <span className="absolute right-3 top-3 rounded-full bg-mango px-3 py-1 text-xs font-bold text-ink">Bestseller</span>}
        {outOfStock && <span className="absolute inset-x-0 bottom-0 bg-slate-900/75 px-3 py-2 text-center text-sm font-bold text-white">Out of stock</span>}
      </Link>
      <div className="p-3 sm:p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{product.brand}</p>
        <Link to={`/products/${product.id}`} className="mt-1 line-clamp-2 min-h-10 font-heading text-sm font-bold leading-5 text-ink hover:text-brand sm:text-base">
          {product.name}
        </Link>
        <div className="mt-2 flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-baseline gap-1.5">
            <span className="font-heading font-extrabold text-ink">{inr(product.price)}</span>
            {product.mrp > product.price && <span className="text-xs text-slate-400 line-through">{inr(product.mrp)}</span>}
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-emerald-600 px-1.5 py-0.5 text-xs font-bold text-white">
            {product.rating.toFixed(1)} <Star className="size-3 fill-white" />
          </span>
        </div>
        <Button
          type="button"
          disabled={outOfStock || cartQty >= product.stock}
          onClick={(event) => addToCart(event.currentTarget)}
          data-testid={`product-add-${product.id}`}
          className="mt-3 h-10 w-full rounded-full font-bold"
        >
          <motion.span whileHover={{ rotate: -12, scale: 1.15 }} transition={{ type: "spring", stiffness: 400, damping: 12 }}>
            <ShoppingBag className="size-4" />
          </motion.span>
          {outOfStock ? "Out of stock" : cartQty > 0 ? `Add more · ${cartQty} in cart` : "Add to cart"}
        </Button>
      </div>
    </motion.article>
  );
}
