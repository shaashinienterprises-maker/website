import { Link, Navigate, useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "motion/react";
import { PackageOpen, RefreshCcw, XCircle } from "lucide-react";
import { toast } from "sonner";
import { errorMessage, useMe } from "@/lib/auth";
import { useCart } from "@/lib/cart";
import { cancelFirebaseOrder, getMyFirebaseOrders, orderItemToCartProduct } from "@/lib/firebaseOrders";
import { STATUS_BADGE, STATUS_LABEL, inr } from "@/lib/catalog";
import type { Order } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function MyOrders() {
  const [searchParams] = useSearchParams();
  const justPlaced = searchParams.get("placed") === "1";
  const { data: me, isLoading: authLoading, isError: authError, refetch: refetchMe } = useMe();
  const qc = useQueryClient();
  const { add } = useCart();
  const { data: orders, isLoading, isError, refetch } = useQuery({
    queryKey: ["orders"],
    queryFn: getMyFirebaseOrders,
    enabled: !!me,
  });

  const cancel = useMutation({
    mutationFn: (orderNumber: string) => cancelFirebaseOrder(orderNumber),
    onSuccess: () => {
      toast.success("Order cancelled");
      void qc.invalidateQueries({ queryKey: ["orders"] });
    },
    onError: (e) => toast.error(errorMessage(e, "Could not cancel")),
  });

  const reorder = (o: Order) => {
    o.items.forEach((it) => add(orderItemToCartProduct(it), it.quantity));
    toast.success("Items added to your cart", { action: { label: "View cart", onClick: () => window.location.assign("/cart") } });
  };

  if (authLoading) return <div className="mx-auto max-w-5xl px-4 py-12"><div className="h-10 w-48 animate-pulse rounded bg-slate-100" /></div>;
  if (authError) return <section className="mx-auto max-w-3xl px-4 py-16 text-center"><p role="alert" className="text-slate-600">We couldn't check your sign-in status. Please retry.</p><Button className="mt-4" onClick={() => void refetchMe()}>Try again</Button></section>;
  if (!me) return <Navigate to="/login?next=%2Forders" replace />;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 lg:px-6" data-testid="my-orders-page">
      <h1 className="font-heading text-3xl font-extrabold tracking-tight">My Orders</h1>
      <p className="mt-1 text-slate-500">Hi {me?.name.split(" ")[0]}, here's everything you've ordered.</p>
      {justPlaced && (
        <div role="status" data-testid="order-placed-banner" className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">
          Your order request was saved with your customer profile. We’ll contact you to confirm price and availability.
        </div>
      )}

      {isLoading && <div className="mt-6 space-y-4">{[0, 1].map((i) => <div key={i} className="h-40 animate-pulse rounded-3xl bg-slate-100" />)}</div>}
      {isError && <div role="alert" className="mt-6 rounded-3xl bg-white p-8 text-center text-slate-500">We couldn't load your orders right now. <button type="button" onClick={() => void refetch()} className="ml-1 font-bold text-brand underline">Try again</button></div>}

      {orders && orders.length === 0 && (
        <div className="mt-8 flex flex-col items-center rounded-3xl border border-dashed border-rose-200 bg-white py-16 text-center" data-testid="orders-empty">
          <PackageOpen className="size-12 text-rose-300" />
          <h2 className="mt-4 font-heading text-xl font-bold">No orders yet</h2>
          <Link to="/products" className="mt-4 rounded-full bg-brand px-6 py-2.5 font-bold text-white">Start shopping</Link>
        </div>
      )}

      <ul className="mt-6 space-y-4">
        {orders?.map((o, i) => (
          <motion.li
            key={o.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm"
            data-testid={`order-card-${o.order_number}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-heading text-lg font-extrabold">#{o.order_number}</div>
                <div className="text-xs text-slate-500">
                  {new Date(o.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })} · {o.items.reduce((s, x) => s + x.quantity, 0)} items · {inr(o.total)}
                </div>
              </div>
              <span className={cn("rounded-full px-3 py-1 text-xs font-bold", STATUS_BADGE[o.status])} data-testid={`order-status-${o.order_number}`}>{STATUS_LABEL[o.status]}</span>
            </div>
            <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto">
              {o.items.map((it) => (
                <img key={it.product_id} src={it.image} alt={it.name} title={it.name} className="size-16 shrink-0 rounded-2xl object-cover" />
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button variant="outline" size="sm" className="h-9 rounded-full" data-testid={`order-reorder-${o.order_number}`} onClick={() => reorder(o)}>
                <RefreshCcw className="size-4" /> Reorder
              </Button>
              {o.status === "pending_confirmation" && (
                <Button variant="ghost" size="sm" className="h-9 rounded-full text-slate-500" data-testid={`order-cancel-${o.order_number}`} disabled={cancel.isPending} onClick={() => cancel.mutate(o.order_number)}>
                  <XCircle className="size-4" /> Cancel
                </Button>
              )}
            </div>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}
