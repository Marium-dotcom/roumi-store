import { DELIVERY_FEE, FREE_SHIPPING_THRESHOLD } from "@/data/site";
import { toLatinDigits } from "@/lib/product-rules";

/** Rules shared by the checkout form, its server action and the database model. */

export const PAYMENT_METHODS = ["cash", "instapay"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const PAYMENT_STATUSES = ["pending", "paid"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const ORDER_STATUSES = ["new", "confirmed", "shipped", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const paymentLabels: Record<PaymentMethod, string> = { cash: "Cash on delivery", instapay: "InstaPay" };

export const MAX_ORDER_LINES = 50;
export const MAX_CUSTOMER_NAME = 80;
export const MAX_CITY = 80;
export const MAX_ADDRESS = 300;
export const MAX_NOTES = 500;

export const GOVERNORATES = [
  "Cairo",
  "Giza",
  "Alexandria",
  "Aswan",
  "Asyut",
  "Beheira",
  "Beni Suef",
  "Dakahlia",
  "Damietta",
  "Faiyum",
  "Gharbia",
  "Ismailia",
  "Kafr El Sheikh",
  "Luxor",
  "Matrouh",
  "Minya",
  "Monufia",
  "New Valley",
  "North Sinai",
  "Port Said",
  "Qalyubia",
  "Qena",
  "Red Sea",
  "Sharqia",
  "Sohag",
  "South Sinai",
  "Suez",
] as const;

/** Reads an Egyptian mobile number, such as "+20 100 123 4567" or "٠١٠٠١٢٣٤٥٦٧", as "01001234567". Null when it isn't one. */
export function parsePhone(text: string): string | null {
  const digits = toLatinDigits(text)
    .replace(/[^\d+]/g, "")
    .replace(/^(\+|00)?20(?=1)/, "0");
  return /^01[0125]\d{8}$/.test(digits) ? digits : null;
}

/** Keeps sums such as 0.1 + 0.2 to whole piastres. */
const toMoney = (amount: number) => Math.round(amount * 100) / 100;

/** What an order costs. The delivery fee is null while the store hasn't set one, and is then left out of the total. */
export function orderTotals(lines: { price: number; quantity: number }[]) {
  const subtotal = toMoney(lines.reduce((sum, { price, quantity }) => sum + price * quantity, 0));
  // The offer is for orders over the threshold, so the exact amount does not qualify.
  const deliveryFee = subtotal > FREE_SHIPPING_THRESHOLD ? 0 : DELIVERY_FEE;
  return { subtotal, deliveryFee, total: toMoney(subtotal + (deliveryFee ?? 0)) };
}
