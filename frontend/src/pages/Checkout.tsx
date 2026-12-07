import { useEffect, useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "motion/react";
import { Banknote, Loader2, ShieldCheck, Smartphone } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { toast } from "sonner";
import { errorMessage, useMe } from "@/lib/auth";
import { useCart } from "@/lib/cart";
import { inr } from "@/lib/catalog";
import { loadDeliveryDetails, saveDeliveryDetails, clearDeliveryDetails } from "@/lib/delivery";
import type { Address, PaymentMethod } from "@/lib/types";
import { addressForProfile, createOrderNumber, placeFirebaseOrder } from "@/lib/firebaseOrders";
import type { FirebaseOrderInput } from "@/lib/firebaseOrders";
import { STORE_UPI_ID, STORE_UPI_NAME } from "@/lib/storeDetails";
import { SummaryRows, useQuote } from "./Cart";
import { DeliveryDetailsForm } from "@/components/DeliveryDetailsForm";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const PAYMENTS: { id: PaymentMethod; label: string; desc: string; icon: typeof Banknote }[] = [
  { id: "cod", label: "Cash on Delivery", desc: "Pay in cash or UPI when your order arrives", icon: Banknote },
  { id: "upi", label: "Pay online by UPI", desc: "Google Pay or any UPI app", icon: Smartphone },
];

export default function Checkout() {
  const { lines, subtotal, clear } = useCart();
  const { data: me, isLoading: authLoading, isError: authError, refetch: refetchMe } = useMe();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const quote = useQuote();
  const [orderNumber] = useState(createOrderNumber);
  const [payment, setPayment] = useState<PaymentMethod>("cod");
  const [addr, setAddr] = useState<Address>(() => loadDeliveryDetails());
  const upiUrl = new URLSearchParams({
    pa: STORE_UPI_ID,
    pn: STORE_UPI_NAME,
    am: quote.total.toFixed(2),
    cu: "INR",
    tn: `Order ${orderNumber}`,
    tr: orderNumber,
  });
  const upiPaymentLink = `upi://pay?${upiUrl.toString()}`;

  useEffect(() => {
    if (!me) return;
    setAddr((current) => {
      if (current.full_name && current.phone) return current;
      const updated = {
        ...current,
        full_name: current.full_name || me.name,
        phone: current.phone || me.phone || "",
      };
      saveDeliveryDetails(updated);
      return updated;
    });
  }, [me]);

  const place = useMutation({
    mutationFn: (body: FirebaseOrderInput) => placeFirebaseOrder(body, orderNumber),
    onSuccess: () => {
      clear();
      clearDeliveryDetails();
      void qc.removeQueries({ queryKey: ["checkout-delivery-details"] });
      void qc.invalidateQueries({ queryKey: ["orders"] });
      void qc.invalidateQueries({ queryKey: ["products"] });
      navigate("/orders?placed=1", { replace: true });
    },
    onError: (e) => toast.error(errorMessage(e, "Could not place order")),
  });

  if (authLoading) return <div className="mx-auto max-w-7xl px-4 py-12"><div className="h-10 w-48 animate-pulse rounded bg-slate-100" /></div>;
  if (authError) return <section className="mx-auto max-w-3xl px-4 py-16 text-center"><p role="alert" className="text-slate-600">We couldn't check your sign-in status. Please retry.</p><Button className="mt-4" onClick={() => void refetchMe()}>Try again</Button></section>;
  if (!me) return <Navigate to="/login?next=%2Fcheckout" replace />;
  if (lines.length === 0 && !place.isSuccess && !place.isPending) return <Navigate to="/cart" replace />;

  const updateAddress = (address: Address) => {
    setAddr(address);
    saveDeliveryDetails(address);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!/^\d{10,15}$/.test(addr.phone)) return toast.error("Enter a valid phone number");
    if (!/^\d{6}$/.test(addr.pincode)) return toast.error("Enter a valid 6-digit pincode");
    place.mutate({
      items: lines.map(({ product_id, name, image, price, mrp, quantity }) => ({
        product_id, name, image, price, mrp, quantity,
      })),
      address: addressForProfile(addr),
      payment_method: payment,
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 lg:px-6" data-testid="checkout-page">
      <h1 className="font-heading text-3xl font-extrabold tracking-tight">Checkout</h1>
      <form onSubmit={submit} className="mt-6 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
            <DeliveryDetailsForm address={addr} onChange={updateAddress} />
          </motion.div>

          <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }} className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
            <h2 className="flex items-center gap-2 font-heading text-lg font-extrabold"><span className="flex size-7 items-center justify-center rounded-full bg-brand text-sm text-white">2</span> Payment method</h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2" role="radiogroup">
              {PAYMENTS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  role="radio"
                  aria-checked={payment === p.id}
                  data-testid={`payment-${p.id}`}
                  onClick={() => setPayment(p.id)}
                  className={cn(
                    "flex items-start gap-3 rounded-2xl border-2 p-4 text-left transition-colors",
                    payment === p.id ? "border-brand bg-rose-50" : "border-slate-100 hover:border-rose-200",
                  )}
                >
                  <p.icon className={cn("mt-0.5 size-5", payment === p.id ? "text-brand" : "text-slate-400")} />
                  <span>
                    <span className="block font-bold">{p.label}</span>
                    <span className="text-xs text-slate-500">{p.desc}</span>
                  </span>
                </button>
              ))}
            </div>
            {payment === "upi" ? (
              <div className="mt-5 flex flex-col items-center gap-4 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-5 text-center sm:flex-row sm:items-center sm:text-left">
                <div className="rounded-xl bg-white p-2 shadow-sm">
                  <QRCodeSVG value={upiPaymentLink} size={176} level="M" marginSize={2} aria-label="UPI payment QR code" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-emerald-950">Scan to pay with GPay or another UPI app</h3>
                  <p className="mt-1 break-all text-sm text-emerald-900">{STORE_UPI_ID}</p>
                  <p className="mt-1 text-sm font-semibold text-emerald-900">{inr(quote.total)}</p>
                  <a href={upiPaymentLink} className="mt-3 inline-flex items-center gap-2 rounded-full bg-emerald-700 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-800">
                    <Smartphone className="size-4" /> Open UPI app
                  </a>
                  <p className="mt-3 text-xs leading-relaxed text-amber-900">
                    After paying, submit your order request. We’ll verify payment manually before confirming it; this QR cannot verify payment automatically.
                  </p>
                </div>
              </div>
            ) : (
              <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-500"><ShieldCheck className="size-3.5 text-teal-brand" /> No online payment needed — you pay at delivery.</p>
            )}
          </motion.section>
        </div>

        <aside className="h-fit rounded-3xl border border-rose-100 bg-white p-6 shadow-sm lg:sticky lg:top-36">
          <h2 className="font-heading text-lg font-extrabold">Your order</h2>
          <ul className="mt-4 max-h-64 space-y-3 overflow-y-auto pr-1">
            {lines.map((l) => (
              <li key={l.product_id} className="flex items-center gap-3 text-sm">
                <img src={l.image} alt="" className="size-12 rounded-xl object-cover" />
                <span className="line-clamp-2 flex-1">{l.name} <span className="text-slate-400">× {l.quantity}</span></span>
                <span className="font-semibold">{inr(l.price * l.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-5 border-t border-slate-100 pt-5">
            <p role="status" className="mb-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
              This order is a request. We’ll confirm price and availability with you before fulfilment.
            </p>
            <SummaryRows quote={quote} fallbackSubtotal={subtotal} itemCount={lines.reduce((count, line) => count + line.quantity, 0)} />
          </div>
          <Button type="submit" disabled={place.isPending || lines.length === 0} data-testid="checkout-place-order-btn" className="mt-6 h-12 w-full rounded-full text-base font-bold shadow-lg shadow-rose-200">
            {place.isPending ? <Loader2 className="size-5 animate-spin" /> : <>Submit Order · {inr(quote.total)}</>}
          </Button>
          <Link to="/cart" className="mt-3 block text-center text-sm font-semibold text-slate-500 hover:text-brand">← Back to cart</Link>
        </aside>
      </form>
    </div>
  );
}
