import type { OrderStatus, PaymentMethod, PaymentStatus } from "@/lib/order-rules";

export type OrderField =
  | "fullName"
  | "phone"
  | "governorate"
  | "city"
  | "address"
  | "notes"
  | "paymentMethod"
  | "paymentScreenshot";

export type OrderFormState =
  | { status: "idle" }
  | { status: "error"; message?: string; errors?: Partial<Record<OrderField, string>> }
  | { status: "success"; token: string };

/** One line of an order, as it was when the customer bought it. Later changes to the product don't touch it. */
export interface OrderLine {
  id: string;
  name: string;
  /** Empty for a color without its own name. */
  colorName: string;
  /** Null when the product comes in one color. */
  colorHex: string | null;
  /** For one piece, in EGP. */
  price: number;
  quantity: number;
}

/** What a customer sees of their own order. */
export interface OrderSummary {
  /** Such as "RM-7K3F9Q", to quote on the phone or with a transfer. */
  number: string;
  status: OrderStatus;
  customer: { name: string; phone: string; governorate: string; city: string; address: string };
  notes: string;
  lines: OrderLine[];
  subtotal: number;
  /** Null until it is agreed with the customer. */
  deliveryFee: number | null;
  /** Without the delivery fee while that is null. */
  total: number;
  payment: { method: PaymentMethod; status: PaymentStatus };
}
