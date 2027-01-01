"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useState } from "react";
import { ShoppingBag } from "lucide-react";
import { bagItem, cardDiscount, cardPricing, discountPercent, isSoldOut, productHref } from "@/lib/products";
import type { ProductColor, ProductSummary } from "@/types/product";
import { AddToCartButton } from "./add-to-cart-button";
import { compactButton, compactLabel } from "./compact-button";
import { Price } from "./price";
import { ProductBadge } from "./product-badge";
import { WishlistButton } from "./wishlist-button";

/** Sums up all the colors until one is chosen. Then everything on the card is about that color. */
export function ProductCard({
  product,
  sizes = "(min-width: 1024px) 300px, (min-width: 640px) 33vw, 50vw",
}: {
  product: ProductSummary;
  sizes?: string;
}) {
  const [colorId, setColorId] = useState<string>();
  const color = product.colors.find((item) => item.id === colorId);
  const item = bagItem(product, color);
  const href = productHref(product, color);
  const soldOut = color ? item.limit === 0 : isSoldOut(product);

  return (
    <article className="group/card relative flex h-full flex-col">
      <div className="relative isolate aspect-4/5 overflow-hidden rounded-[1.5rem] bg-blush ring-1 ring-inset ring-line/60 transition-shadow duration-500 group-hover/card:shadow-bloom sm:rounded-[2rem]">
        {/* Multiply lets white studio backdrops take on the blush tint. */}
        <Image
          src={item.imageUrl}
          alt=""
          fill
          sizes={sizes}
          className={`object-cover mix-blend-multiply transition-transform duration-700 ease-out group-hover/card:scale-[1.06] ${soldOut ? "opacity-60" : ""}`}
        />
        <ProductBadge
          soldOut={soldOut}
          discount={color ? { percent: discountPercent(item), varies: false } : cardDiscount(product)}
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
        <Price pricing={color ? item : cardPricing(product)} className="text-[0.95rem] sm:text-base" />
        {product.colors.length > 0 && <ColorDots product={product} chosen={color} onChoose={setColorId} />}
      </div>
      {/* Overlay matching the photo area, above the link that covers the card. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 aspect-4/5 *:pointer-events-auto">
        <WishlistButton product={product} className="absolute right-2 top-2 sm:right-3 sm:top-3" />
        {!soldOut && (
          <div className="absolute bottom-2 right-2 sm:bottom-3 sm:right-3">
            {product.colors.length && !color ? (
              <Link href={href} aria-label={`Choose a color of ${product.name}`} className={compactButton}>
                <ShoppingBag aria-hidden="true" className="size-5 shrink-0" strokeWidth={1.75} />
                <span className={compactLabel}>Choose color</span>
              </Link>
            ) : (
              <AddToCartButton key={item.key} item={item} variant="compact" />
            )}
          </div>
        )}
      </div>
    </article>
  );
}

const MAX_DOTS = 5;

function ColorDots({
  product: { name, colors },
  chosen,
  onChoose,
}: {
  product: ProductSummary;
  chosen?: ProductColor;
  onChoose: (id: string) => void;
}) {
  // The same product can be on a page twice, and each card needs its own group.
  const group = useId();
  const hidden = colors.length - MAX_DOTS;
  return (
    // Above the link that covers the card.
    <fieldset className="relative z-10 -ml-1.5 w-fit min-w-0">
      <legend className="sr-only">Color of {name}</legend>
      <div className="flex flex-wrap items-center">
        {colors.slice(0, MAX_DOTS).map((color) => (
          <label
            key={color.id}
            title={color.name}
            className="relative grid size-7 cursor-pointer place-items-center rounded-full border-2 border-transparent outline-deep transition-colors hover:border-line has-checked:border-deep has-focus-visible:outline-2"
          >
            <input
              type="radio"
              name={group}
              value={color.id}
              checked={color.id === chosen?.id}
              onChange={() => onChoose(color.id)}
              className="sr-only"
            />
            <span className="sr-only">
              {color.name}
              {color.stock === 0 && ", sold out"}
            </span>
            <span
              aria-hidden="true"
              style={{ backgroundColor: color.hex }}
              className={`size-4 rounded-full border border-ink/15 ${color.stock === 0 ? "opacity-45" : ""}`}
            />
            {color.stock === 0 && <span aria-hidden="true" className="absolute h-px w-5 -rotate-45 bg-ink" />}
          </label>
        ))}
        {hidden > 0 && (
          <span className="ml-1 text-xs text-secondary-ink">
            +{hidden}
            <span className="sr-only"> more</span>
          </span>
        )}
      </div>
    </fieldset>
  );
}
