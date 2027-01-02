"use client";

import { useState } from "react";
import { ButtonLink } from "@/components/ui/button-link";
import { EmptyState } from "@/components/ui/empty-state";
import { useBag } from "@/lib/store";
import { CheckoutForm } from "./checkout-form";

export function CheckoutView({ instapayUsername }: { instapayUsername: string | null }) {
  const { lines, isWaiting, catalog } = useBag();
  const [placedToken, setPlacedToken] = useState<string>();

  if (lines.length) return <CheckoutForm lines={lines} instapayUsername={instapayUsername} onPlaced={setPlacedToken} />;
  if (placedToken) {
    return (
      <EmptyState title="Your order is placed" text="Thank you! We’re opening it for you now.">
        <ButtonLink href={`/order/${placedToken}`}>See your order</ButtonLink>
      </EmptyState>
    );
  }
  if (isWaiting) {
    return (
      <p role="status" className="py-14 text-center text-secondary-ink">
        {catalog === "loading" ? "One moment…" : "We can’t load your bag right now. It’s still saved on this device."}
      </p>
    );
  }
  return (
    <EmptyState title="Your bag is empty" text="Add a little something pink, then come back to check out.">
      <ButtonLink href="/shop">Start shopping</ButtonLink>
    </EmptyState>
  );
}
