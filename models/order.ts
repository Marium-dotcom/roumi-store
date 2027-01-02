import mongoose, { type InferSchemaType, type Model } from "mongoose";
import { ORDER_STATUSES, PAYMENT_METHODS, PAYMENT_STATUSES } from "@/lib/order-rules";

/** Customers don't have accounts, so an order carries everything needed to deliver it. */
const orderSchema = new mongoose.Schema(
  {
    /** Such as "RM-7K3F9Q", for people to read out. */
    number: { type: String, required: true, unique: true },
    /** Secret part of the customer's order page. Sending the same one again doesn't order twice. */
    token: { type: String, required: true, unique: true },
    status: { type: String, enum: ORDER_STATUSES, default: "new", required: true },
    customer: {
      name: { type: String, required: true, maxlength: 80 },
      /** Always like "01001234567". */
      phone: { type: String, required: true },
      governorate: { type: String, required: true },
      city: { type: String, required: true, maxlength: 80 },
      address: { type: String, required: true, maxlength: 300 },
    },
    notes: { type: String, default: "", maxlength: 500 },
    /** Names and prices are copied, so an order still reads the same after the product changes. */
    lines: [
      {
        product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
        /** Id of the color inside the product, or null when it comes in one color. */
        color: { type: mongoose.Schema.Types.ObjectId, default: null },
        name: { type: String, required: true },
        colorName: { type: String, default: "" },
        colorHex: { type: String, default: null },
        price: { type: Number, required: true, min: 0 },
        quantity: { type: Number, required: true, min: 1 },
        /** Whether these pieces were taken out of stock, and so go back when the order is cancelled. */
        tookStock: { type: Boolean, required: true },
      },
    ],
    subtotal: { type: Number, required: true, min: 0 },
    /** Null until it is agreed with the customer. */
    deliveryFee: { type: Number, default: null, min: 0 },
    /** Without the delivery fee while that is null. */
    total: { type: Number, required: true, min: 0 },
    payment: {
      method: { type: String, enum: PAYMENT_METHODS, required: true },
      status: { type: String, enum: PAYMENT_STATUSES, default: "pending", required: true },
      /** The customer's picture of their InstaPay transfer. Null for cash. */
      screenshot: {
        type: new mongoose.Schema({ url: { type: String, required: true }, key: { type: String, required: true } }, { _id: false }),
        default: null,
      },
    },
  },
  { timestamps: true },
);

orderSchema.index({ createdAt: -1 });

type Order = InferSchemaType<typeof orderSchema>;

// The dev server keeps compiled models between reloads, so drop the old one to pick up schema changes.
if (process.env.NODE_ENV === "development" && mongoose.models.Order) mongoose.deleteModel("Order");

export const OrderModel: Model<Order> =
  (mongoose.models.Order as Model<Order> | undefined) ?? mongoose.model<Order>("Order", orderSchema);
