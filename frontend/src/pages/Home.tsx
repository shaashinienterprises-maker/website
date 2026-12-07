import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowRight, Headphones, MessageCircle, ShieldCheck, Star, Truck } from "lucide-react";
import { apiGet } from "@/lib/api";
import { CATEGORY_VISUALS, HOME_CATEGORIES, SECTIONS } from "@/lib/catalog";
import type { CatalogMeta, ProductList, Section } from "@/lib/types";
import { HeroCarousel } from "@/components/HeroCarousel";
import { ProductCard, ProductSkeleton } from "@/components/ProductCard";
import { Reveal, SectionTitle } from "@/components/Reveal";
import { cn } from "@/lib/utils";
import { STORE_PHONE_DISPLAY, STORE_WHATSAPP_URL } from "@/lib/storeDetails";

const img = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1000&q=75`;

function CategoryRow() {
  return (
    <section className="mx-auto mt-10 max-w-7xl px-4 lg:px-6" data-testid="category-row">
      <div className="no-scrollbar -mx-4 flex gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-4 sm:px-0 lg:grid-cols-8">
        {HOME_CATEGORIES.map((c, i) => {
          const v = CATEGORY_VISUALS[c.key];
          return (
            <motion.div
              key={c.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="shrink-0"
            >
              <Link to={c.to} data-testid={`home-category-${c.key}`} className="group flex w-20 flex-col items-center gap-2 text-center sm:w-auto">
                <motion.span
                  whileHover={{ scale: 1.1, rotate: -4 }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 400, damping: 12 }}
                  className={cn("flex size-[72px] items-center justify-center rounded-[1.4rem] shadow-sm ring-4 ring-white", v.bg)}
                >
                  <v.icon className="size-8 transition-transform duration-300 group-hover:rotate-[-8deg] group-hover:scale-110 motion-reduce:transform-none" strokeWidth={1.8} />
                </motion.span>
                <span className="text-xs font-semibold leading-tight text-slate-700 group-hover:text-brand sm:text-sm">{c.label}</span>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}

const TRUST = [
  { icon: Truck, title: "Fast Delivery", desc: "Same-day dispatch across the city", tint: "from-[#FFE4EA] to-[#FFF3DB]", iconTint: "bg-[#FFD0DE] text-[#CB3767]" },
  { icon: ShieldCheck, title: "Safe & Secure", desc: "Cash on Delivery & UPI", tint: "from-[#DFF3FF] to-[#EEFAFF]", iconTint: "bg-[#C8EAFF] text-[#2276B8]" },
  { icon: Headphones, title: "24/7 Support", desc: "Instant help, any time", tint: "from-[#E4F8E9] to-[#F2FFEB]", iconTint: "bg-[#CDF1D4] text-[#29844C]" },
  { icon: MessageCircle, title: "Order on WhatsApp", desc: STORE_PHONE_DISPLAY, href: STORE_WHATSAPP_URL, tint: "from-[#F0E7FF] to-[#FFF0FA]", iconTint: "bg-[#E1D2FF] text-[#7044B5]" },
];

function TrustStrip() {
  return (
    <section className="mx-auto mt-10 max-w-7xl px-4 lg:px-6">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4" data-testid="trust-strip">
        {TRUST.map((t) => (
          <motion.div
            key={t.title}
            whileHover={{ y: -4, scale: 1.015 }}
            transition={{ type: "spring", stiffness: 320, damping: 22 }}
            className={cn("flex items-center gap-3 rounded-2xl bg-gradient-to-br p-4 shadow-sm ring-1 ring-white/80 sm:gap-4 sm:p-5", t.tint)}
          >
            <motion.span
              whileHover={{ rotate: -10, scale: 1.12 }}
              className={cn("flex size-10 shrink-0 items-center justify-center rounded-2xl sm:size-12", t.iconTint)}
            >
              <t.icon className="size-5 sm:size-6" />
            </motion.span>
            <div>
              <div className="font-heading text-sm font-extrabold text-ink sm:text-base">{t.title}</div>
              {t.href ? (
                <a href={t.href} target="_blank" rel="noreferrer" className="mt-0.5 inline-block text-xs leading-relaxed text-slate-600 underline-offset-2 hover:text-emerald-700 hover:underline">
                  {t.desc}
                </a>
              ) : (
                <div className="mt-0.5 text-xs leading-relaxed text-slate-600">{t.desc}</div>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function BestSellers() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["products", { tag: "bestseller" }],
    queryFn: () => apiGet<ProductList>("/products?tag=bestseller&sort=popular&limit=10"),
  });
  return (
    <section className="mx-auto mt-16 max-w-7xl px-4 lg:px-6" data-testid="best-sellers-section">
      <SectionTitle
        emoji="🔥"
        title="Best Sellers"
        sub="What everyone's adding to their cart this week"
        action={
          <Link to="/products?tag=bestseller" data-testid="best-sellers-view-all" className="inline-flex items-center gap-1 text-sm font-bold text-brand hover:underline">
            View all <ArrowRight className="size-4" />
          </Link>
        }
      />
      <div className="no-scrollbar -mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-4">
        {isLoading &&
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="w-[200px] shrink-0 sm:w-[230px]"><ProductSkeleton /></div>
          ))}
        {isError && <p className="text-sm text-slate-500">Products will appear here once the store is online.</p>}
        {data?.items.map((p, i) => (
          <div key={p.id} className="w-[200px] shrink-0 snap-start sm:w-[230px]">
            <ProductCard product={p} index={i} />
          </div>
        ))}
      </div>
    </section>
  );
}

function PromoBanners() {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y1 = useTransform(scrollYProgress, [0, 1], [-40, 40]);
  const y2 = useTransform(scrollYProgress, [0, 1], [40, -40]);
  const banners = [
    { title: "Back to School Essentials", sub: "Everything young learners need for a bright new year", cta: "Shop now", to: "/products?section=stationery", image: img("1765516833058-c322c800fee1"), bg: "bg-[#DBEAFE]", ink: "text-[#1E3A8A]", y: y1 },
    { title: "Creative Craft Items for Little Artists", sub: "Paints, pastels & craft boxes", cta: "Explore all", to: "/products?category=art-craft", image: img("1632494057327-c492dccde461"), bg: "bg-[#FCE7F3]", ink: "text-[#831843]", y: y2 },
  ];
  return (
    <section ref={ref} className="mx-auto mt-14 grid max-w-7xl gap-5 px-4 md:grid-cols-2 lg:px-6">
      {banners.map((b, i) => (
        <Reveal key={b.title} delay={i * 0.1}>
          <Link to={b.to} data-testid={`promo-banner-${i}`} className={cn("group relative flex h-56 overflow-hidden rounded-[2rem] sm:h-64", b.bg)}>
            <div className="relative z-10 flex w-3/5 flex-col justify-center p-6 sm:p-8">
              <h3 className={cn("font-heading text-xl font-extrabold leading-tight sm:text-2xl", b.ink)}>{b.title}</h3>
              <p className="mt-2 text-sm text-slate-600">{b.sub}</p>
              <span className="mt-4 inline-flex w-fit items-center gap-1 rounded-full bg-brand px-5 py-2 text-sm font-bold text-white transition-transform group-hover:translate-x-1">
                {b.cta} <ArrowRight className="size-4" />
              </span>
            </div>
            <motion.div style={{ y: reduceMotion ? 0 : b.y }} className="absolute -right-6 top-[-15%] h-[130%] w-1/2">
              <img src={b.image} alt="" className="size-full rotate-3 rounded-3xl object-cover shadow-xl transition-transform duration-500 group-hover:scale-105" />
            </motion.div>
          </Link>
        </Reveal>
      ))}
    </section>
  );
}

function SectionShowcase({ section, meta }: { section: Section; meta?: CatalogMeta }) {
  const [cat, setCat] = useState<string>("all");
  const info = SECTIONS[section];
  const cats = meta?.categories.filter((c) => c.section === section) ?? [];
  const { data, isLoading } = useQuery({
    queryKey: ["products", { section, cat }],
    queryFn: () => apiGet<ProductList>(`/products?section=${section}${cat !== "all" ? `&category=${cat}` : ""}&limit=8`),
  });
  return (
    <section className="mx-auto mt-16 max-w-7xl px-4 lg:px-6" data-testid={`section-${section}`}>
      <Reveal>
        <div className={cn("relative overflow-hidden rounded-[2.2rem] p-5 sm:p-8", info.tint)}>
          <span className="pointer-events-none absolute -right-6 -top-6 select-none text-[120px] opacity-20 motion-safe:animate-float-slow">{info.emoji}</span>
          <SectionTitle
            emoji={info.emoji}
            title={info.name}
            sub={info.blurb}
            action={
              <Link to={`/products?section=${section}`} data-testid={`section-${section}-view-all`} className="inline-flex items-center gap-1 rounded-full bg-white px-4 py-2 text-sm font-bold text-brand shadow-sm transition-transform hover:-translate-y-0.5">
                Shop all <ArrowRight className="size-4" />
              </Link>
            }
          />
          <div className="no-scrollbar -mx-1 mb-6 flex gap-2 overflow-x-auto px-1">
            {[{ id: "all", name: "All" }, ...cats].map((c) => (
              <button
                key={c.id}
                type="button"
                data-testid={`section-${section}-tab-${c.id}`}
                onClick={() => setCat(c.id)}
                className={cn(
                  "relative shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors",
                  cat === c.id ? "text-white" : "bg-white/70 text-slate-700 hover:bg-white",
                )}
              >
                {cat === c.id && <motion.span layoutId={`tab-${section}`} className="absolute inset-0 rounded-full bg-brand" transition={{ type: "spring", stiffness: 400, damping: 30 }} />}
                <span className="relative">{c.name}</span>
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
            {isLoading && Array.from({ length: 4 }).map((_, i) => <ProductSkeleton key={i} />)}
            {data?.items.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
        </div>
      </Reveal>
    </section>
  );
}

function ParallaxBand() {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const bgY = useTransform(scrollYProgress, [0, 1], ["-20%", "20%"]);
  const floatA = useTransform(scrollYProgress, [0, 1], [80, -120]);
  const floatB = useTransform(scrollYProgress, [0, 1], [-60, 100]);
  return (
    <section ref={ref} className="relative mx-auto mt-16 max-w-7xl px-4 lg:px-6" data-testid="parallax-band">
      <div className="relative h-[340px] overflow-hidden rounded-[2.2rem] sm:h-[380px]">
        <motion.img style={{ y: reduceMotion ? 0 : bgY }} src={img("1621939514649-280e2ee25f60")} alt="" className="absolute inset-0 h-[140%] w-full -translate-y-[15%] object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#78350F]/90 via-[#B45309]/70 to-transparent" />
        <motion.span style={{ y: floatA }} className="absolute right-[12%] top-10 select-none text-6xl drop-shadow-xl">🍫</motion.span>
        <motion.span style={{ y: floatB }} className="absolute right-[30%] bottom-6 select-none text-5xl drop-shadow-xl">🍪</motion.span>
        <motion.span style={{ y: floatA }} className="absolute right-[4%] bottom-16 select-none text-5xl drop-shadow-xl">🥤</motion.span>
        <div className="relative z-10 flex h-full max-w-lg flex-col justify-center p-8 text-white sm:p-12">
          <span className="font-accent text-sm font-bold uppercase tracking-[0.25em] text-amber-200">Snack attack</span>
          <h2 className="mt-3 font-heading text-3xl font-extrabold leading-tight sm:text-4xl">Chocolates, chips & cookies — ₹50 off over ₹299</h2>
          <p className="mt-3 text-amber-50/90">Find a new favorite snack for your next adventure.</p>
          <Link to="/products?section=snacks" data-testid="parallax-shop-snacks" className="mt-6 inline-flex w-fit items-center gap-2 rounded-full bg-mango px-6 py-3 font-bold text-ink transition-transform hover:-translate-y-0.5">
            Grab snacks <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

const REVIEWS = [
  { name: "Ananya, Mysuru", text: "Got my son's whole school kit in one order — and the Lay's for his tiffin too! Delivered the same evening.", rating: 5 },
  { name: "Rahul, Bengaluru", text: "The teddy was so soft and the gift packing was lovely. Tracking each step was super handy.", rating: 5 },
  { name: "Meera, Chennai", text: "Best place for craft supplies and chocolates. COD makes it so easy.", rating: 4 },
];

function Reviews() {
  return (
    <section className="mx-auto mt-16 max-w-7xl px-4 lg:px-6" data-testid="reviews-section">
      <SectionTitle emoji="💖" title="Happy Families" sub="Small needs, big happiness — straight from our customers" />
      <div className="grid gap-4 md:grid-cols-3">
        {REVIEWS.map((r, i) => (
          <Reveal key={r.name} delay={i * 0.1}>
            <div className={cn("h-full rounded-3xl border border-rose-100 bg-white p-6 shadow-sm", i === 1 && "md:-translate-y-4")}>
              <div className="flex gap-0.5 text-mango">
                {Array.from({ length: r.rating }).map((_, k) => <Star key={k} className="size-4 fill-current" />)}
              </div>
              <p className="mt-3 text-slate-700">“{r.text}”</p>
              <div className="mt-4 font-heading text-sm font-bold text-ink">{r.name}</div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export default function Home() {
  const pageRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: pageRef, offset: ["start start", "end end"] });
  const leftParallax = useTransform(scrollYProgress, [0, 1], [0, -180]);
  const rightParallax = useTransform(scrollYProgress, [0, 1], [0, 230]);
  const { data: meta } = useQuery({ queryKey: ["catalog-meta"], queryFn: () => apiGet<CatalogMeta>("/products/meta") });
  return (
    <div ref={pageRef} className="relative isolate overflow-clip" data-testid="home-page">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <motion.div style={{ y: reduceMotion ? 0 : leftParallax }} className="absolute -left-24 top-[12%] size-72 rounded-full bg-[#FFD4E5]/55 blur-3xl" />
        <motion.div style={{ y: reduceMotion ? 0 : rightParallax }} className="absolute -right-28 top-[38%] size-80 rounded-full bg-[#CDEEFF]/60 blur-3xl" />
        <motion.div style={{ y: reduceMotion ? 0 : leftParallax }} className="absolute -left-28 top-[68%] size-80 rounded-full bg-[#FFF0BC]/60 blur-3xl" />
        <motion.span style={{ y: reduceMotion ? 0 : rightParallax }} className="absolute right-[7%] top-[22%] text-4xl opacity-30 motion-safe:animate-float">⭐</motion.span>
        <motion.span style={{ y: reduceMotion ? 0 : leftParallax }} className="absolute left-[5%] top-[54%] text-4xl opacity-30 motion-safe:animate-float-slow">✏️</motion.span>
        <motion.span style={{ y: reduceMotion ? 0 : rightParallax }} className="absolute right-[6%] top-[77%] text-4xl opacity-30 motion-safe:animate-float">🌈</motion.span>
      </div>
      <div className="relative z-10">
        <HeroCarousel />
        <CategoryRow />
        <TrustStrip />
        <BestSellers />
        <PromoBanners />
        <SectionShowcase section="stationery" meta={meta} />
        <SectionShowcase section="toys" meta={meta} />
        <ParallaxBand />
        <SectionShowcase section="snacks" meta={meta} />
        <Reviews />
      </div>
    </div>
  );
}
