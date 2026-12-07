import { useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { motion } from "motion/react";
import { ClipboardList, Gift, Home as HomeIcon, MapPin, Menu, MessageCircle, Pencil, Phone, Search, ShoppingBag, X } from "lucide-react";
import { Logo } from "@/components/Logo";
import { useMe } from "@/lib/auth";
import { useCart } from "@/lib/cart";
import { endSession } from "@/lib/session";
import { cn } from "@/lib/utils";
import { STORE_ADDRESS, STORE_MAPS_URL, STORE_PHONE_DISPLAY, STORE_PHONE_TEL, STORE_WHATSAPP_URL } from "@/lib/storeDetails";
import { Button } from "@/components/ui/button";

const links = [
  { to: "/", label: "Home", icon: HomeIcon },
  { to: "/products", label: "Products", icon: Pencil },
  { to: "/cart", label: "My Cart", icon: ShoppingBag },
  { to: "/offers", label: "Offers", icon: Gift },
  { to: "/orders", label: "My orders", icon: ClipboardList },
];

export default function StoreLayout() {
  const { count } = useCart();
  const { data: user, isLoading } = useMe();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <div className="min-h-screen bg-cream text-ink">
      <div className="relative isolate overflow-hidden bg-gradient-to-r from-[#DE3F74] via-[#D54D94] to-[#7761C9] px-4 py-2 text-center text-xs font-bold tracking-wide text-white shadow-sm sm:text-sm">
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute -left-2 top-0 text-lg opacity-75"
          animate={{ x: [0, 24, 0], rotate: [0, 12, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        >✏️</motion.span>
        <span className="relative">🌈 Little finds, big smiles <span className="mx-1 text-white/60">·</span> Free delivery over ₹499 <span className="ml-1">✨</span></span>
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute -right-2 top-0 text-lg opacity-75"
          animate={{ x: [0, -24, 0], rotate: [0, -12, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        >🎈</motion.span>
      </div>
      <header className="sticky top-0 z-30 border-b border-sky-100 bg-[linear-gradient(100deg,rgba(255,255,255,0.97),rgba(255,247,237,0.96),rgba(255,242,249,0.97))] shadow-[0_5px_22px_-17px_rgba(74,76,145,0.6)] backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 lg:gap-4 lg:px-6">
          <Logo />
          <nav className="hidden items-center gap-1 xl:gap-2 lg:flex" aria-label="Main navigation">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === "/"}
                className={({ isActive }) => cn(
                  "relative inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-bold text-slate-700 transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/80 hover:text-[#CA3269] after:absolute after:bottom-1 after:left-3 after:right-3 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-gradient-to-r after:from-[#F472B6] after:to-[#FBBF24] after:transition-transform motion-reduce:transform-none",
                  isActive && "bg-white/80 text-[#CA3269] shadow-sm after:scale-x-100",
                )}
              >
                {link.icon && <link.icon className="size-4 text-[#DA5784]" />}
                {link.label}
                {link.to === "/cart" && count > 0 && <span className="rounded-full bg-rose-100 px-1.5 text-xs text-brand">{count}</span>}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-2 sm:gap-3">
            <a
              href={STORE_WHATSAPP_URL}
              target="_blank"
              rel="noreferrer"
              aria-label="Chat with us on WhatsApp"
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-2 text-sm font-bold text-emerald-700 shadow-sm transition hover:-translate-y-0.5 hover:bg-emerald-100 sm:px-3"
            >
              <MessageCircle className="size-5" />
              <span className="hidden sm:inline">WhatsApp</span>
            </a>
            <Link to="/products" aria-label="Search products" className="hidden rounded-full bg-white/70 p-2 text-slate-600 shadow-sm transition hover:-translate-y-0.5 hover:bg-sky-100 hover:text-sky-700 sm:inline-flex motion-reduce:transform-none">
              <Search className="size-5" />
            </Link>
            {!isLoading && (user ? (
              <div className="hidden items-center gap-3 sm:flex">
                <span className="max-w-32 truncate text-sm font-semibold">Hi, {user.name.split(" ")[0]}</span>
                <button type="button" onClick={() => void endSession("/")} className="text-sm font-semibold text-slate-500 hover:text-brand">Sign out</button>
              </div>
            ) : (
              <Link to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`} className="hidden text-sm font-semibold hover:text-brand sm:inline">
                Sign in
              </Link>
            ))}
            <Link to="/cart" data-cart-target aria-label={`Cart, ${count} items`} className="relative rounded-full bg-gradient-to-br from-[#FFE0E9] to-[#FFF0C5] p-2 text-[#C92D62] shadow-sm transition hover:-translate-y-0.5 hover:shadow-md motion-reduce:transform-none">
              <motion.span
                key={count}
                animate={count > 0 ? { rotate: [0, -12, 10, 0], scale: [1, 1.18, 1] } : { rotate: 0, scale: 1 }}
                transition={{ duration: 0.4 }}
                className="flex"
              >
                <ShoppingBag className="size-5" />
              </motion.span>
              {count > 0 && <motion.span key={`count-${count}`} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 20 }} className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-brand text-[11px] font-bold text-white">{count}</motion.span>}
            </Link>
            <Button type="button" variant="ghost" size="icon" className="lg:hidden" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
              {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </Button>
          </div>
        </div>
        <nav className="no-scrollbar flex gap-2 overflow-x-auto border-t border-white/80 bg-gradient-to-r from-[#FFF3F4] via-[#FFF9E8] to-[#F1F8FF] px-4 py-2 lg:hidden" aria-label="Main navigation">
          {links.slice(0, 3).map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === "/"}
              className={({ isActive }) => cn("inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-bold transition-all hover:-translate-y-0.5 motion-reduce:transform-none", isActive ? "bg-gradient-to-r from-[#FFE0EB] to-[#FFF0C8] text-[#C52F62] shadow-sm" : "text-slate-600 hover:bg-white/80")}
            >
              {link.icon && <link.icon className="size-4 text-[#DA5784]" />}
              {link.label}
              {link.to === "/cart" && count > 0 && <span className="rounded-full bg-white px-1.5 text-xs text-brand">{count}</span>}
            </NavLink>
          ))}
        </nav>
        {menuOpen && (
          <nav className="border-t border-rose-100 bg-gradient-to-br from-white via-[#FFF9EF] to-[#FFF1F6] px-4 py-3 lg:hidden" aria-label="Mobile navigation">
            <div className="mx-auto flex max-w-7xl flex-col gap-1">
              {links.map((link) => (
                <NavLink key={link.to} to={link.to} end={link.to === "/"} onClick={closeMenu} className={({ isActive }) => cn("flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold hover:bg-rose-50", isActive && "bg-rose-50 text-brand")}>
                  {link.icon && <link.icon className="size-4" />}
                  {link.label}
                  {link.to === "/cart" && count > 0 && <span className="ml-auto rounded-full bg-rose-100 px-2 text-xs text-brand">{count}</span>}
                </NavLink>
              ))}
              {user ? (
                <button type="button" onClick={() => { closeMenu(); void endSession("/"); }} className="rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-slate-600 hover:bg-rose-50">Sign out</button>
              ) : (
                <Link to="/login" onClick={closeMenu} className="rounded-xl px-3 py-2.5 text-sm font-semibold hover:bg-rose-50">Sign in</Link>
              )}
            </div>
          </nav>
        )}
      </header>
      <main className="min-h-[65vh]"><Outlet /></main>
      <footer className="mt-16 bg-[#042F2E] px-4 py-10 text-white lg:px-6">
        <div className="mx-auto grid max-w-7xl gap-8 sm:grid-cols-2 lg:grid-cols-[1fr_auto_auto] lg:items-start">
          <div>
            <Logo inverse />
            <p className="mt-2 text-sm text-teal-100">Small needs, big happiness.</p>
          </div>
          <section aria-labelledby="shop-details-heading" className="text-sm text-teal-50">
            <h2 id="shop-details-heading" className="mb-3 font-heading font-bold text-white">Shop details</h2>
            <a href={STORE_MAPS_URL} target="_blank" rel="noreferrer" className="flex max-w-sm items-start gap-2 leading-relaxed hover:text-white">
              <MapPin className="mt-0.5 size-4 shrink-0 text-emerald-300" />
              <span>{STORE_ADDRESS}</span>
            </a>
            <a href={`tel:${STORE_PHONE_TEL}`} className="mt-3 inline-flex items-center gap-2 hover:text-white">
              <Phone className="size-4 text-emerald-300" />
              <span>{STORE_PHONE_DISPLAY}</span>
            </a>
            <a href={STORE_WHATSAPP_URL} target="_blank" rel="noreferrer" className="mt-3 flex items-center gap-2 font-semibold text-emerald-200 hover:text-white">
              <MessageCircle className="size-4" />
              <span>Chat with us on WhatsApp</span>
            </a>
          </section>
          <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-teal-50">
            <Link to="/products" className="hover:text-white">Shop</Link>
            <Link to="/offers" className="hover:text-white">Offers</Link>
            <Link to="/orders" className="hover:text-white">My orders</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
