"use client";

import { useEffect, useState } from "react";
import { Check, ShoppingBag } from "lucide-react";
import type { BagItem } from "@/lib/products";
import { addToCart } from "@/lib/store";
import { compactButton, compactLabel } from "./compact-button";

/** "compact" is a round button that opens into a pill when its card is hovered. */
export function AddToCartButton({ item, variant }: { item: BagItem; variant: "compact" | "full" }) {
  const [added, setAdded] = useState(0);

  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(0), 1600);
    return () => clearTimeout(timer);
  }, [added]);

  const Icon = added ? Check : ShoppingBag;
  const compact = variant === "compact";
  const name = item.color ? `${item.product.name}, ${item.color.name},` : item.product.name;

  return (
    <button
      type="button"
      aria-label={added ? `${name} added to cart` : `Add ${name} to cart`}
      onClick={() => {
        if (addToCart(item)) setAdded((count) => count + 1);
      }}
      className={
        compact
          ? compactButton
          : "inline-flex min-h-13 w-full items-center justify-center gap-3 rounded-full bg-deep px-8 font-semibold text-white transition-colors duration-300 hover:bg-ink"
      }
    >
      <Icon key={added} aria-hidden="true" className={`size-5 shrink-0 ${added ? "animate-pop" : ""}`} strokeWidth={1.75} />
      <span className={compact ? compactLabel : ""}>{added ? "Added" : "Add to Cart"}</span>
    </button>
  );
}
