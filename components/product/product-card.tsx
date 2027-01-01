"use client";

import Image from "next/image";
import { openProduct } from "@/lib/store";
import type { Product } from "@/types/catalog";
import { AddToCartButton } from "./add-to-cart-button";
import { Price } from "./price";
import { ProductBadge } from "./product-badge";
import { Stars } from "./stars";
import { WishlistButton } from "./wishlist-button";

export function ProductCard({
  product,
  sizes = "(min-width: 1024px) 300px, (min-width: 640px) 33vw, 50vw",
}: {
  product: Product;
  sizes?: string;
}) {
  return (
    <article className="group/card relative flex h-full flex-col">
      <div className="relative isolate aspect-4/5 overflow-hidden rounded-[1.5rem] bg-blush ring-1 ring-inset ring-line/60 transition-shadow duration-500 group-hover/card:shadow-bloom sm:rounded-[2rem]">
        {/* Multiply lets white studio backdrops take on the blush tint. */}
        <Image
          src={product.image}
          alt={product.imageAlt}
          fill
          sizes={sizes}
          className="object-cover mix-blend-multiply transition-transform duration-700 ease-out group-hover/card:scale-[1.06]"
        />
        <ProductBadge product={product} className="absolute left-3 top-3 sm:left-4 sm:top-4" />
      </div>
      <div className="flex flex-1 flex-col gap-1.5 px-1 pt-4">
        <Stars rating={product.rating} />
        <h3 className="text-[0.95rem] font-medium leading-snug sm:text-base">
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={() => openProduct(product.id)}
            className="text-left after:absolute after:inset-0 after:rounded-[2rem]"
          >
            {product.name}
          </button>
        </h3>
        <Price product={product} className="text-[0.95rem] sm:text-base" />
      </div>
      {/* Overlay matching the photo area, above the stretched quick-view button. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 aspect-4/5 *:pointer-events-auto">
        <WishlistButton id={product.id} name={product.name} className="absolute right-2 top-2 sm:right-3 sm:top-3" />
        <div className="absolute bottom-2 right-2 sm:bottom-3 sm:right-3">
          <AddToCartButton id={product.id} name={product.name} variant="compact" />
        </div>
      </div>
    </article>
  );
}
