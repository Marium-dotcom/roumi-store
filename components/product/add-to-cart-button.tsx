"use client";

import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { Bow, Sparkle } from "@/components/brand/decor";
import type { BagItem } from "@/lib/products";
import { addToCart } from "@/lib/store";

const sizes = {
  small: "min-h-11 gap-2 px-2 py-2 text-sm sm:text-[0.95rem]",
  large: "min-h-14 gap-3 px-6 py-3 text-lg",
};

/** A candy-like button with a bow. It sinks onto its darker edge when pressed. */
export function AddToCartButton({ item, size = "small" }: { item: BagItem; size?: keyof typeof sizes }) {
  const [added, setAdded] = useState(0);

  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(0), 1600);
    return () => clearTimeout(timer);
  }, [added]);

  const name = item.color?.name ? `${item.product.name}, ${item.color.name},` : item.product.name;

  return (
    <button
      type="button"
      aria-label={added ? `${name} added to cart` : `Add ${name} to cart`}
      onClick={() => {
        if (addToCart(item)) setAdded((count) => count + 1);
      }}
      className={`group/button relative flex w-full items-center justify-center rounded-full bg-deep font-semibold text-white shadow-[inset_0_2px_0_rgb(255_255_255/0.35),0_4px_0_#96184c] transition-[translate,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[inset_0_2px_0_rgb(255_255_255/0.35),0_6px_0_#96184c] active:translate-y-1 active:shadow-[inset_0_2px_0_rgb(255_255_255/0.35),0_0_0_#96184c] ${sizes[size]}`}
    >
      {added ? (
        <>
          <Heart key={added} aria-hidden="true" className="size-5 shrink-0 animate-pop fill-current" />
          <Sparkle className="absolute -top-2 left-4 w-4 animate-twinkle text-primary" />
          <Sparkle className="absolute -top-1.5 right-5 w-3 animate-twinkle text-primary [animation-delay:0.6s]" />
        </>
      ) : (
        <Bow className="w-5 shrink-0 group-hover/button:animate-wiggle" />
      )}
      <span>{added ? "Added" : "Add to Cart"}</span>
    </button>
  );
}
