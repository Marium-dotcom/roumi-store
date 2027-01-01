"use client";

import { Heart } from "lucide-react";
import { toggleWishlist, useStore } from "@/lib/store";
import type { ProductSummary } from "@/types/product";

export function WishlistButton({ product, className = "" }: { product: ProductSummary; className?: string }) {
  const saved = useStore((state) => state.wishlist.includes(product.id));
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={`Save ${product.name} to wishlist`}
      onClick={() => toggleWishlist(product)}
      className={`grid size-11 place-items-center rounded-full bg-white/90 text-deep shadow-petal transition-colors hover:bg-white ${className}`}
    >
      <Heart
        key={String(saved)}
        aria-hidden="true"
        className={`size-5 ${saved ? "animate-pop fill-primary text-primary" : ""}`}
        strokeWidth={1.75}
      />
    </button>
  );
}
