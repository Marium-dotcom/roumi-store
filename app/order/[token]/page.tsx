import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { OrderTotals } from "@/components/checkout/order-totals";
import { PageBanner } from "@/components/product/catalog-page";
import { ButtonLink } from "@/components/ui/button-link";
import { findOrderByToken } from "@/lib/order-records";
import { paymentLabels, type OrderStatus } from "@/lib/order-rules";
import { formatPrice } from "@/lib/products";
import type { OrderSummary } from "@/types/order";

// The address is private to the customer: keep it out of search results and other sites' logs.
export const metadata: Metadata = { title: "Your order", robots: { index: false, follow: false }, referrer: "no-referrer" };

type Props = PageProps<"/order/[token]">;

const progress: Record<OrderStatus, string> = {
  new: "We’ve got your order and will call you soon to confirm it.",
  confirmed: "Your order is confirmed and we’re getting it ready.",
  shipped: "Your order is on its way to you.",
  delivered: "Your order was delivered. Enjoy!",
  cancelled: "This order was cancelled.",
};

export default function OrderPage({ params }: Props) {
  return (
    <>
      <PageBanner title="Your order" description="Keep this page’s link to check on your order any time." />
      <div className="shell min-h-96 py-10 lg:py-16">
        <Suspense fallback={<p role="status" className="text-secondary-ink">One moment…</p>}>
          <Order params={params} />
        </Suspense>
      </div>
    </>
  );
}

async function Order({ params }: Pick<Props, "params">) {
  const { token } = await params;
  await connection();
  const order = /^[0-9a-f]{32}$/.test(token) ? await findOrderByToken(token) : null;
  if (!order) notFound();
  const { customer, notes, lines } = order;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-10 lg:grid-cols-[minmax(0,1fr)_25rem] lg:gap-16">
      <div className="flex min-w-0 flex-col gap-10">
        <div>
          <h2 className="break-words font-serif text-4xl lg:text-5xl">Thank you, {customer.name}</h2>
          <p className="mt-4 text-lg">{progress[order.status]}</p>
          <p className="mt-2 text-secondary-ink">
            Order number: <strong className="text-ink">{order.number}</strong>
          </p>
        </div>
        <Payment order={order} />
        <div>
          <h3 className="mb-2 font-serif text-2xl">Delivering to</h3>
          <address className="break-words not-italic leading-relaxed text-secondary-ink">
            <span className="block whitespace-pre-line">{customer.address}</span>
            {customer.city}, {customer.governorate}
            <br />
            {customer.phone}
          </address>
          {notes && <p className="mt-3 whitespace-pre-line break-words text-secondary-ink">Notes: {notes}</p>}
        </div>
        <div>
          <ButtonLink href="/shop">Keep shopping</ButtonLink>
        </div>
      </div>

      <section aria-label="What you ordered" className="rounded-[2rem] bg-blush p-6 sm:p-8">
        <ul className="mb-5">
          {lines.map((line) => (
            <li key={line.id} className="flex items-start gap-3 py-3">
              {line.colorHex && (
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: line.colorHex }}
                  className="mt-1 size-4 shrink-0 rounded-full border border-ink/15"
                />
              )}
              <span className="min-w-0 flex-1">
                <span className="block break-words font-medium leading-snug">{line.name}</span>
                <span className="block break-words text-sm text-secondary-ink">
                  {line.colorName && `${line.colorName}, `}
                  {line.quantity} × {formatPrice(line.price)}
                </span>
              </span>
              <span className="font-semibold tabular-nums">{formatPrice(line.price * line.quantity)}</span>
            </li>
          ))}
        </ul>
        <OrderTotals subtotal={order.subtotal} deliveryFee={order.deliveryFee} total={order.total} />
      </section>
    </div>
  );
}

function Payment({ order: { status, payment, deliveryFee, total } }: { order: OrderSummary }) {
  const isDue = payment.status === "pending" && status !== "cancelled";
  return (
    <div className="rounded-3xl border border-line p-6">
      <h3 className="font-serif text-2xl">{paymentLabels[payment.method]}</h3>
      {payment.status === "paid" ? (
        <p className="mt-2">We’ve received your payment.</p>
      ) : !isDue ? (
        <p className="mt-2">There’s nothing to pay.</p>
      ) : payment.method === "cash" ? (
        <p className="mt-2">
          Please have {formatPrice(total)} ready for the courier{deliveryFee === null && ", plus the delivery fee we’ll confirm by phone"}.
        </p>
      ) : (
        <p className="mt-2">
          We’ve got your screenshot and will check your transfer of {formatPrice(total)}.
          {deliveryFee === null && " Delivery isn’t included yet. We’ll confirm the fee by phone."}
        </p>
      )}
    </div>
  );
}
