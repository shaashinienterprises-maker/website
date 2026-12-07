import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api";
import type { ProductList } from "@/lib/types";
import { ProductCard, ProductSkeleton } from "@/components/ProductCard";
import { SectionTitle } from "@/components/Reveal";

export default function Offers() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["products", { sort: "discount" }],
    queryFn: () => apiGet<ProductList>("/products?sort=discount&limit=12"),
  });
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 lg:px-6" data-testid="offers-page">
      <SectionTitle emoji="🏷️" title="Special Offers" sub="Explore products at great prices" />
      <SectionTitle emoji="💸" title="Biggest discounts right now" className="mt-8" />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
        {isLoading && Array.from({ length: 4 }).map((_, i) => <ProductSkeleton key={i} />)}
        {data?.items.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
        {isError && <p role="alert" className="col-span-full rounded-2xl bg-rose-50 p-5 text-center text-sm text-rose-800">Discounted products couldn't be loaded. Please try again later.</p>}
      </div>
    </div>
  );
}
