"use client";

import { Heart } from "lucide-react";
import { toggleWishlist, useStore } from "@/lib/store";

export function WishlistButton({ id, name, className = "" }: { id: string; name: string; className?: string }) {
  const saved = useStore((state) => state.wishlist.includes(id));
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={`Save ${name} to wishlist`}
      onClick={() => toggleWishlist(id)}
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
