import { colorPricing, MAX_QUANTITY, type Pricing } from "@/lib/product-rules";
import type { CategorySummary } from "@/types/category";
import type { ProductColor, ProductSummary } from "@/types/product";

const number = new Intl.NumberFormat("en-EG");

export const formatPrice = (amount: number) => `EGP ${number.format(amount)}`;

/** The page of a product, opened on the given color, or on the one shown first. */
export const productHref = (product: ProductSummary, color = firstColor(product)) =>
  `/shop/${encodeURIComponent(product.slug)}${color ? `/${encodeURIComponent(color.slug)}` : ""}`;

/** Such as "Velvet Lipstick in Nude". */
export const productTitle = (product: ProductSummary, color?: ProductColor) =>
  color ? `${product.name} in ${color.name}` : product.name;

/** Reads a part of an address the way slugs are written. Null when it isn't valid. */
export function readSlug(part: string): string | null {
  try {
    return decodeURIComponent(part).normalize("NFC");
  } catch {
    return null;
  }
}

export function discountPercent({ price, originalPrice }: Pricing): number {
  if (!originalPrice || originalPrice <= price) return 0;
  return Math.round((1 - price / originalPrice) * 100);
}

/** Stock that hasn't been filled in yet doesn't stop anyone from buying. */
const isAvailable = ({ stock }: { stock: number | null }) => stock === null || stock > 0;

export const isSoldOut = (product: ProductSummary) =>
  product.colors.length ? !product.colors.some(isAvailable) : !isAvailable(product);

/** The color to show first: one that can be bought, if there is any. */
export const firstColor = ({ colors }: ProductSummary): ProductColor | undefined => colors.find(isAvailable) ?? colors[0];

/** The prices a customer can choose from, leaving out sold-out colors unless everything is sold out. */
function pricesOf(product: ProductSummary): Pricing[] {
  if (!product.colors.length) return [product];
  const available = product.colors.filter(isAvailable);
  return (available.length ? available : product.colors).map((color) => colorPricing(product, color));
}

/** What a product card shows: the lowest price, and whether other colors cost more. */
export function cardPricing(product: ProductSummary): Pricing & { varies: boolean } {
  const prices = pricesOf(product).toSorted((a, b) => a.price - b.price);
  return { ...prices[0], varies: prices[0].price !== prices[prices.length - 1].price };
}

/** The biggest discount, and whether other colors have a different one. */
export function cardDiscount(product: ProductSummary): { percent: number; varies: boolean } {
  const discounts = pricesOf(product).map(discountPercent);
  const percent = Math.max(...discounts);
  return { percent, varies: discounts.some((discount) => discount !== percent) };
}

/** One choice a customer can put in the bag: a product, in one of its colors if it has any. */
export interface BagItem extends Pricing {
  key: string;
  product: ProductSummary;
  color?: ProductColor;
  imageUrl: string;
  /** How many one customer can add. */
  limit: number;
}

export function bagItem(product: ProductSummary, color?: ProductColor): BagItem {
  const { stock } = color ?? product;
  return {
    ...(color ? colorPricing(product, color) : { price: product.price, originalPrice: product.originalPrice }),
    key: color ? `${product.id}:${color.id}` : product.id,
    product,
    color,
    imageUrl: color?.imageUrl ?? product.imageUrl,
    limit: Math.min(stock ?? MAX_QUANTITY, MAX_QUANTITY),
  };
}

/** Finds what a key in the bag stands for, or null when it isn't sold any more. */
export function findBagItem(products: ProductSummary[], key: string): BagItem | null {
  const [productId, colorId] = key.split(":");
  const product = products.find((item) => item.id === productId);
  const color = product?.colors.find((item) => item.id === colorId);
  // A product that has colors can't be bought without choosing one.
  if (!product || Boolean(color) !== product.colors.length > 0 || Boolean(colorId) !== Boolean(color)) return null;
  return bagItem(product, color);
}

export const sortOptions = [
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "discount", label: "Biggest discount" },
] as const;

export const priceOptions = [
  { value: "all", label: "Any price", matches: () => true },
  { value: "under-200", label: "Under EGP 200", matches: (price: number) => price < 200 },
  { value: "200-400", label: "EGP 200 to 400", matches: (price: number) => price >= 200 && price <= 400 },
  { value: "over-400", label: "Over EGP 400", matches: (price: number) => price > 400 },
] as const;

export interface ProductFilters {
  price: string;
  sort: string;
  deals: boolean;
}

export const defaultFilters: ProductFilters = { price: "all", sort: "newest", deals: false };

const sorters: Record<string, (a: ProductSummary, b: ProductSummary) => number> = {
  "price-asc": (a, b) => cardPricing(a).price - cardPricing(b).price,
  "price-desc": (a, b) => cardPricing(b).price - cardPricing(a).price,
  discount: (a, b) => cardDiscount(b).percent - cardDiscount(a).percent,
};

/** Expects the newest products first, which is also the order without a sorter. */
export function filterProducts(products: ProductSummary[], filters: ProductFilters): ProductSummary[] {
  const range = priceOptions.find((option) => option.value === filters.price) ?? priceOptions[0];
  const result = products.filter(
    (product) => range.matches(cardPricing(product).price) && (!filters.deals || cardDiscount(product).percent > 0),
  );
  const sorter = sorters[filters.sort];
  return sorter ? result.toSorted(sorter) : result;
}

/** Products in a category or in any category inside it. */
export function productsInCategory(
  products: ProductSummary[],
  categories: CategorySummary[],
  { path }: CategorySummary,
): ProductSummary[] {
  const branch = new Set(
    categories.filter((category) => category.path === path || category.path.startsWith(`${path}/`)).map(({ id }) => id),
  );
  return products.filter((product) => branch.has(product.categoryId));
}

/** Searches names, colors, descriptions and category names. */
export function searchProducts(products: ProductSummary[], categoryNames: Record<string, string>, query: string): ProductSummary[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return products.filter((product) => {
    const colors = product.colors.map((color) => color.name).join(" ");
    const text = `${product.name} ${colors} ${categoryNames[product.categoryId] ?? ""} ${product.description}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });
}
