"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { SITE_NAME } from "@/lib/category-rules";
import { bagItem, discountPercent, firstColor, productHref, productTitle, readSlug } from "@/lib/products";
import type { ProductColor, ProductSummary } from "@/types/product";
import { AddToCartButton } from "./add-to-cart-button";
import { Price } from "./price";
import { ProductBadge } from "./product-badge";
import { WishlistButton } from "./wishlist-button";

/**
 * The name, picture, price, description and bag button, which all follow the chosen color.
 * The color is kept in the address, so sharing or reloading the page opens the same one.
 */
export function ProductDetails({ product }: { product: ProductSummary }) {
  const colorSlug = readSlug(usePathname().split("/")[3] ?? "");
  const linkedColor = product.colors.find((item) => item.slug === colorSlug);
  const color = linkedColor ?? firstColor(product);
  const item = bagItem(product, color);
  const soldOut = item.limit === 0;
  const description = color?.description || product.description;

  // Changing the color doesn't load a new page, so the tab's title has to follow here.
  const title = `${productTitle(product, linkedColor)} | ${SITE_NAME}`;
  useEffect(() => {
    document.title = title;
  }, [title]);

  /** Replaces the address instead of adding one, so Back still leaves the product. */
  const chooseColor = (next: ProductColor) => window.history.replaceState(null, "", productHref(product, next));

  return (
    <div className="grid gap-8 md:grid-cols-2 md:gap-10 lg:gap-20">
      <div className="relative isolate aspect-4/5 overflow-hidden rounded-[2rem] rounded-tl-[7rem] bg-blush md:sticky md:top-28 md:self-start lg:rounded-tl-[11rem]">
        <Image
          key={item.imageUrl}
          src={item.imageUrl}
          alt={productTitle(product, color?.imageUrl ? color : undefined)}
          fill
          preload
          sizes="(min-width: 768px) 50vw, 100vw"
          className="object-cover mix-blend-multiply"
        />
        <ProductBadge
          soldOut={soldOut}
          discount={{ percent: discountPercent(item), varies: false }}
          isNew={product.isNewlyAdded}
          className="absolute right-5 top-5"
        />
      </div>
      <div className="flex min-w-0 flex-col md:py-8 lg:py-14">
        {color && <p className="mb-2 break-words font-medium text-secondary-ink lg:text-lg">{product.name}</p>}
        <h1 className="break-words font-serif text-4xl leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
          {color?.name ?? product.name}
        </h1>
        <div aria-live="polite" className="mt-5">
          <Price pricing={item} className="text-2xl" />
        </div>
        {color && <ColorPicker colors={product.colors} chosen={color} onChoose={chooseColor} />}
        {description && <p className="mt-8 max-w-prose whitespace-pre-line break-words leading-relaxed text-secondary-ink">{description}</p>}
        <div className="mt-10 flex max-w-md items-center gap-3">
          {soldOut ? (
            <p className="grid min-h-13 w-full place-items-center rounded-full bg-soft px-8 font-semibold text-deep">
              {color ? `${color.name} is sold out` : "Sold out"}
            </p>
          ) : (
            <AddToCartButton key={item.key} item={item} variant="full" />
          )}
          <WishlistButton product={product} className="size-13! shrink-0 border border-line shadow-none!" />
        </div>
      </div>
    </div>
  );
}

function ColorPicker({
  colors,
  chosen,
  onChoose,
}: {
  colors: ProductColor[];
  chosen: ProductColor;
  onChoose: (color: ProductColor) => void;
}) {
  return (
    <fieldset className="mt-8 min-w-0">
      <legend className="mb-3 font-medium">Color</legend>
      <div className="flex flex-wrap gap-2.5">
        {colors.map((color) => (
          <label
            key={color.id}
            title={color.name}
            className="relative grid size-11 cursor-pointer place-items-center rounded-full border-2 border-transparent outline-offset-2 outline-deep transition-colors hover:border-line has-checked:border-deep has-focus-visible:outline-2"
          >
            <input
              type="radio"
              name="color"
              value={color.id}
              checked={color.id === chosen.id}
              onChange={() => onChoose(color)}
              className="sr-only"
            />
            <span className="sr-only">
              {color.name}
              {color.stock === 0 && ", sold out"}
            </span>
            <span
              aria-hidden="true"
              style={{ backgroundColor: color.hex }}
              className={`size-8 rounded-full border border-ink/15 ${color.stock === 0 ? "opacity-45" : ""}`}
            />
            {color.stock === 0 && <span aria-hidden="true" className="absolute h-0.5 w-9 -rotate-45 rounded-full bg-ink" />}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
