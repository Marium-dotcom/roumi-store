"use server";

import { updateTag } from "next/cache";
import { connectDatabase } from "@/lib/database";
import { isRecordId, readImage, readText } from "@/lib/form-data";
import { IMAGE_HELP, MAX_IMAGE_BYTES } from "@/lib/image-rules";
import { getInstapayUsername } from "@/lib/instapay";
import { allowAttempt } from "@/lib/login-limit";
import { createOrder, saveOrderStatus, savePaymentStatus, type OrderInput } from "@/lib/order-records";
import {
  GOVERNORATES,
  MAX_ADDRESS,
  MAX_CITY,
  MAX_CUSTOMER_NAME,
  MAX_NOTES,
  MAX_ORDER_LINES,
  ORDER_STATUSES,
  parsePhone,
  PAYMENT_METHODS,
  PAYMENT_STATUSES,
  type OrderStatus,
  type PaymentStatus,
} from "@/lib/order-rules";
import { MAX_QUANTITY, PRODUCTS_TAG } from "@/lib/product-rules";
import { requireAdmin } from "@/lib/session";
import type { OrderFormState } from "@/types/order";

/** Many phones in Egypt share one address, so this only stops floods. */
const MAX_ORDERS_PER_ADDRESS = 30;

/** Reads the bag, a JSON object from item key to quantity. Null when it is empty or isn't valid. */
function readItems(text: string): OrderInput["items"] | null {
  let bag: unknown;
  try {
    bag = JSON.parse(text);
  } catch {
    return null;
  }
  if (!bag || typeof bag !== "object") return null;
  const entries = Object.entries(bag);
  if (!entries.length || entries.length > MAX_ORDER_LINES) return null;

  const items: OrderInput["items"] = [];
  for (const [key, quantity] of entries) {
    const [productId, colorId, ...rest] = key.split(":");
    if (!isRecordId(productId) || (colorId !== undefined && !isRecordId(colorId)) || rest.length) return null;
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) return null;
    items.push({ productId, colorId: colorId ?? null, quantity });
  }
  return items;
}

/** Places a guest's order. */
export async function placeOrder(_previous: OrderFormState, formData: FormData): Promise<OrderFormState> {
  const line = (field: string) => readText(formData, field).trim().replace(/\s+/g, " ");
  const name = line("fullName");
  const phone = parsePhone(line("phone"));
  const governorate = line("governorate");
  const city = line("city");
  const address = readText(formData, "address").trim();
  const notes = readText(formData, "notes").trim();
  const method = PAYMENT_METHODS.find((item) => item === line("paymentMethod"));
  const screenshot = method === "instapay" ? readImage(formData, "paymentScreenshot") : null;

  const errors: Extract<OrderFormState, { status: "error" }>["errors"] = {};
  if (!name) errors.fullName = "Enter your name.";
  else if (name.length > MAX_CUSTOMER_NAME) errors.fullName = `Use ${MAX_CUSTOMER_NAME} characters or fewer.`;
  if (!phone) errors.phone = "Enter an Egyptian mobile number, such as 01001234567.";
  if (!GOVERNORATES.some((item) => item === governorate)) errors.governorate = "Choose your governorate.";
  if (!city) errors.city = "Enter your city or area.";
  else if (city.length > MAX_CITY) errors.city = `Use ${MAX_CITY} characters or fewer.`;
  if (!address) errors.address = "Enter your street, building and apartment.";
  else if (address.length > MAX_ADDRESS) errors.address = `Use ${MAX_ADDRESS} characters or fewer.`;
  if (notes.length > MAX_NOTES) errors.notes = `Use ${MAX_NOTES} characters or fewer.`;
  if (!method) errors.paymentMethod = "Choose how you’d like to pay.";
  if (method === "instapay") {
    if (!(await getInstapayUsername())) errors.paymentMethod = "InstaPay isn’t available right now. Choose cash on delivery.";
    else if (!screenshot) errors.paymentScreenshot = "Upload a screenshot of your transfer.";
    else if (screenshot.size > MAX_IMAGE_BYTES) errors.paymentScreenshot = `That picture is too large. Use ${IMAGE_HELP}`;
  }
  if (!phone || !method || Object.keys(errors).length) return { status: "error", errors };

  const token = readText(formData, "token");
  const items = readItems(readText(formData, "bag"));
  const expectedTotal = Number(readText(formData, "total"));
  if (!/^[0-9a-f]{32}$/.test(token) || !items) {
    return { status: "error", message: "We couldn’t read your bag. Refresh the page and try again." };
  }

  let result: Awaited<ReturnType<typeof createOrder>>;
  try {
    await connectDatabase();
    if (!(await allowAttempt("checkout", MAX_ORDERS_PER_ADDRESS))) {
      return { status: "error", message: "Too many orders from this connection. Please wait 15 minutes and try again." };
    }
    result = await createOrder({
      token,
      customer: { name, phone, governorate, city, address },
      notes,
      paymentMethod: method,
      screenshot,
      items,
      expectedTotal,
    });
  } catch (error) {
    console.error("Placing an order failed:", error);
    return { status: "error", message: "We couldn’t place your order. Please try again in a moment." };
  }

  if (result === "bad-screenshot") {
    return { status: "error", errors: { paymentScreenshot: `We can’t read that picture. Use ${IMAGE_HELP}` } };
  }

  // Either the stock went down, or the customer was looking at old prices or stock.
  updateTag(PRODUCTS_TAG);
  if (result === "bag-changed") {
    return {
      status: "error",
      message:
        "A price or the stock changed while you were shopping. We’ve updated your bag, so please check it and order again." +
        (screenshot ? " Don’t send the money twice: use the same screenshot, and we’ll settle any difference by phone." : ""),
    };
  }
  return { status: "success", token };
}

/** For admins. Returns an explanation when the order can't be changed. */
export async function setOrderStatus(id: string, status: OrderStatus): Promise<string | null> {
  await requireAdmin();
  // Arguments come from the browser, so their types are only a promise.
  if (!isRecordId(id) || !ORDER_STATUSES.includes(status)) return "This order can’t be found.";

  try {
    const result = await saveOrderStatus(id, status);
    if (result === "not-found") return "This order can’t be found.";
    if (result === "cancelled") return "This order was cancelled, so it can’t be changed any more.";
  } catch (error) {
    console.error("Changing an order failed:", error);
    return "We couldn’t change the order. Please try again in a moment.";
  }

  // Cancelling puts pieces back in stock.
  if (status === "cancelled") updateTag(PRODUCTS_TAG);
  return null;
}

/** For admins, once the money has arrived. Returns an explanation when the order can't be changed. */
export async function setPaymentStatus(id: string, status: PaymentStatus): Promise<string | null> {
  await requireAdmin();
  if (!isRecordId(id) || !PAYMENT_STATUSES.includes(status)) return "This order can’t be found.";

  try {
    return (await savePaymentStatus(id, status)) === "saved" ? null : "This order can’t be found.";
  } catch (error) {
    console.error("Changing a payment failed:", error);
    return "We couldn’t change the payment. Please try again in a moment.";
  }
}
