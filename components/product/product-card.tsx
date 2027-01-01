"use client";

import Image from "next/image";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { bagItem, cardDiscount, cardPricing, isSoldOut, productHref } from "@/lib/products";
import type { ProductColor, ProductSummary } from "@/types/product";
import { AddToCartButton } from "./add-to-cart-button";
import { compactButton, compactLabel } from "./compact-button";
import { Price } from "./price";
import { ProductBadge } from "./product-badge";
import { WishlistButton } from "./wishlist-button";

export function ProductCard({
  product,
  sizes = "(min-width: 1024px) 300px, (min-width: 640px) 33vw, 50vw",
}: {
  product: ProductSummary;
  sizes?: string;
}) {
  const href = productHref(product);
  const soldOut = isSoldOut(product);

  return (
    <article className="group/card relative flex h-full flex-col">
      <div className="relative isolate aspect-4/5 overflow-hidden rounded-[1.5rem] bg-blush ring-1 ring-inset ring-line/60 transition-shadow duration-500 group-hover/card:shadow-bloom sm:rounded-[2rem]">
        {/* Multiply lets white studio backdrops take on the blush tint. */}
        <Image
          src={product.imageUrl}
          alt=""
          fill
          sizes={sizes}
          className={`object-cover mix-blend-multiply transition-transform duration-700 ease-out group-hover/card:scale-[1.06] ${soldOut ? "opacity-60" : ""}`}
        />
        <ProductBadge
          soldOut={soldOut}
          discount={cardDiscount(product)}
          isNew={product.isNewlyAdded}
          className="absolute left-3 top-3 sm:left-4 sm:top-4"
        />
      </div>
      <div className="flex flex-1 flex-col gap-1.5 px-1 pt-4">
        <h3 className="break-words text-[0.95rem] font-medium leading-snug sm:text-base">
          <Link href={href} className="after:absolute after:inset-0 after:rounded-[2rem]">
            {product.name}
          </Link>
        </h3>
        <Price pricing={cardPricing(product)} className="text-[0.95rem] sm:text-base" />
        {product.colors.length > 0 && <ColorDots colors={product.colors} />}
      </div>
      {/* Overlay matching the photo area, above the link that covers the card. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 aspect-4/5 *:pointer-events-auto">
        <WishlistButton product={product} className="absolute right-2 top-2 sm:right-3 sm:top-3" />
        {!soldOut && (
          <div className="absolute bottom-2 right-2 sm:bottom-3 sm:right-3">
            {product.colors.length ? (
              <Link href={href} aria-label={`Choose a color of ${product.name}`} className={compactButton}>
                <ShoppingBag aria-hidden="true" className="size-5 shrink-0" strokeWidth={1.75} />
                <span className={compactLabel}>Choose color</span>
              </Link>
            ) : (
              <AddToCartButton item={bagItem(product)} variant="compact" />
            )}
          </div>
        )}
      </div>
    </article>
  );
}

const MAX_DOTS = 5;

function ColorDots({ colors }: { colors: ProductColor[] }) {
  const hidden = colors.length - MAX_DOTS;
  return (
    <p className="flex items-center gap-1.5 text-xs text-secondary-ink">
      <span className="sr-only">
        {colors.length} {colors.length === 1 ? "color" : "colors"}
      </span>
      {colors.slice(0, MAX_DOTS).map((color) => (
        <span key={color.id} aria-hidden="true" style={{ backgroundColor: color.hex }} className="size-3.5 rounded-full border border-ink/15" />
      ))}
      {hidden > 0 && <span aria-hidden="true">+{hidden}</span>}
    </p>
  );
}
