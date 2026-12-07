import type { CatalogMeta, Product, ProductList } from "./types";
import { LOCAL_PRODUCTS, getLocalCatalogMeta } from "./localProducts";

function splitFilter(value: string | null): string[] {
  return value?.split(",").filter(Boolean) ?? [];
}

export function getLocalCatalogResponse(path: string): Product | ProductList | CatalogMeta | undefined {
  const [pathname, query = ""] = path.split("?", 2);

  if (pathname === "/products/meta") return getLocalCatalogMeta();

  if (pathname.startsWith("/products/")) {
    const id = decodeURIComponent(pathname.slice("/products/".length));
    return LOCAL_PRODUCTS.find((product) => product.id === id);
  }

  if (pathname !== "/products") return undefined;

  const params = new URLSearchParams(query);
  const categories = splitFilter(params.get("category"));
  const brands = splitFilter(params.get("brand"));
  const search = params.get("q")?.trim().toLocaleLowerCase();
  const minPrice = Number(params.get("min_price"));
  const maxPrice = Number(params.get("max_price"));
  const minRating = Number(params.get("min_rating"));
  const tag = params.get("tag");
  const onlyInStock = params.get("in_stock") === "true";

  const filtered = LOCAL_PRODUCTS.filter((product) =>
    (!params.has("section") || product.section === params.get("section")) &&
    (categories.length === 0 || categories.includes(product.category)) &&
    (brands.length === 0 || brands.includes(product.brand)) &&
    (!search || [product.name, product.brand, product.category, ...product.tags]
      .some((value) => value.toLocaleLowerCase().includes(search))) &&
    (!params.has("min_price") || product.price >= minPrice) &&
    (!params.has("max_price") || product.price <= maxPrice) &&
    (!params.has("min_rating") || product.rating >= minRating) &&
    (!onlyInStock || product.stock > 0) &&
    (!tag || product.tags.includes(tag)),
  );

  const sort = params.get("sort") ?? "popular";
  filtered.sort((a, b) => {
    switch (sort) {
      case "rating": return b.rating - a.rating;
      case "price_asc": return a.price - b.price;
      case "price_desc": return b.price - a.price;
      case "newest": return b.created_at.localeCompare(a.created_at);
      case "discount": return ((b.mrp - b.price) / b.mrp) - ((a.mrp - a.price) / a.mrp);
      default: return b.reviews_count - a.reviews_count;
    }
  });

  const total = filtered.length;
  const skip = Math.max(0, Number(params.get("skip")) || 0);
  const limit = Math.max(1, Number(params.get("limit")) || 60);
  return { items: filtered.slice(skip, skip + limit), total };
}
