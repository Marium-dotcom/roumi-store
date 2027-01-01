import type { Product } from "@/types/catalog";

const number = new Intl.NumberFormat("en-EG");

export const formatPrice = (amount: number) => `EGP ${number.format(amount)}`;

export function discountPercent({ price, originalPrice }: Product): number {
  if (!originalPrice || originalPrice <= price) return 0;
  return Math.round((1 - price / originalPrice) * 100);
}

export const sortOptions = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "rating", label: "Top rated" },
  { value: "discount", label: "Biggest discount" },
] as const;

export const priceOptions = [
  { value: "all", label: "Any price", min: 0, max: Infinity },
  { value: "under-200", label: "Under EGP 200", min: 0, max: 199 },
  { value: "200-400", label: "EGP 200 to 400", min: 200, max: 400 },
  { value: "over-400", label: "Over EGP 400", min: 401, max: Infinity },
] as const;

export interface ProductFilters {
  /** Matches either a category or a product type slug. "all" disables it. */
  type: string;
  price: string;
  sort: string;
  deals: boolean;
}

export const defaultFilters: ProductFilters = { type: "all", price: "all", sort: "featured", deals: false };

const sorters: Record<string, (a: Product, b: Product) => number> = {
  "price-asc": (a, b) => a.price - b.price,
  "price-desc": (a, b) => b.price - a.price,
  rating: (a, b) => b.rating - a.rating,
  discount: (a, b) => discountPercent(b) - discountPercent(a),
};

export function filterProducts(products: Product[], filters: ProductFilters): Product[] {
  const range = priceOptions.find((option) => option.value === filters.price) ?? priceOptions[0];
  const result = products.filter(
    (product) =>
      (filters.type === "all" || product.type === filters.type || product.category === filters.type) &&
      product.price >= range.min &&
      product.price <= range.max &&
      (!filters.deals || discountPercent(product) > 0),
  );
  const sorter = sorters[filters.sort];
  return sorter ? result.toSorted(sorter) : result;
}

export function searchProducts(products: Product[], query: string): Product[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return products.filter((product) => {
    const text = `${product.name} ${product.category} ${product.type.replaceAll("-", " ")} ${product.description}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });
}
