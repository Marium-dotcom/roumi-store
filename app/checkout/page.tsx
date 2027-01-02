import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutView } from "@/components/checkout/checkout-view";
import { PageBanner } from "@/components/product/catalog-page";
import { getInstapayUsername } from "@/lib/instapay";

export const metadata: Metadata = { title: "Checkout", robots: { index: false, follow: false } };

export default function CheckoutPage() {
  return (
    <>
      <PageBanner title="Checkout" description="No account needed. Just tell us where to send your treats." />
      <div className="shell min-h-96 py-10 lg:py-16">
        <Suspense fallback={<p role="status" className="py-14 text-center text-secondary-ink">One moment…</p>}>
          <Checkout />
        </Suspense>
      </div>
    </>
  );
}

async function Checkout() {
  return <CheckoutView instapayUsername={await getInstapayUsername()} />;
}
