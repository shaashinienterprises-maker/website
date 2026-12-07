import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ShoppingCart, Trash2, Truck } from "lucide-react";
import { getOrderQuote } from "@/lib/firebaseOrders";
import { useCart } from "@/lib/cart";
import { FREE_DELIVERY_MIN, inr } from "@/lib/catalog";
import { loadDeliveryDetails, saveDeliveryDetails } from "@/lib/delivery";
import type { Address } from "@/lib/types";
import type { Quote } from "@/lib/types";
import { DeliveryDetailsForm } from "@/components/DeliveryDetailsForm";
import { QtyStepper } from "@/components/ProductCard";
import { Button } from "@/components/ui/button";

const DELIVERY_FEE = 40;

export function useQuote() {
  const { lines } = useCart();
  return useMemo(() => getOrderQuote(lines), [lines]);
}

export function SummaryRows({ quote, fallbackSubtotal, itemCount }: { quote?: Quote; fallbackSubtotal: number; itemCount: number }) {
  const subtotal = quote?.subtotal ?? fallbackSubtotal;
  const savings = quote ? quote.mrp_total - quote.subtotal : 0;
  const deliveryFee = quote?.delivery_fee ?? (subtotal >= FREE_DELIVERY_MIN ? 0 : DELIVERY_FEE);
  const total = quote?.total ?? subtotal + deliveryFee;
  return (
    <dl className="space-y-2.5 text-sm" data-testid="order-summary">
      <div className="flex justify-between"><dt className="text-slate-500">Subtotal ({itemCount} {itemCount === 1 ? "item" : "items"})</dt><dd className="font-semibold" data-testid="summary-subtotal">{inr(subtotal)}</dd></div>
      {savings > 0 && <div className="flex justify-between text-emerald-700"><dt>MRP savings</dt><dd>-{inr(savings)}</dd></div>}
      <div className="flex justify-between"><dt className="text-slate-500">Delivery</dt><dd data-testid="summary-delivery">{deliveryFee ? inr(deliveryFee) : <span className="font-bold text-emerald-700">FREE</span>}</dd></div>
      <div className="flex justify-between border-t border-dashed border-slate-200 pt-3 text-base">
        <dt className="font-heading font-extrabold">Total</dt>
        <dd className="font-heading text-xl font-extrabold text-ink" data-testid="summary-total">{inr(total)}</dd>
      </div>
    </dl>
  );
}

