"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useState } from "react";
import { bagItem, colorName, discountPercent, firstColor, productHref } from "@/lib/products";
import type { ProductColor, ProductSummary } from "@/types/product";
import { AddToCartButton } from "./add-to-cart-button";
import { Price } from "./price";
import { ProductBadge } from "./product-badge";
import { WishlistButton } from "./wishlist-button";

/** Everything on the card is about one color: the first that can be bought, until another is chosen. */
export function ProductCard({
  product,
  sizes = "(min-width: 1024px) 300px, (min-width: 640px) 33vw, 50vw",
}: {
  product: ProductSummary;
  sizes?: string;
}) {
  const [colorId, setColorId] = useState<string>();
  const color = product.colors.find((item) => item.id === colorId) ?? firstColor(product);
  const item = bagItem(product, color);
  const href = productHref(product, color);
  const soldOut = item.limit === 0;

  return (
    <article className="group/card relative isolate flex h-full flex-col rounded-[1.5rem] bg-blush ring-1 ring-line transition-[translate,box-shadow] duration-500 ease-out hover:-translate-y-1 hover:shadow-bloom sm:rounded-[2rem]">
      <div className="relative isolate aspect-4/5 overflow-hidden rounded-t-[1.5rem] bg-soft sm:rounded-t-[2rem]">
        {/* Multiply lets white studio backdrops take on the pink tint. */}
        <Image
          src={item.imageUrl}
          alt=""
          fill
          sizes={sizes}
          className={`object-cover mix-blend-multiply transition-transform duration-700 ease-out group-hover/card:scale-[1.06] ${soldOut ? "opacity-60" : ""}`}
        />
        <ProductBadge
          soldOut={soldOut}
          discount={discountPercent(item)}
          isNew={product.isNewlyAdded}
          className="absolute left-3 top-3 sm:left-4 sm:top-4"
        />
        {/* The card's own color, so the picture ends in a lace edge. */}
        <span aria-hidden="true" className="scallop-top absolute inset-x-0 -bottom-px text-blush" />
      </div>
      <div className="flex flex-1 flex-col items-center gap-1.5 px-2.5 pb-4 pt-2 text-center sm:px-4 sm:pb-5">
        <h3 className="max-w-full break-words font-serif text-lg leading-tight transition-colors duration-300 group-hover/card:text-deep sm:text-xl">
          <Link href={href} className="after:absolute after:inset-0 after:rounded-[1.5rem] sm:after:rounded-[2rem]">
            {color ? colorName(product, color) : product.name}
          </Link>
        </h3>
        <Price pricing={item} className="justify-center text-[0.95rem] sm:text-base" />
        {product.colors.length > 0 && <ColorDots product={product} chosen={color} onChoose={setColorId} />}
        {/* Above the link that covers the card, and level across a row of cards. */}
        <div className="relative z-10 mt-auto w-full pt-2">
          {soldOut ? (
            // The badge already says this to screen readers.
            <span
              aria-hidden="true"
              className="flex min-h-11 items-center justify-center rounded-full bg-soft px-2 text-sm font-semibold text-secondary-ink"
            >
              Sold out
            </span>
          ) : (
            <AddToCartButton key={item.key} item={item} />
          )}
        </div>
      </div>
      <WishlistButton product={product} className="absolute right-2 top-2 z-10 sm:right-3 sm:top-3" />
    </article>
  );
}

const MAX_DOTS = 5;

function ColorDots({
  product,
  chosen,
  onChoose,
}: {
  product: ProductSummary;
  chosen?: ProductColor;
  onChoose: (id: string) => void;
}) {
  // The same product can be on a page twice, and each card needs its own group.
  const group = useId();
  const { name, colors } = product;
  const hidden = colors.length - MAX_DOTS;
  return (
    // Above the link that covers the card.
    <fieldset className="relative z-10 w-fit min-w-0">
      <legend className="sr-only">Color of {name}</legend>
      <div className="flex flex-wrap items-center justify-center">
        {colors.slice(0, MAX_DOTS).map((color, index) => (
          <label
            key={color.id}
            title={colorName(product, color)}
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
              {color.name || `${name}, color ${index + 1}`}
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
