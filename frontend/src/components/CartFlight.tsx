import { motion } from "motion/react";
import { useCart } from "@/lib/cart";

export function CartFlight() {
  const { flight, finishFlight } = useCart();
  if (!flight) return null;

  return (
    <motion.div
      key={flight.id}
      aria-hidden="true"
      data-testid="cart-flight"
      className="pointer-events-none fixed left-0 top-0 z-[100] size-14 rounded-2xl border-2 border-white bg-white p-1 shadow-xl shadow-rose-300/50"
      style={{ left: flight.x, top: flight.y }}
      initial={{ x: 0, y: 0, scale: 1, rotate: 0, opacity: 1 }}
      animate={{
        x: [0, flight.dx * 0.5, flight.dx],
        y: [0, flight.dy - 76, flight.dy],
        scale: [1, 1.12, 0.3],
        rotate: [0, -12, 10],
        opacity: [1, 1, 0.2],
      }}
      transition={{ duration: 0.85, ease: "easeInOut", times: [0, 0.58, 1] }}
      onAnimationComplete={() => finishFlight(flight.id)}
    >
      <img src={flight.image} alt="" className="size-full rounded-xl object-cover" />
      <motion.span
        className="absolute -right-3 -top-4 text-2xl drop-shadow-sm"
        animate={{ y: [0, -4, 0], rotate: [0, 10, -5, 0] }}
        transition={{ duration: 0.7, ease: "easeInOut" }}
      >
        🐻
      </motion.span>
      <span className="absolute -left-2 -top-2 text-sm">✨</span>
    </motion.div>
  );
}