export default function Cart() {
  const { lines, setQty, remove, subtotal } = useCart();
  const navigate = useNavigate();
  const [deliveryAddress, setDeliveryAddress] = useState<Address>(loadDeliveryDetails);
  const quote = useQuote();
  const toFree = Math.max(0, FREE_DELIVERY_MIN - subtotal);

  const updateDeliveryAddress = (address: Address) => {
    setDeliveryAddress(address);
    saveDeliveryDetails(address);
  };

  if (lines.length === 0) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center px-6 py-20 text-center" data-testid="cart-empty">
        <motion.div initial={{ scale: 0.6, rotate: -10 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring" }} className="flex size-28 items-center justify-center rounded-[2rem] bg-rose-100 text-brand">
          <ShoppingCart className="size-12" />
        </motion.div>
        <h1 className="mt-6 font-heading text-3xl font-extrabold">Your cart is empty</h1>
        <p className="mt-2 text-slate-500">Pencils, puzzles or a pack of Lay's — let's fill it up!</p>
        <div className="mt-7 w-full rounded-2xl border border-rose-100 bg-white p-4 text-left">
          <p className="font-heading font-bold">Delivery details</p>
          <p className="mt-1 text-sm text-slate-500">Add items to your cart to enter delivery details and choose your delivery option.</p>
        </div>
        <Link to="/products" data-testid="cart-empty-shop-btn" className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand px-7 py-3 font-bold text-white shadow-lg shadow-rose-200 transition-transform hover:-translate-y-0.5">
          Start shopping <ArrowRight className="size-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 lg:px-6" data-testid="cart-page">
      <h1 className="font-heading text-3xl font-extrabold tracking-tight">My Cart <span className="text-slate-400">({lines.reduce((total, line) => total + line.quantity, 0)})</span></h1>

      <div className="mt-4 overflow-hidden rounded-2xl bg-amber-50 p-4" data-testid="free-delivery-progress">
        <div className="flex items-center gap-2 text-sm font-semibold text-amber-900">
          <Truck className="size-4" />
          {toFree > 0 ? <>Add {inr(toFree)} more for <b>FREE delivery</b></> : <>Yay! You've unlocked <b>FREE delivery</b> 🎉</>}
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-amber-200/70">
          <motion.div className="h-full rounded-full bg-gradient-to-r from-mango to-brand" animate={{ width: `${Math.min(100, (subtotal / FREE_DELIVERY_MIN) * 100)}%` }} transition={{ type: "spring", stiffness: 80 }} />
        </div>
      </div>

      <div className="mt-6">
        <DeliveryDetailsForm address={deliveryAddress} onChange={updateDeliveryAddress} compact />
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_380px]">
        <ul className="space-y-3">
          <AnimatePresence initial={false}>
            {lines.map((l) => (
              <motion.li
                key={l.product_id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -60, height: 0, marginBottom: 0 }}
                className="flex gap-4 overflow-hidden rounded-3xl border border-slate-100 bg-white p-3 shadow-sm sm:p-4"
                data-testid={`cart-line-${l.product_id}`}
              >
                <Link to={`/products/${l.product_id}`} className="size-24 shrink-0 overflow-hidden rounded-2xl bg-slate-50 sm:size-28">
                  <img src={l.image} alt="" className="size-full object-cover" />
                </Link>
                <div className="flex flex-1 flex-col">
                  <Link to={`/products/${l.product_id}`} className="line-clamp-2 font-heading font-semibold text-ink hover:text-brand">{l.name}</Link>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="font-bold">{inr(l.price)}</span>
                    {l.mrp > l.price && <span className="text-xs text-slate-400 line-through">{inr(l.mrp)}</span>}
                  </div>
                  <div className="mt-auto flex items-center justify-between gap-3 pt-2">
                    <div className="w-28"><QtyStepper id={l.product_id} qty={l.quantity} onChange={(q) => setQty(l.product_id, q)} /></div>
                    <div className="flex items-center gap-3">
                      <span className="font-heading font-extrabold" data-testid={`cart-line-total-${l.product_id}`}>{inr(l.price * l.quantity)}</span>
                      <button type="button" data-testid={`cart-remove-${l.product_id}`} onClick={() => remove(l.product_id)} className="rounded-full p-2 text-slate-400 transition-colors hover:bg-rose-50 hover:text-brand" aria-label="Remove">
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>

        <aside className="h-fit rounded-3xl border border-rose-100 bg-white p-6 shadow-sm lg:sticky lg:top-36">
          <h2 className="font-heading text-lg font-extrabold">Order Summary</h2>
          <p role="status" className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
            Estimate only. We’ll confirm price and availability after you submit your order.
          </p>
          <div className="mt-5"><SummaryRows quote={quote} fallbackSubtotal={subtotal} itemCount={lines.reduce((count, line) => count + line.quantity, 0)} /></div>
          <Button
            type="button"
            disabled={lines.length === 0}
            data-testid="cart-checkout-btn"
            className="mt-6 h-12 w-full rounded-full text-base font-bold shadow-lg shadow-rose-200"
            onClick={() => navigate("/checkout")}
          >
            Proceed to Checkout <ArrowRight className="size-4" />
          </Button>
          <p className="mt-3 text-center text-xs text-slate-500">Cash on Delivery available · Safe & secure</p>
        </aside>
      </div>
    </div>
  );
}
