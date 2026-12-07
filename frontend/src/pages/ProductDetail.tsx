import { useState, type FormEvent, type MouseEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import { BadgeCheck, ChevronRight, MapPin, RotateCcw, ShoppingBag, Star, Truck, Zap } from "lucide-react";
import { toast } from "sonner";
import { apiGet } from "@/lib/api";
import { useCart } from "@/lib/cart";
import { SECTIONS, discountPct, inr } from "@/lib/catalog";
import type { Product, ProductList } from "@/lib/types";
import { ProductCard, QtyStepper } from "@/components/ProductCard";
import { SectionTitle } from "@/components/Reveal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

function Gallery({ product }: { product: Product }) {
  const images = product.images.length ? product.images : [product.image];
  const [active, setActive] = useState(0);
  const [origin, setOrigin] = useState("50% 50%");
  const [zoom, setZoom] = useState(false);
  return (
    <div className="flex flex-col-reverse gap-3 sm:flex-row">
      <div className="flex gap-2 sm:flex-col">
        {images.map((src, i) => (
          <button
            key={src}
            type="button"
            data-testid={`gallery-thumb-${i}`}
            onClick={() => setActive(i)}
            className={cn("size-16 overflow-hidden rounded-2xl border-2 transition-colors sm:size-20", i === active ? "border-brand" : "border-transparent opacity-70 hover:opacity-100")}
          >
            <img src={src} alt="" className="size-full object-cover" />
          </button>
        ))}
      </div>
      <div
        className="relative aspect-square flex-1 cursor-zoom-in overflow-hidden rounded-[2rem] bg-slate-50 shadow-sm"
        onMouseEnter={() => setZoom(true)}
        onMouseLeave={() => setZoom(false)}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
        }}
        data-testid="product-main-image"
      >
        <motion.img
          key={active}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: zoom ? 1.8 : 1 }}
          transition={{ duration: 0.3 }}
          style={{ transformOrigin: origin }}
          src={images[active]}
          alt={product.name}
          className="size-full object-cover"
        />
      </div>
    </div>
  );
}

function PincodeChecker() {
  const [pin, setPin] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const check = (e: FormEvent) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(pin)) {
      setMsg("Please enter a valid 6-digit pincode");
      return;
    }
    setMsg(pin.startsWith("56") ? "🚀 Same-day delivery available in your area!" : "📦 Delivery in 2–4 business days. COD available.");
  };
  return (
    <form onSubmit={check} className="rounded-2xl border border-slate-100 bg-white p-4">
      <div className="mb-2 flex items-center gap-2 text-sm font-bold"><MapPin className="size-4 text-brand" /> Check delivery</div>
      <div className="flex gap-2">
        <Input data-testid="pincode-input" value={pin} maxLength={6} onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))} placeholder="Enter pincode" className="h-10" />
        <Button data-testid="pincode-check-btn" type="submit" variant="outline" className="h-10">Check</Button>
      </div>
      {msg && <p className="mt-2 text-sm text-slate-600" data-testid="pincode-result">{msg}</p>}
    </form>
  );
}

