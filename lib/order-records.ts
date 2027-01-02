import "server-only";

import { randomInt } from "node:crypto";
import mongoose, { type ClientSession } from "mongoose";
import { connectDatabase } from "@/lib/database";
import { discardImage, isSupportedImage, uploadImage } from "@/lib/image-storage";
import { orderTotals, type OrderStatus, type PaymentMethod, type PaymentStatus } from "@/lib/order-rules";
import { colorPricing } from "@/lib/product-rules";
import { OrderModel } from "@/models/order";
import { ProductModel } from "@/models/product";
import type { OrderSummary } from "@/types/order";

export interface OrderInput {
  token: string;
  customer: OrderSummary["customer"];
  notes: string;
  paymentMethod: PaymentMethod;
  /** The customer's picture of their transfer, or null for cash. */
  screenshot: File | null;
  items: { productId: string; colorId: string | null; quantity: number }[];
  /** What the customer was shown. The order is refused when prices have changed since. */
  expectedTotal: number;
}

/** Something about the bag changed after the customer saw it. Thrown to undo the whole order. */
class BagChangedError extends Error {}

let hasIndexes = false;

/** The unique indexes prevent double orders, so they have to exist before the first one. */
async function ensureIndexes() {
  if (hasIndexes) return;
  await OrderModel.createIndexes();
  hasIndexes = true;
}

/** Without letters and digits that are easily mixed up, such as O and 0. */
const NUMBER_CHARACTERS = "23456789ABCDEFGHJKMNPQRSTVWXYZ";
const newNumber = () => `RM-${Array.from({ length: 6 }, () => NUMBER_CHARACTERS[randomInt(NUMBER_CHARACTERS.length)]).join("")}`;

/**
 * Saves an order and takes its pieces out of stock: either all of it happens or
 * none. Prices come from the database, never from the browser.
 */
export async function createOrder(input: OrderInput): Promise<"saved" | "bag-changed" | "bad-screenshot"> {
  await connectDatabase();
  await ensureIndexes();
  const { token, customer, notes, paymentMethod, screenshot, items, expectedTotal } = input;
  const isSaved = () => OrderModel.exists({ token });
  // Sent again because the first answer got lost on the way.
  if (await isSaved()) return "saved";
  if (screenshot && !(await isSupportedImage(screenshot))) return "bad-screenshot";

  const stored = screenshot && (await uploadImage(screenshot, "payment"));
  const payment = { method: paymentMethod, screenshot: stored };
  try {
    // May run more than once: MongoDB repeats it when two customers want the same product.
    await mongoose.connection.transaction(async (session) => {
      const lines = [];
      for (const item of items) lines.push(await takeItem(item, session));
      const totals = orderTotals(lines);
      if (totals.total !== expectedTotal) throw new BagChangedError();
      await OrderModel.create([{ number: newNumber(), token, customer, notes, payment, lines, ...totals }], { session });
    });
  } catch (error) {
    const isDuplicate = error instanceof mongoose.mongo.MongoServerError && error.code === 11000 && (await isSaved());
    // After any other error the order may still have been saved, so its screenshot stays.
    if (!(error instanceof BagChangedError) && !isDuplicate) throw error;
    if (stored) await discardImage(stored.key);
    return isDuplicate ? "saved" : "bag-changed";
  }
  return "saved";
}

/** Takes one item out of stock and returns its line for the order. */
async function takeItem({ productId, colorId, quantity }: OrderInput["items"][number], session: ClientSession) {
  const product = await ProductModel.findById(productId).session(session);
  const color = product?.colors.find((item) => item._id.toString() === colorId);
  // A product that has colors can't be bought without choosing one.
  if (!product || Boolean(colorId) !== product.colors.length > 0 || Boolean(colorId) !== Boolean(color)) {
    throw new BagChangedError();
  }

  // Stock that hasn't been filled in yet doesn't stop anyone from buying.
  const stock = (color ?? product).stock ?? null;
  if (stock !== null) {
    if (stock < quantity) throw new BagChangedError();
    await changeStock(productId, colorId, -quantity, session);
  }

  const { price } = color
    ? colorPricing(
        { price: product.price, originalPrice: product.originalPrice ?? null },
        { price: color.price ?? null, originalPrice: color.originalPrice ?? null },
      )
    : product;
  return {
    product: product._id,
    color: color?._id ?? null,
    name: product.name,
    colorName: color?.name ?? "",
    colorHex: color?.hex ?? null,
    price,
    quantity,
    tookStock: stock !== null,
  };
}

/** Does nothing when the product or color is gone, or its stock isn't counted any more. */
function changeStock(productId: string, colorId: string | null, amount: number, session: ClientSession) {
  return colorId
    ? ProductModel.updateOne(
        { _id: productId, colors: { $elemMatch: { _id: colorId, stock: { $ne: null } } } },
        { $inc: { "colors.$.stock": amount } },
        { session },
      )
    : ProductModel.updateOne({ _id: productId, stock: { $ne: null } }, { $inc: { stock: amount } }, { session });
}

/** The order behind a customer's private link, or null. */
export async function findOrderByToken(token: string): Promise<OrderSummary | null> {
  await connectDatabase();
  const order = await OrderModel.findOne({ token });
  if (!order?.customer || !order.payment) return null;
  const { name, phone, governorate, city, address } = order.customer;
  return {
    number: order.number,
    status: order.status,
    customer: { name, phone, governorate, city, address },
    notes: order.notes,
    lines: order.lines.map((line) => ({
      id: line._id.toString(),
      name: line.name,
      colorName: line.colorName,
      colorHex: line.colorHex ?? null,
      price: line.price,
      quantity: line.quantity,
    })),
    subtotal: order.subtotal,
    deliveryFee: order.deliveryFee ?? null,
    total: order.total,
    payment: { method: order.payment.method, status: order.payment.status },
  };
}

// The functions below expect their caller to have run requireAdmin() first.

export type SaveStatusResult = "saved" | "not-found" | "cancelled";

/** Moves an order along. Cancelling puts its pieces back in stock, and can't be undone. */
export async function saveOrderStatus(id: string, status: OrderStatus): Promise<SaveStatusResult> {
  await connectDatabase();
  return mongoose.connection.transaction(async (session): Promise<SaveStatusResult> => {
    const order = await OrderModel.findById(id).session(session);
    if (!order) return "not-found";
    if (order.status === status) return "saved";
    if (order.status === "cancelled") return "cancelled";
    await OrderModel.updateOne({ _id: id }, { $set: { status } }, { session, runValidators: true });
    if (status === "cancelled") {
      for (const line of order.lines) {
        if (line.tookStock) {
          await changeStock(line.product.toString(), line.color?.toString() ?? null, line.quantity, session);
        }
      }
    }
    return "saved";
  }) as Promise<SaveStatusResult>;
}

export async function savePaymentStatus(id: string, status: PaymentStatus): Promise<"saved" | "not-found"> {
  await connectDatabase();
  const { matchedCount } = await OrderModel.updateOne(
    { _id: id },
    { $set: { "payment.status": status } },
    { runValidators: true },
  );
  return matchedCount ? "saved" : "not-found";
}
