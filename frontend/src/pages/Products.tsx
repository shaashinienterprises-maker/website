import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import { Search, SlidersHorizontal, Star, X, PackageSearch } from "lucide-react";
import { apiGet } from "@/lib/api";
import { SECTIONS, inr } from "@/lib/catalog";
import type { CatalogMeta, ProductList, Section } from "@/lib/types";
import { ProductCard, ProductSkeleton } from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const SORT_LABELS: Record<string, string> = {
  popular: "Popularity",
  rating: "Top rated",
  price_asc: "Price: Low to High",
  price_desc: "Price: High to Low",
  newest: "Newest",
  discount: "Biggest discount",
};

const PRICE_PRESETS = [
  { label: "Under ₹100", min: "", max: "100" },
  { label: "₹100 – ₹300", min: "100", max: "300" },
  { label: "₹300 – ₹600", min: "300", max: "600" },
  { label: "Above ₹600", min: "600", max: "" },
];

const SECTION_KEYS = Object.keys(SECTIONS) as Section[];

function useFilters() {
  const [params, setParams] = useSearchParams();
  const get = (k: string) => params.get(k) ?? "";
  const list = (k: string) => (params.get(k) ? params.get(k)!.split(",") : []);
  const update = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    if (Object.keys(patch).some((key) => key !== "skip")) next.delete("skip");
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    setParams(next, { replace: true });
  };
  const toggle = (k: string, v: string) => {
    const cur = list(k);
    update({ [k]: (cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v]).join(",") || null });
  };
  return { params, get, list, update, toggle, reset: () => setParams(new URLSearchParams(), { replace: true }) };
}