export default function ProductDetail() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { add, qtyOf, setQty } = useCart();
  const [qty, setLocalQty] = useState(1);

  const { data: p, isLoading, isError } = useQuery({ queryKey: ["product", id], queryFn: () => apiGet<Product>(`/products/${id}`) });
  const { data: related } = useQuery({
    queryKey: ["products", { related: p?.category }],
    queryFn: () => apiGet<ProductList>(`/products?category=${p!.category}&limit=6`),
    enabled: !!p,
  });

  if (isLoading) {
    return (
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-10 md:grid-cols-2 lg:px-6">
        <div className="aspect-square animate-pulse rounded-[2rem] bg-slate-100" />
        <div className="space-y-4">
          <div className="h-8 w-3/4 animate-pulse rounded bg-slate-100" />
          <div className="h-6 w-1/3 animate-pulse rounded bg-slate-100" />
          <div className="h-24 animate-pulse rounded bg-slate-100" />
        </div>
      </div>
    );
  }
  if (isError || !p) {
    return (
      <div className="mx-auto max-w-md px-6 py-24 text-center" data-testid="product-not-found">
        <div className="text-6xl">🔍</div>
        <h1 className="mt-4 text-2xl font-extrabold">Product not found</h1>
        <Link to="/products" className="mt-4 inline-block font-bold text-brand">Browse all products →</Link>
      </div>
    );
  }

  const off = discountPct(p.price, p.mrp);
  const inCart = qtyOf(p.id);
  const out = p.stock <= 0;
  const section = SECTIONS[p.section];

  const addToCart = (event: MouseEvent<HTMLButtonElement>) => {
    add(p, qty, event.currentTarget);
    toast.success(`${qty} × ${p.name} added to cart`, { icon: "🛒" });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 lg:px-6" data-testid="product-detail-page">
      <nav className="mb-5 flex flex-wrap items-center gap-1 text-sm text-slate-500">
        <Link to="/" className="hover:text-brand">Home</Link>
        <ChevronRight className="size-3.5" />
        <Link to={`/products?section=${p.section}`} className="hover:text-brand">{section.name}</Link>
        <ChevronRight className="size-3.5" />
        <span className="line-clamp-1 text-slate-700">{p.name}</span>
      </nav>

      <div className="grid gap-10 md:grid-cols-2">
        <Gallery product={p} />

        <motion.div initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }}>
          <div className="flex flex-wrap gap-2">
            <span className={cn("rounded-full px-3 py-1 text-xs font-bold", section.tint, section.ink)}>{section.emoji} {section.name}</span>
            {p.tags.includes("bestseller") && <span className="rounded-full bg-mango px-3 py-1 text-xs font-bold text-ink">★ Bestseller</span>}
            {p.tags.includes("new") && <span className="rounded-full bg-teal-brand px-3 py-1 text-xs font-bold text-white">New arrival</span>}
          </div>
          <div className="mt-4 text-sm font-semibold uppercase tracking-wider text-slate-400">{p.brand}</div>
          <h1 className="mt-1 font-heading text-2xl font-extrabold leading-tight text-ink sm:text-3xl" data-testid="product-detail-name">{p.name}</h1>
          <div className="mt-3 flex items-center gap-2 text-sm">
            <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2 py-0.5 font-bold text-white">
              {p.rating.toFixed(1)} <Star className="size-3.5 fill-white" />
            </span>
            <span className="text-slate-500">{p.reviews_count.toLocaleString("en-IN")} ratings</span>
          </div>

          <div className="mt-6 flex items-end gap-3">
            <span className="font-heading text-4xl font-extrabold text-ink" data-testid="product-detail-price">{inr(p.price)}</span>
            {off > 0 && (
              <>
                <span className="pb-1 text-lg text-slate-400 line-through">{inr(p.mrp)}</span>
                <span className="mb-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-sm font-bold text-brand">{off}% OFF</span>
              </>
            )}
          </div>
          {off > 0 && <p className="mt-1 text-sm font-semibold text-emerald-700">You save {inr(p.mrp - p.price)} · Inclusive of all taxes</p>}
          <p className={cn("mt-2 text-sm font-semibold", out ? "text-red-600" : p.stock < 10 ? "text-amber-600" : "text-emerald-700")} data-testid="product-stock">
            {out ? "Out of stock" : p.stock < 10 ? `Hurry! Only ${p.stock} left` : "In stock"}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="w-36">
              <QtyStepper id="detail" qty={qty} size="lg" onChange={(q) => setLocalQty(Math.max(1, Math.min(q, Math.max(p.stock, 1))))} />
            </div>
            <motion.button
              whileTap={{ scale: 0.95 }}
              type="button"
              disabled={out}
              data-testid="detail-add-to-cart-btn"
              onClick={addToCart}
              className="relative inline-flex h-12 flex-1 items-center justify-center gap-2 overflow-hidden rounded-full bg-brand px-6 font-bold text-white shadow-lg shadow-rose-200 transition-colors hover:bg-brand-dark disabled:bg-slate-300 sm:flex-none"
            >
              <span className="pointer-events-none absolute inset-y-0 left-0 w-1/4 bg-white/25 motion-safe:animate-shine" />
              <ShoppingBag className="size-5" /> Add to cart
            </motion.button>
            <Button
              disabled={out}
              data-testid="detail-buy-now-btn"
              variant="outline"
              className="h-12 rounded-full border-2 border-ink px-6 font-bold"
              onClick={(event) => {
                if (inCart === 0) add(p, qty, event.currentTarget);
                else setQty(p.id, Math.max(inCart, qty));
                navigate("/checkout");
              }}
            >
              <Zap className="size-4" /> Buy now
            </Button>
          </div>
          {inCart > 0 && (
            <p className="mt-3 text-sm text-slate-600" data-testid="detail-in-cart-note">
              {inCart} already in your cart · <Link to="/cart" className="font-bold text-brand">View cart</Link>
            </p>
          )}

          <div className="mt-7 grid gap-3 sm:grid-cols-3">
            {[
              { icon: Truck, t: "Free delivery", d: "On orders ₹499+" },
              { icon: RotateCcw, t: "Easy returns", d: "7-day replacement" },
              { icon: BadgeCheck, t: "100% genuine", d: "Sourced from brands" },
            ].map((x) => (
              <div key={x.t} className="flex items-center gap-2.5 rounded-2xl bg-rose-50/70 p-3">
                <x.icon className="size-5 text-brand" />
                <div className="text-xs"><div className="font-bold text-ink">{x.t}</div><div className="text-slate-500">{x.d}</div></div>
              </div>
            ))}
          </div>

          <div className="mt-6"><PincodeChecker /></div>

          <div className="mt-7">
            <h3 className="font-heading text-lg font-bold">About this item</h3>
            <p className="mt-2 leading-relaxed text-slate-600" data-testid="product-description">{p.description}</p>
            <ul className="mt-3 space-y-1.5">
              {p.highlights.map((h) => (
                <li key={h} className="flex items-center gap-2 text-sm text-slate-700"><BadgeCheck className="size-4 text-teal-brand" /> {h}</li>
              ))}
            </ul>
          </div>
        </motion.div>
      </div>

      {related && related.items.filter((r) => r.id !== p.id).length > 0 && (
        <section className="mt-16" data-testid="related-products">
          <SectionTitle emoji="✨" title="You may also like" />
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-5">
            {related.items.filter((r) => r.id !== p.id).slice(0, 5).map((r, i) => <ProductCard key={r.id} product={r} index={i} />)}
          </div>
        </section>
      )}
    </div>
  );
}
