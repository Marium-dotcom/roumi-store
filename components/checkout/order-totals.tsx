import { formatPrice } from "@/lib/products";

export function OrderTotals({ subtotal, deliveryFee, total }: { subtotal: number; deliveryFee: number | null; total: number }) {
  return (
    <dl className="grid gap-2 border-t border-line pt-5 tabular-nums">
      <div className="flex justify-between gap-4">
        <dt>Subtotal</dt>
        <dd>{formatPrice(subtotal)}</dd>
      </div>
      <div className="flex justify-between gap-4">
        <dt>Delivery</dt>
        <dd>{deliveryFee === null ? "We’ll confirm by phone" : deliveryFee ? formatPrice(deliveryFee) : "Free"}</dd>
      </div>
      <div className="mt-2 flex items-baseline justify-between gap-4 font-semibold">
        <dt>{deliveryFee === null ? "Total before delivery" : "Total"}</dt>
        <dd className="text-2xl text-deep">{formatPrice(total)}</dd>
      </div>
    </dl>
  );
}
