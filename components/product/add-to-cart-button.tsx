"use client";

import { useEffect, useState } from "react";
import { Check, ShoppingBag } from "lucide-react";
import { addToCart } from "@/lib/store";

/** "compact" is a round button that opens into a pill when its card is hovered. */
export function AddToCartButton({ id, name, variant }: { id: string; name: string; variant: "compact" | "full" }) {
  const [added, setAdded] = useState(0);

  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(0), 1600);
    return () => clearTimeout(timer);
  }, [added]);

  const Icon = added ? Check : ShoppingBag;
  const compact = variant === "compact";

  return (
    <button
      type="button"
      aria-label={added ? `${name} added to cart` : `Add ${name} to cart`}
      onClick={() => {
        addToCart(id);
        setAdded((count) => count + 1);
      }}
      className={`inline-flex items-center justify-center rounded-full bg-deep font-semibold text-white transition-colors duration-300 hover:bg-ink ${
        compact ? "h-11 min-w-11 px-3 text-sm shadow-petal" : "min-h-13 w-full gap-3 px-8"
      }`}
    >
      <Icon key={added} aria-hidden="true" className={`size-5 shrink-0 ${added ? "animate-pop" : ""}`} strokeWidth={1.75} />
      <span
        className={
          compact
            ? "max-w-0 overflow-hidden whitespace-nowrap transition-[max-width,padding] duration-500 ease-out pointer-fine:group-hover/card:max-w-28 pointer-fine:group-hover/card:pl-2 pointer-fine:group-focus-within/card:max-w-28 pointer-fine:group-focus-within/card:pl-2"
            : ""
        }
      >
        {added ? "Added" : "Add to Cart"}
      </span>
    </button>
  );
}