function FilterPanel({ meta, f }: { meta?: CatalogMeta; f: ReturnType<typeof useFilters> }) {
  const sectionValue = f.get("section");
  const section = SECTION_KEYS.includes(sectionValue as Section) ? sectionValue as Section : "";
  const cats = meta?.categories.filter((c) => !section || c.section === section) ?? [];
  const brands = meta?.brands.filter((b) => !section || b.section === section) ?? [];
  const uniqueBrands = [...new Set(brands.map((b) => b.name))];
  const [min, setMin] = useState(f.get("min_price"));
  const [max, setMax] = useState(f.get("max_price"));

  return (
    <div className="space-y-7" data-testid="filter-panel">
      <div>
        <h4 className="mb-3 font-heading text-sm font-bold uppercase tracking-wider text-slate-500">Section</h4>
        <div className="flex flex-wrap gap-2">
          {[{ id: "", name: "All" }, ...SECTION_KEYS.map((s) => ({ id: s, name: SECTIONS[s].name }))].map((s) => (
            <button
              key={s.id || "all"}
              type="button"
              data-testid={`filter-section-${s.id || "all"}`}
              onClick={() => f.update({ section: s.id || null, category: null, brand: null })}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors",
                section === s.id ? "bg-brand text-white" : "bg-rose-50 text-slate-700 hover:bg-rose-100",
              )}
            >
              {s.name}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h4 className="mb-3 font-heading text-sm font-bold uppercase tracking-wider text-slate-500">Category</h4>
        <div className="space-y-2.5">
          {cats.map((c) => (
            <label key={c.id} className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700">
              <Checkbox
                data-testid={`filter-category-${c.id}`}
                checked={f.list("category").includes(c.id)}
                onCheckedChange={() => f.toggle("category", c.id)}
              />
              {c.name}
            </label>
          ))}
        </div>
      </div>

      <div>
        <h4 className="mb-3 font-heading text-sm font-bold uppercase tracking-wider text-slate-500">Price</h4>
        <div className="flex flex-wrap gap-2">
          {PRICE_PRESETS.map((p) => {
            const active = f.get("min_price") === p.min && f.get("max_price") === p.max;
            return (
              <button
                key={p.label}
                type="button"
                data-testid={`filter-price-${p.label.replace(/[^0-9a-z]+/gi, "-").toLowerCase()}`}
                onClick={() => {
                  setMin(active ? "" : p.min);
                  setMax(active ? "" : p.max);
                  f.update({ min_price: active ? null : p.min || null, max_price: active ? null : p.max || null });
                }}
                className={cn("rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors", active ? "border-brand bg-rose-50 text-brand" : "border-slate-200 text-slate-600 hover:border-rose-200")}
              >
                {p.label}
              </button>
            );
          })}
        </div>
        <form
          className="mt-3 flex items-center gap-2"
          onSubmit={(e) => { e.preventDefault(); f.update({ min_price: min || null, max_price: max || null }); }}
        >
          <Input data-testid="filter-min-price" type="number" min={0} placeholder="Min ₹" value={min} onChange={(e) => setMin(e.target.value)} className="h-9" />
          <span className="text-slate-400">–</span>
          <Input data-testid="filter-max-price" type="number" min={0} placeholder={`Max ₹${meta?.max_price ?? ""}`} value={max} onChange={(e) => setMax(e.target.value)} className="h-9" />
          <Button data-testid="filter-price-apply" type="submit" size="sm" variant="outline">Go</Button>
        </form>
      </div>

      <div>
        <h4 className="mb-3 font-heading text-sm font-bold uppercase tracking-wider text-slate-500">Customer rating</h4>
        <div className="flex gap-2">
          {["4.5", "4"].map((r) => (
            <button
              key={r}
              type="button"
              data-testid={`filter-rating-${r}`}
              onClick={() => f.update({ min_rating: f.get("min_rating") === r ? null : r })}
              className={cn("inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors", f.get("min_rating") === r ? "border-emerald-600 bg-emerald-50 text-emerald-700" : "border-slate-200 text-slate-600")}
            >
              {r} <Star className="size-3 fill-current" /> & up
            </button>
          ))}
        </div>
      </div>

      <div>
        <h4 className="mb-3 font-heading text-sm font-bold uppercase tracking-wider text-slate-500">Brand</h4>
        <div className="grid max-h-56 grid-cols-1 gap-2.5 overflow-y-auto pr-1">
          {uniqueBrands.map((b) => (
            <label key={b} className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700">
              <Checkbox data-testid={`filter-brand-${b.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`} checked={f.list("brand").includes(b)} onCheckedChange={() => f.toggle("brand", b)} />
              {b}
            </label>
          ))}
        </div>
      </div>

      <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-slate-700">
        <Checkbox data-testid="filter-in-stock" checked={f.get("in_stock") === "true"} onCheckedChange={(c) => f.update({ in_stock: c ? "true" : null })} />
        In-stock only
      </label>
    </div>
  );
}

export default function Products() {
  const f = useFilters();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const { data: meta } = useQuery({ queryKey: ["catalog-meta"], queryFn: () => apiGet<CatalogMeta>("/products/meta") });
  const qs = f.params.toString();
  const skip = Math.max(0, Number.parseInt(f.get("skip"), 10) || 0);
  const pageSize = 200;
  const { data, isLoading, isError, isFetching } = useQuery({
    queryKey: ["products", qs],
    queryFn: () => apiGet<ProductList>(`/products?limit=${pageSize}&${qs}`),
    placeholderData: keepPreviousData,
  });

  const sectionValue = f.get("section");
  const section = SECTION_KEYS.includes(sectionValue as Section) ? sectionValue as Section : "";
  const heading = f.get("q")
    ? `Results for “${f.get("q")}”`
    : section
      ? SECTIONS[section].name
      : f.get("tag") === "bestseller"
        ? "Best Sellers"
        : f.get("tag") === "combo"
          ? "Combos & Gift Packs"
          : "All Products";

  const chips = useMemo(() => {
    const out: { label: string; clear: () => void }[] = [];
    const catName = (id: string) => meta?.categories.find((c) => c.id === id)?.name ?? id;
    f.list("category").forEach((c) => out.push({ label: catName(c), clear: () => f.toggle("category", c) }));
    f.list("brand").forEach((b) => out.push({ label: b, clear: () => f.toggle("brand", b) }));
    if (f.get("min_price") || f.get("max_price"))
      out.push({
        label: `${f.get("min_price") ? inr(+f.get("min_price")) : "₹0"} – ${f.get("max_price") ? inr(+f.get("max_price")) : "any"}`,
        clear: () => f.update({ min_price: null, max_price: null }),
      });
    if (f.get("min_rating")) out.push({ label: `${f.get("min_rating")}★ & up`, clear: () => f.update({ min_rating: null }) });
    if (f.get("in_stock")) out.push({ label: "In stock", clear: () => f.update({ in_stock: null }) });
    if (f.get("q")) out.push({ label: `“${f.get("q")}”`, clear: () => f.update({ q: null }) });
    if (f.get("tag")) out.push({ label: f.get("tag"), clear: () => f.update({ tag: null }) });
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qs, meta]);

  const tint = section ? SECTIONS[section].tint : "bg-gradient-to-r from-rose-50 via-amber-50 to-pink-50";

  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 lg:px-6" data-testid="products-page">
      <div className={cn("relative mt-6 overflow-hidden rounded-[2rem] px-6 py-8 sm:px-10", tint)}>
        <span className="pointer-events-none absolute right-6 top-2 select-none text-7xl opacity-30 motion-safe:animate-float">{section ? SECTIONS[section].emoji : "🛍️"}</span>
        <h1 className="font-heading text-3xl font-extrabold tracking-tight text-ink sm:text-4xl" data-testid="products-heading">{heading}</h1>
        <p className="mt-1 text-slate-600">{section ? SECTIONS[section].blurb : "Stationery, toys and snacks — filter to find exactly what you need."}</p>
        <div className="relative mt-5 max-w-lg">
          <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <Input
            aria-label="Search products"
            data-testid="products-search"
            value={f.get("q")}
            onChange={(event) => f.update({ q: event.target.value || null })}
            placeholder="Search products, brands and categories"
            className="h-11 rounded-full border-white/80 bg-white/95 pl-10"
          />
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[260px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-36 rounded-3xl border border-rose-100 bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
              <span className="font-heading font-extrabold">Filters</span>
              <button type="button" data-testid="filters-clear-all" onClick={f.reset} className="text-xs font-bold text-brand hover:underline">Clear all</button>
            </div>
            <FilterPanel key={qs} meta={meta} f={f} />
          </div>
        </aside>

        <div>
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <Button
              type="button"
              variant="outline"
              className="rounded-full lg:hidden"
              data-testid="mobile-filters-trigger"
              aria-expanded={mobileFiltersOpen}
              onClick={() => setMobileFiltersOpen((open) => !open)}
            >
              <SlidersHorizontal className="size-4" /> {mobileFiltersOpen ? "Hide filters" : "Filters"}
            </Button>
            <span className="text-sm text-slate-500" data-testid="products-count">
              {data ? `${data.total} products` : isError ? "Catalog unavailable" : "Loading…"}
              {isFetching && data && <span className="ml-2 inline-block size-2 animate-pulse rounded-full bg-brand" />}
            </span>
            <div className="ml-auto w-52">
              <label className="sr-only" htmlFor="products-sort">Sort products</label>
              <select
                id="products-sort"
                data-testid="sort-select"
                value={f.get("sort") || "popular"}
                onChange={(event) => f.update({ sort: event.target.value === "popular" ? null : event.target.value })}
                className="h-10 w-full rounded-full border border-slate-200 bg-white px-4 text-sm font-semibold text-ink outline-none focus:border-brand focus:ring-2 focus:ring-rose-100"
              >
                {Object.entries(SORT_LABELS).map(([key, label]) => <option key={key} value={key}>{`Sort: ${label}`}</option>)}
              </select>
            </div>
          </div>

          {mobileFiltersOpen && (
            <div className="mb-5 rounded-3xl border border-rose-100 bg-white p-5 lg:hidden">
              <div className="mb-4 flex items-center justify-between">
                <span className="font-heading font-extrabold">Filters</span>
                <button type="button" onClick={f.reset} className="text-xs font-bold text-brand hover:underline">Clear all</button>
              </div>
              <FilterPanel key={qs} meta={meta} f={f} />
            </div>
          )}

          {chips.length > 0 && (
            <div className="mb-5 flex flex-wrap gap-2" data-testid="active-filter-chips">
              <AnimatePresence>
                {chips.map((c) => (
                  <motion.button
                    key={c.label}
                    layout
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.8, opacity: 0 }}
                    type="button"
                    onClick={c.clear}
                    className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold capitalize text-brand-dark transition-colors hover:bg-rose-200"
                  >
                    {c.label} <X className="size-3" />
                  </motion.button>
                ))}
              </AnimatePresence>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4" data-testid="products-grid">
            {isLoading && Array.from({ length: 8 }).map((_, i) => <ProductSkeleton key={i} />)}
            {data?.items.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>

          {data && data.items.length === 0 && (
            <div className="flex flex-col items-center rounded-3xl border border-dashed border-rose-200 bg-white py-16 text-center" data-testid="products-empty">
              <PackageSearch className="size-12 text-rose-300" />
              <h3 className="mt-4 font-heading text-xl font-bold">No products match these filters</h3>
              <p className="mt-1 text-sm text-slate-500">Try removing a filter or searching for something else.</p>
              <Button className="mt-5 rounded-full" onClick={f.reset} data-testid="products-empty-reset">Reset filters</Button>
            </div>
          )}
          {data && data.total > pageSize && (
            <nav className="mt-8 flex items-center justify-center gap-4" aria-label="Product pages">
              <Button
                type="button"
                variant="outline"
                disabled={skip === 0 || isFetching}
                onClick={() => f.update({ skip: String(Math.max(0, skip - pageSize)) })}
              >
                Previous
              </Button>
              <span className="text-sm text-slate-500">
                Products {skip + 1}–{Math.min(skip + data.items.length, data.total)} of {data.total}
              </span>
              <Button
                type="button"
                variant="outline"
                disabled={skip + data.items.length >= data.total || isFetching}
                onClick={() => f.update({ skip: String(skip + pageSize) })}
              >
                Next
              </Button>
            </nav>
          )}
          {isError && !data && (
            <p className="rounded-3xl bg-white p-10 text-center text-slate-500">We couldn't load the catalog right now. Please try again shortly.</p>
          )}
        </div>
      </div>
    </div>
  );
}
