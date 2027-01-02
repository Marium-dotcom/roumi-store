/** Rules shared by the store, the product form and its server action. */

/** Marks cached product data, so a change can clear it. */
export const PRODUCTS_TAG = "products";

/** The most of one item a customer can put in the bag. */
export const MAX_QUANTITY = 10;

export const MAX_PRODUCT_NAME = 80;
export const MAX_DESCRIPTION = 500;
export const MAX_COLORS = 20;
export const MAX_COLOR_NAME = 40;
export const MAX_PRICE = 1_000_000;
export const MAX_STOCK = 100_000;

/** Turns Arabic digits into the ones JavaScript reads. */
export const toLatinDigits = (text: string) => text.replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660));

/** Turns Arabic digits and separators into the ones JavaScript reads. */
const toPlainNumber = (text: string) =>
  toLatinDigits(text.trim())
    .replaceAll("٫", ".")
    .replaceAll("٬", ",");

/**
 * Reads a price such as "199", "1,199.50" or "١٩٩". Returns null when it isn't
 * clear: "199,50" could mean two different prices, so it is refused.
 */
export function parsePrice(text: string): number | null {
  const plain = toPlainNumber(text);
  if (!/^(\d+|\d{1,3}(,\d{3})+)(\.\d{1,2})?$/.test(plain)) return null;
  const price = Number(plain.replaceAll(",", ""));
  return price > 0 && price <= MAX_PRICE ? price : null;
}

/** Reads how many pieces there are. Returns null when it isn't a whole number. */
export function parseStock(text: string): number | null {
  const plain = toPlainNumber(text);
  return /^\d+$/.test(plain) && Number(plain) <= MAX_STOCK ? Number(plain) : null;
}

export interface Pricing {
  price: number;
  originalPrice: number | null;
}

/** What a color costs. Without prices of its own, it has the product's price and discount. */
export function colorPricing(product: Pricing, color: { price: number | null; originalPrice: number | null }): Pricing {
  if (color.price === null && color.originalPrice === null) return { price: product.price, originalPrice: product.originalPrice };
  return { price: color.price ?? product.price, originalPrice: color.originalPrice };
}
